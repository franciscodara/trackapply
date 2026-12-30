// ==============================================================================
// TrackApply Extension - Adapter Indeed Brasil (br.indeed.com)
// ==============================================================================
// Captura 100% assistida por clique sobre o DOM já renderizado.
// - Sem fetch paralelo aos endpoints do Indeed.
// - Guarda anti-Cloudflare: nunca injeta elementos durante desafios/Turnstile.
// - URL canônica normalizada: https://br.indeed.com/viewjob?jk=<JK>
// - Suporte a painel direito em iframe same-origin OU renderizado no DOM principal.
// ==============================================================================

import type { ActionsMountTarget, JobSiteAdapter } from '../core/adapter';
import { extractSkillsFromDescription } from '../core/skills';
import type { JobCapturePayload } from '../types';

const JK_REGEX = /^[a-zA-Z0-9_-]{8,32}$/;

const INVALID_TITLE_PATTERN =
  /^(olá\b|ola\b|oi\b|bem-vind|vagas para você|vagas para voce|dados da vaga|descrição completa|descricao completa|job post details|detalhes da vaga|indeed|vagas de emprego)/i;

const DESC_HEADING_PATTERN =
  /^(descrição completa da vaga|descricao completa da vaga|full job description|descrição da vaga|descricao da vaga|sobre a vaga)$/i;

const DETAILS_HEADING_PATTERN = /^(dados da vaga|job details)$/i;

const INDEED_APPLY_PATTERN =
  /candidatar-se com o indeed|candidatar-se agora|candidatura simplificada|apply now|easily apply/i;

const EXTERNAL_APPLY_PATTERN =
  /site da empresa|candidatar-se|apply on company/i;

interface JobPostingJsonLd {
  title?: string;
  description?: string;
  employmentType?: string | string[];
  hiringOrganization?: { name?: string };
  jobLocation?:
    | {
        address?: {
          addressLocality?: string;
          addressRegion?: string;
          addressCountry?: string;
        };
      }
    | Array<{
        address?: {
          addressLocality?: string;
          addressRegion?: string;
          addressCountry?: string;
        };
      }>;
  baseSalary?: {
    currency?: string;
    value?:
      | number
      | string
      | {
          value?: number | string;
          minValue?: number | string;
          maxValue?: number | string;
          unitText?: string;
        };
  };
}

interface CardFallbackData {
  title: string | null;
  company: string | null;
  location: string | null;
  salary: string | null;
  workplaceType: string | null;
  employmentType: string | null;
}

function isValidJk(jk: string | null | undefined): jk is string {
  return Boolean(jk && JK_REGEX.test(jk));
}

function isInvalidTitle(text: string | null | undefined): boolean {
  const cleaned = text?.replace(/\s+/g, ' ').trim() || '';
  return cleaned.length < 3 || INVALID_TITLE_PATTERN.test(cleaned);
}

function isInvalidSalary(text: string | null | undefined): boolean {
  const cleaned = text?.replace(/\s+/g, ' ').trim() || '';
  return (
    !cleaned ||
    /sal[áa]rio n[ãa]o informado|n[ãa]o informado|a combinar/i.test(cleaned)
  );
}

function docLooksLikeJobPane(doc: Document): boolean {
  if (
    doc.querySelector('[data-testid="vj-job-title"]') ||
    doc.querySelector('#jobDescriptionText') ||
    doc.querySelector('.jobsearch-JobComponent') ||
    doc.querySelector('[data-testid*="JobInfoHeader"]') ||
    doc.querySelector('[data-testid="jobsearch-JobComponent-description"]')
  ) {
    return true;
  }

  const headings = Array.from(doc.querySelectorAll('h2, h3, h4'));
  if (headings.some((h) => DESC_HEADING_PATTERN.test((h.textContent || '').trim()))) {
    return true;
  }

  const buttons = Array.from(doc.querySelectorAll('button, a'));
  if (buttons.some((b) => INDEED_APPLY_PATTERN.test((b.textContent || '').trim()))) {
    return true;
  }

  return false;
}

/**
 * Localiza o Document que contém o painel de detalhes da vaga:
 * testa TODOS os iframes same-origin antes de usar o document principal.
 */
function getJobDocument(): Document {
  const iframes = Array.from(document.querySelectorAll('iframe'));
  for (const iframe of iframes) {
    try {
      const iframeDoc = iframe.contentDocument;
      if (iframeDoc && iframeDoc.body && docLooksLikeJobPane(iframeDoc)) {
        return iframeDoc;
      }
    } catch {
      // Cross-origin (ex.: ads/turnstile) — ignora
    }
  }
  return document;
}

function containsGreetingHeading(el: Element): boolean {
  return Array.from(el.querySelectorAll('h1, h2')).some((h) =>
    /^(olá\b|ola\b|oi\b|bem-vind)/i.test((h.textContent || '').trim())
  );
}

/**
 * Isola estritamente o container do painel direito de detalhes da vaga,
 * evitando capturar a saudação "Olá, Francisco" ou cards da lista lateral.
 */
function getJobPaneRoot(doc: Document): ParentNode {
  if (doc !== document) {
    return doc.body || doc;
  }

  const explicitSelectors = [
    '#jobsearch-ViewjobPaneWrapper',
    '[data-testid="jobsearch-ViewJobLayout-jobDisplay"]',
    '.jobsearch-JobComponent',
    '#viewJobSSRRoot',
    '[class*="ViewjobPane"]',
  ];

  for (const sel of explicitSelectors) {
    const el = doc.querySelector(sel);
    if (el && !containsGreetingHeading(el)) {
      return el;
    }
  }

  // Ancestral comum seguro a partir de âncoras inequívocas do painel direito
  const descHeading = Array.from(doc.querySelectorAll('h2, h3, h4')).find((h) =>
    DESC_HEADING_PATTERN.test((h.textContent || '').trim())
  );
  const descEl = doc.querySelector(
    '#jobDescriptionText, [data-testid="jobsearch-JobComponent-description"], .jobsearch-jobDescriptionText'
  );
  const applyBtn =
    doc.querySelector('#indeedApplyButton, [data-testid="indeedApplyButton"]') ||
    Array.from(doc.querySelectorAll('button, a')).find((el) =>
      INDEED_APPLY_PATTERN.test((el.textContent || '').trim())
    );

  const anchor = descHeading || descEl || applyBtn;
  if (anchor) {
    let best: HTMLElement | null = anchor.parentElement;
    let current: HTMLElement | null = anchor.parentElement;
    let steps = 0;

    while (current && current !== doc.body && steps < 12) {
      steps += 1;

      // Nunca sobe até um ancestral que englobe a saudação "Olá, ..." ou múltiplos cards
      if (containsGreetingHeading(current)) break;
      const jkCardsCount = current.querySelectorAll('[data-jk]').length;
      if (jkCardsCount > 2) break;

      best = current;
      current = current.parentElement;
    }

    if (best) return best;
  }

  return doc;
}

function hasJobDetailPanel(doc: Document): boolean {
  return docLooksLikeJobPane(doc);
}

function extractJk(): string | null {
  const params = new URLSearchParams(window.location.search);

  // 1. Página dedicada (/viewjob?jk=...)
  const jkParam = params.get('jk');
  if (isValidJk(jkParam)) return jkParam;

  // 2. Busca split-pane (/jobs?...&vjk=..., /q-*-vagas.html?vjk=...)
  const vjkParam = params.get('vjk');
  if (isValidJk(vjkParam)) return vjkParam;

  // 3. Apenas quando há painel de detalhes efetivamente montado
  const doc = getJobDocument();
  if (!hasJobDetailPanel(doc)) return null;

  // 3a. Atributos de Indeed Apply embutidos no painel
  const applyJk =
    doc.querySelector('[data-indeed-apply-jk]')?.getAttribute('data-indeed-apply-jk') ||
    document.querySelector('[data-indeed-apply-jk]')?.getAttribute('data-indeed-apply-jk');
  if (isValidJk(applyJk)) return applyJk;

  // 3b. Link canônico com jk=...
  const canonicalLink =
    doc.querySelector<HTMLLinkElement>('link[rel="canonical"]') ||
    document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (canonicalLink?.href) {
    try {
      const canonicalJk = new URL(canonicalLink.href).searchParams.get('jk');
      if (isValidJk(canonicalJk)) return canonicalJk;
    } catch {
      // Ignora URL malformada
    }
  }

  // 3c. Card ativo/selecionado na lista lateral
  const activeCardSelectors = [
    '.vjs-highlight [data-jk]',
    '.vjs-highlight[data-jk]',
    '[aria-current="true"][data-jk]',
    '[aria-current="true"] [data-jk]',
    '[aria-selected="true"][data-jk]',
    '[aria-selected="true"] [data-jk]',
    '.job_seen_beacon.vjs-highlight [data-jk]',
  ];
  for (const sel of activeCardSelectors) {
    const el = document.querySelector(sel);
    const dataJk = el?.getAttribute('data-jk');
    if (isValidJk(dataJk)) return dataJk;
  }

  return null;
}

function getJkFromCanonicalUrl(canonicalUrl: string): string | null {
  try {
    const jk = new URL(canonicalUrl).searchParams.get('jk');
    return isValidJk(jk) ? jk : null;
  } catch {
    return null;
  }
}

function extractFromSelectedCard(jk: string | null): CardFallbackData {
  const empty: CardFallbackData = {
    title: null,
    company: null,
    location: null,
    salary: null,
    workplaceType: null,
    employmentType: null,
  };
  if (!jk) return empty;

  const escapedJk =
    typeof CSS !== 'undefined' && typeof CSS.escape === 'function'
      ? CSS.escape(jk)
      : jk.replace(/[^a-zA-Z0-9_-]/g, '');

  const matchEl =
    document.querySelector(`[data-jk="${escapedJk}"]`) ||
    document.querySelector(`a[href*="${escapedJk}"]`);

  const card = matchEl?.closest(
    'li, .job_seen_beacon, .tapItem, [class*="card"], [class*="slider_item"]'
  );
  if (!card) return empty;

  const cardTitleRaw =
    card.querySelector('h2 a, h2 span[title], h2, [data-testid="jobTitle"]')
      ?.textContent?.replace(/\s+/g, ' ')
      .trim() || null;

  const cardCompanyRaw =
    card.querySelector('[data-testid="company-name"], .companyName, [data-company-name="true"]')
      ?.textContent?.replace(/\s+/g, ' ')
      .trim() || null;

  const cardLocationRaw =
    card.querySelector('[data-testid="text-location"], .companyLocation')
      ?.textContent?.replace(/\s+/g, ' ')
      .trim() || null;

  const cardText = (card.textContent || '').replace(/\s+/g, ' ').trim();

  return {
    title: cardTitleRaw && !isInvalidTitle(cardTitleRaw) ? cleanJobTitle(cardTitleRaw) : null,
    company: cardCompanyRaw || null,
    location: cardLocationRaw || null,
    salary: extractSalaryFromText(cardText),
    workplaceType: extractWorkplaceType([cardLocationRaw, cardText]),
    employmentType: extractEmploymentType([cardText]),
  };
}

function findJobPostingInValue(value: unknown): JobPostingJsonLd | null {
  if (!value || typeof value !== 'object') return null;

  if (Array.isArray(value)) {
    for (const item of value) {
      const found = findJobPostingInValue(item);
      if (found) return found;
    }
    return null;
  }

  const obj = value as Record<string, unknown>;
  const typeVal = obj['@type'];
  if (
    typeVal === 'JobPosting' ||
    (Array.isArray(typeVal) && typeVal.includes('JobPosting'))
  ) {
    return obj as JobPostingJsonLd;
  }

  if (obj['@graph']) {
    return findJobPostingInValue(obj['@graph']);
  }

  return null;
}

function parseJobPostingJsonLd(doc: Document): JobPostingJsonLd | null {
  const scripts = Array.from(
    doc.querySelectorAll('script[type="application/ld+json"]')
  );
  if (doc !== document) {
    scripts.push(
      ...Array.from(document.querySelectorAll('script[type="application/ld+json"]'))
    );
  }

  for (const script of scripts) {
    const raw = script.textContent?.trim();
    if (!raw) continue;
    try {
      const parsed = JSON.parse(raw);
      const found = findJobPostingInValue(parsed);
      if (found) return found;
    } catch {
      // Ignora JSON-LD inválido
    }
  }

  return null;
}

function htmlToPlainText(html: string): string {
  const parser = new DOMParser();
  const parsed = parser.parseFromString(html, 'text/html');
  return (parsed.body.textContent || '').replace(/\s+\n/g, '\n').trim();
}

function cleanJobTitle(raw: string): string {
  return raw
    .replace(/\s*-\s*(job post|vaga)\s*$/i, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function formatJsonLdLocation(jobPosting: JobPostingJsonLd | null): string | null {
  const loc = jobPosting?.jobLocation;
  const first = Array.isArray(loc) ? loc[0] : loc;
  const addr = first?.address;
  if (!addr) return null;
  const parts = [addr.addressLocality, addr.addressRegion].filter(Boolean);
  return parts.length > 0 ? parts.join(', ') : null;
}

function formatJsonLdSalary(jobPosting: JobPostingJsonLd | null): string | null {
  const base = jobPosting?.baseSalary;
  if (!base?.value) return null;
  const currency = base.currency === 'BRL' || !base.currency ? 'R$' : base.currency;

  if (typeof base.value === 'number' || typeof base.value === 'string') {
    return `${currency} ${base.value}`.trim();
  }

  const { minValue, maxValue, value, unitText } = base.value;
  const unitMap: Record<string, string> = {
    MONTH: 'por mês',
    YEAR: 'por ano',
    HOUR: 'por hora',
    WEEK: 'por semana',
    DAY: 'por dia',
  };
  const suffix = unitText ? ` ${unitMap[unitText.toUpperCase()] || unitText}` : '';

  if (minValue !== undefined && maxValue !== undefined) {
    return `${currency} ${minValue} - ${currency} ${maxValue}${suffix}`;
  }
  if (minValue !== undefined) {
    return `A partir de ${currency} ${minValue}${suffix}`;
  }
  if (value !== undefined) {
    return `${currency} ${value}${suffix}`;
  }
  return null;
}

function formatJsonLdEmploymentType(jobPosting: JobPostingJsonLd | null): string | null {
  const raw = jobPosting?.employmentType;
  if (!raw) return null;
  const map: Record<string, string> = {
    FULL_TIME: 'Tempo integral',
    PART_TIME: 'Meio período',
    CONTRACTOR: 'PJ / Contrato',
    TEMPORARY: 'Temporário',
    INTERN: 'Estágio',
    VOLUNTEER: 'Voluntário',
    PER_DIEM: 'Diarista',
    OTHER: 'Outro',
  };
  const list = Array.isArray(raw) ? raw : [raw];
  const translated = list
    .map((item) => map[item.toUpperCase()] || item)
    .filter(Boolean);
  return translated.length > 0 ? translated.join(', ') : null;
}

function pickFirstText(root: ParentNode, selectors: string[]): string {
  for (const sel of selectors) {
    const el = root.querySelector(sel);
    const txt = el?.textContent?.replace(/\s+/g, ' ').trim();
    if (txt && txt.length > 1) return txt;
  }
  return '';
}

function extractWorkplaceType(texts: Array<string | null | undefined>): string | null {
  for (const text of texts) {
    if (!text) continue;
    if (/\bhome office\b|\btrabalho remoto\b|\bremoto\b|\bremote\b/i.test(text)) {
      return 'Remoto';
    }
    if (/\bhíbrido\b|\bhibrido\b|\bhybrid\b/i.test(text)) {
      return 'Híbrido';
    }
    if (/\bpresencial\b|\bon-site\b|\bonsite\b/i.test(text)) {
      return 'Presencial';
    }
  }
  return null;
}

const EMPLOYMENT_TYPE_PATTERNS: Array<[RegExp, string]> = [
  [/efetivo\s*(?:\/|\s)\s*clt/i, 'Efetivo CLT'],
  [/tempo integral|full[-\s]?time/i, 'Tempo integral'],
  [/meio período|part[-\s]?time/i, 'Meio período'],
  [/jovem aprendiz/i, 'Jovem Aprendiz'],
  [/estágio|estagio|intern(ship)?/i, 'Estágio'],
  [/trainee/i, 'Trainee'],
  [/temporário|temporario|temporary/i, 'Temporário'],
  [/autônomo|autonomo/i, 'Autônomo'],
  [/freelanc(er|e)/i, 'Freelancer'],
  [/\bclt\b/i, 'CLT'],
  [/\bpj\b/i, 'PJ'],
];

function extractEmploymentType(texts: Array<string | null | undefined>): string | null {
  for (const text of texts) {
    if (!text) continue;
    for (const [pattern, label] of EMPLOYMENT_TYPE_PATTERNS) {
      if (pattern.test(text)) return label;
    }
  }
  return null;
}

const SALARY_PATTERN =
  /(R\$\s?[\d.,]+(?:\s*(?:[-–—]|a|até)\s*R\$\s?[\d.,]+)?(?:\s*(?:por\s+(?:mês|mes|hora|ano|semana|dia)|\/\s*(?:mês|mes|hora|ano)))?)/i;

function extractSalaryFromText(text: string | null | undefined): string | null {
  if (!text) return null;
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (isInvalidSalary(cleaned)) return null;
  const match = cleaned.match(SALARY_PATTERN);
  return match && match[1] ? match[1].trim() : null;
}

function getSectionTextByHeading(
  root: ParentNode,
  headingPattern: RegExp
): string | null {
  const headings = Array.from(root.querySelectorAll('h2, h3, h4'));
  const heading = headings.find((h) =>
    headingPattern.test((h.textContent || '').replace(/\s+/g, ' ').trim())
  );
  if (!heading) return null;

  const headingText = (heading.textContent || '').replace(/\s+/g, ' ').trim();

  // Primeiro tenta irmãos posteriores dentro do mesmo container
  const siblingTexts: string[] = [];
  let sibling = heading.nextElementSibling;
  while (sibling) {
    const txt = sibling.textContent?.trim();
    if (txt) siblingTexts.push(txt);
    sibling = sibling.nextElementSibling;
  }
  const fromSiblings = siblingTexts.join('\n').trim();
  if (fromSiblings.length > 10) {
    return fromSiblings;
  }

  // Fallback: container pai (removendo o próprio cabeçalho do início)
  const parent = heading.parentElement;
  if (parent) {
    const fullText = (parent.textContent || '').trim();
    const withoutHeading = fullText.startsWith(headingText)
      ? fullText.slice(headingText.length).trim()
      : fullText.replace(headingText, '').trim();
    if (withoutHeading.length > 10) {
      return withoutHeading;
    }
  }

  return null;
}

function extractSalaryInfo(
  paneRoot: ParentNode,
  detailsSectionText: string | null,
  cardFallback: CardFallbackData,
  jsonLd: JobPostingJsonLd | null
): string | null {
  const candidates = Array.from(
    paneRoot.querySelectorAll(
      '#salaryInfoAndJobType, [data-testid="job-salary"], [data-testid="attribute_snippet_testid"], #jobDetailsSection'
    )
  );

  for (const el of candidates) {
    const text = (el.textContent || '').replace(/\s+/g, ' ').trim();
    const found = extractSalaryFromText(text);
    if (found) return found;
  }

  const fromDetails = extractSalaryFromText(detailsSectionText);
  if (fromDetails) return fromDetails;

  if (cardFallback.salary) return cardFallback.salary;

  const fromJsonLd = formatJsonLdSalary(jsonLd);
  return fromJsonLd && !isInvalidSalary(fromJsonLd) ? fromJsonLd : null;
}

function extractDescriptionRaw(
  paneRoot: ParentNode,
  doc: Document,
  jsonLd: JobPostingJsonLd | null
): string | null {
  const descSelectors = [
    '#jobDescriptionText',
    '[data-testid="jobsearch-JobComponent-description"]',
    '.jobsearch-jobDescriptionText',
  ];

  // 1. Seletores conhecidos dentro do paneRoot e depois no doc inteiro
  for (const root of paneRoot === doc ? [doc] : [paneRoot, doc]) {
    for (const sel of descSelectors) {
      const el = root.querySelector(sel);
      const txt = el?.textContent?.trim();
      if (txt && txt.length > 30) {
        return txt;
      }
    }
  }

  // 2. Fallback semântico pelo cabeçalho "Descrição completa da vaga" (equivalente ao "About the job")
  const byHeading =
    getSectionTextByHeading(paneRoot, DESC_HEADING_PATTERN) ||
    getSectionTextByHeading(doc, DESC_HEADING_PATTERN);
  if (byHeading && byHeading.length > 30) {
    return byHeading;
  }

  // 3. Fallback JSON-LD
  if (jsonLd?.description) {
    const plain = htmlToPlainText(jsonLd.description);
    if (plain.length > 30) {
      return plain;
    }
  }

  return null;
}

function extractPostedTimeAgo(paneRoot: ParentNode): string | null {
  const dateEl = paneRoot.querySelector('[data-testid="myJobsStateDate"]');
  if (dateEl?.textContent) {
    const txt = dateEl.textContent.replace(/\s+/g, ' ').trim();
    if (txt) return txt;
  }

  const metaCandidates = paneRoot.querySelectorAll(
    '.jobsearch-HiringInsights-entry--text, [data-testid="jobsearch-OtherJobDetailsContainer"] li, .jobsearch-JobMetadataFooter'
  );
  for (const el of metaCandidates) {
    const txt = (el.textContent || '').replace(/\s+/g, ' ').trim();
    if (/há\s+\d+|hoje|ontem|publicad|postad|dia|semana|mês/i.test(txt) && txt.length < 60) {
      return txt;
    }
  }

  return null;
}

export const indeedAdapter: JobSiteAdapter = {
  source: 'indeed',
  displayName: 'Indeed',

  isChallengeOrBlockedPage(): boolean {
    if (
      /just a moment|um momento|attention required|verifying you are human|security check/i.test(
        document.title || ''
      )
    ) {
      return true;
    }

    return Boolean(
      document.querySelector(
        '#challenge-running, #challenge-form, #cf-challenge-running, .cf-turnstile, iframe[src*="challenges.cloudflare.com"]'
      )
    );
  },

  getCanonicalJobUrl(): string | null {
    const jk = extractJk();
    if (!jk) return null;
    return `https://br.indeed.com/viewjob?jk=${jk}`;
  },

  extractJobData(canonicalUrl: string): JobCapturePayload | null {
    const doc = getJobDocument();
    const paneRoot = getJobPaneRoot(doc);
    const jsonLd = parseJobPostingJsonLd(doc);
    const cardFallback = extractFromSelectedCard(getJkFromCanonicalUrl(canonicalUrl));

    // 1. Título da vaga (rejeita explicitamente saudações como "Olá, Francisco")
    const titleSelectors = [
      '[data-testid="vj-job-title"]',
      '[data-testid="company-info-title-row"] [role="heading"]',
      '[data-testid="company-info-title-row"]',
      '[data-testid="jobsearch-JobInfoHeader-title"]',
      'h1.jobsearch-JobInfoHeader-title',
      'h2.jobsearch-JobInfoHeader-title',
      '.jobsearch-JobInfoHeader-title-container h1',
      '.jobsearch-JobInfoHeader-title-container h2',
      '[data-testid="simpler-jobTitle"]',
      '.jobsearch-JobComponent h1',
      'h1',
      'h2',
    ];

    let title = '';
    for (const sel of titleSelectors) {
      const elements = Array.from(paneRoot.querySelectorAll(sel));
      for (const el of elements) {
        const candidate = cleanJobTitle(el.textContent || '');
        if (!isInvalidTitle(candidate)) {
          title = candidate;
          break;
        }
      }
      if (title) break;
    }

    if (!title && cardFallback.title) {
      title = cardFallback.title;
    }

    if (!title && jsonLd?.title) {
      const candidate = cleanJobTitle(jsonLd.title);
      if (!isInvalidTitle(candidate)) {
        title = candidate;
      }
    }

    if (!title && document.title) {
      const fromDocTitle = cleanJobTitle(
        document.title.split('|')[0].replace(/-\s*indeed.*$/i, '').trim()
      );
      if (!isInvalidTitle(fromDocTitle)) {
        title = fromDocTitle;
      }
    }

    if (!title) {
      title = 'Vaga do Indeed';
    }

    // 2. Nome da empresa
    let company_name = pickFirstText(paneRoot, [
      '[data-testid="inlineHeader-companyName"] a',
      '[data-testid="inlineHeader-companyName"]',
      '[data-company-name="true"]',
      'a[href*="/cmp/"]',
      '.jobsearch-InlineCompanyRating a',
      '.jobsearch-CompanyInfoContainer a',
    ]);

    if (!company_name && cardFallback.company) {
      company_name = cardFallback.company;
    }

    if (!company_name && jsonLd?.hiringOrganization?.name) {
      company_name = jsonLd.hiringOrganization.name.trim();
    }

    if (!company_name) {
      company_name = 'Empresa Confidencial';
    }

    // 3. Localização
    const locationRaw = pickFirstText(paneRoot, [
      '[data-testid="inlineHeader-companyLocation"]',
      '[data-testid="job-location"]',
      '[data-testid="jobsearch-JobInfoHeader-companyLocation"]',
      '.jobsearch-JobInfoHeader-subtitle > div:nth-child(2)',
    ]);
    const location =
      locationRaw || cardFallback.location || formatJsonLdLocation(jsonLd) || null;

    // 4. Metadados combinados para modalidade, contrato e salário
    const salaryAndTypeText =
      paneRoot
        .querySelector('#salaryInfoAndJobType')
        ?.textContent?.replace(/\s+/g, ' ')
        .trim() || null;
    const detailsSectionText =
      paneRoot
        .querySelector('#jobDetailsSection')
        ?.textContent?.replace(/\s+/g, ' ')
        .trim() ||
      getSectionTextByHeading(paneRoot, DETAILS_HEADING_PATTERN) ||
      null;

    const salary_info = extractSalaryInfo(
      paneRoot,
      detailsSectionText,
      cardFallback,
      jsonLd
    );
    const workplace_type =
      extractWorkplaceType([
        location,
        salaryAndTypeText,
        detailsSectionText,
        paneRoot.textContent?.slice(0, 1200),
      ]) || cardFallback.workplaceType;
    const employment_type =
      extractEmploymentType([salaryAndTypeText, detailsSectionText]) ||
      cardFallback.employmentType ||
      formatJsonLdEmploymentType(jsonLd);
    const posted_time_ago = extractPostedTimeAgo(paneRoot);

    // 5. Tipo e URL de candidatura ("Candidatar-se com o Indeed" vs External)
    let apply_type: string | null = null;
    let apply_url: string | null = canonicalUrl;

    const indeedApplyEl =
      paneRoot.querySelector('#indeedApplyButton') ||
      paneRoot.querySelector('[data-testid="indeedApplyButton"]') ||
      Array.from(paneRoot.querySelectorAll('button, a')).find((el) =>
        INDEED_APPLY_PATTERN.test((el.textContent || '').trim())
      );

    if (indeedApplyEl) {
      apply_type = 'indeed_apply';
      apply_url = canonicalUrl;
    } else {
      const externalApplyEl =
        paneRoot.querySelector<HTMLAnchorElement>('#applyButtonLinkContainer a') ||
        paneRoot.querySelector<HTMLAnchorElement>('[data-testid="applyButton"] a') ||
        Array.from(paneRoot.querySelectorAll('button, a')).find((el) =>
          EXTERNAL_APPLY_PATTERN.test((el.textContent || '').trim())
        );

      if (externalApplyEl) {
        apply_type = 'external';
        if (externalApplyEl instanceof HTMLAnchorElement && externalApplyEl.href) {
          apply_url = externalApplyEl.href;
        }
      }
    }

    // 6. Descrição completa da vaga
    const description_raw = extractDescriptionRaw(paneRoot, doc, jsonLd);

    // 7. Extrair skills técnicas a partir da descrição
    const skills = extractSkillsFromDescription(description_raw);

    return {
      source: 'indeed',
      job_url: canonicalUrl,
      title,
      company_name,
      location,
      linkedin_url: null,
      description_raw,
      workplace_type,
      employment_type,
      posted_time_ago,
      applicants_info: null,
      apply_type,
      apply_url,
      salary_info,
      hiring_team: [],
      skills,
    };
  },

  findActionsMountTarget(): ActionsMountTarget | null {
    const doc = getJobDocument();
    const paneRoot = getJobPaneRoot(doc);

    const containerSelectors = [
      '#jobsearch-ViewJobButtons-container',
      '.jobsearch-ViewJobButtons-container',
      '[data-testid="jobsearch-ViewJobButtons-container"]',
      '#applyButtonLinkContainer',
    ];

    for (const sel of containerSelectors) {
      const container = paneRoot.querySelector<HTMLElement>(sel);
      if (container) {
        return {
          container,
          insertBefore: container.firstElementChild,
          applyFlexLayout: true,
        };
      }
    }

    const applyBtn =
      paneRoot.querySelector<HTMLElement>(
        '#indeedApplyButton, [data-testid="indeedApplyButton"]'
      ) ||
      (Array.from(paneRoot.querySelectorAll('button, a')).find((el) =>
        INDEED_APPLY_PATTERN.test((el.textContent || '').trim())
      ) as HTMLElement | undefined);

    if (applyBtn?.parentElement) {
      return {
        container: applyBtn.parentElement,
        insertBefore: applyBtn,
        applyFlexLayout: true,
      };
    }

    return null;
  },
};
