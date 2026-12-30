// ==============================================================================
// TrackApply Extension - Adapter LinkedIn (linkedin.com/jobs/*)
// ==============================================================================

import type { ActionsMountTarget, JobSiteAdapter } from '../core/adapter';
import { extractSkillsFromDescription } from '../core/skills';
import type { HiringTeamMember, JobCapturePayload } from '../types';

export const linkedinAdapter: JobSiteAdapter = {
  source: 'linkedin',
  displayName: 'LinkedIn',

  isChallengeOrBlockedPage(): boolean {
    return window.location.pathname.startsWith('/checkpoint/');
  },

  getCanonicalJobUrl(): string | null {
    // 1. Caso o usuário esteja em /jobs/view/1234567890
    const pathMatch = window.location.pathname.match(/\/jobs\/view\/(\d+)/);
    if (pathMatch && pathMatch[1]) {
      return `https://www.linkedin.com/jobs/view/${pathMatch[1]}/`;
    }

    // 2. Caso o usuário esteja em /jobs/search/?currentJobId=1234567890
    const urlParams = new URLSearchParams(window.location.search);
    const currentJobId = urlParams.get('currentJobId');
    if (currentJobId && /^\d+$/.test(currentJobId)) {
      return `https://www.linkedin.com/jobs/view/${currentJobId}/`;
    }

    // 3. Procura link de compartilhamento ou âncora com ID da vaga na área de detalhes
    const shareLink = document.querySelector<HTMLAnchorElement>('a[href*="/jobs/view/"]');
    if (shareLink) {
      const linkMatch = shareLink.href.match(/\/jobs\/view\/(\d+)/);
      if (linkMatch && linkMatch[1]) {
        return `https://www.linkedin.com/jobs/view/${linkMatch[1]}/`;
      }
    }

    // 4. Fallback genérico se a própria URL contiver /jobs/view/
    if (window.location.href.includes('/jobs/view/')) {
      return window.location.href.split('?')[0];
    }

    return null;
  },

  extractJobData(canonicalUrl: string): JobCapturePayload | null {
    // 1. Título da vaga (DOM ou fallback em document.title)
    let title = '';
    const titleSelectors = [
      '.job-details-jobs-unified-top-card__job-title h1',
      '.jobs-unified-top-card__job-title h1',
      '.jobs-unified-top-card__job-title',
      'h1.t-24',
      'h2.t-24',
      '.job-details-jobs-unified-top-card h1',
      'main h1',
      'h1',
    ];

    for (const sel of titleSelectors) {
      const el = document.querySelector(sel);
      const txt = el?.textContent?.trim();
      if (txt && txt.length > 2 && !/linkedin|vagas|jobs/i.test(txt)) {
        title = txt;
        break;
      }
    }

    // Fallback infalível via document.title (ex: "Engenheiro(a) de Dados - BTG Pactual | LinkedIn")
    if (!title && document.title) {
      const cleanTitle = document.title.split('|')[0].replace(/-\s*[^-]+$/, '').trim();
      if (cleanTitle.length > 2) {
        title = cleanTitle;
      }
    }

    if (!title) {
      title = 'Vaga do LinkedIn';
    }

    // 2. Nome da empresa
    let company_name = '';
    const companySelectors = [
      '.job-details-jobs-unified-top-card__company-name a',
      '.jobs-unified-top-card__company-name a',
      '.job-details-jobs-unified-top-card__primary-description a',
      '.jobs-unified-top-card__primary-description a',
      '.job-details-jobs-unified-top-card a[href*="/company/"]',
      '.jobs-unified-top-card a[href*="/company/"]',
      'main a[href*="/company/"]',
      '.job-details-jobs-unified-top-card__company-name',
      '.jobs-unified-top-card__company-name',
    ];

    for (const sel of companySelectors) {
      const el = document.querySelector(sel);
      const txt = el?.textContent?.trim();
      if (txt && txt.length > 1 && !/linkedin/i.test(txt)) {
        company_name = txt;
        break;
      }
    }

    // Fallback para empresa em document.title
    if (!company_name && document.title && document.title.includes('-')) {
      const parts = document.title.split('|')[0].split('-');
      if (parts.length >= 2) {
        company_name = parts[parts.length - 1].trim();
      }
    }

    if (!company_name) {
      company_name = 'Empresa Confidencial';
    }

    // 3. Localização da vaga e Metadados (Brazil · 3 weeks ago · Over 100 applicants)
    let location: string | null = null;
    let posted_time_ago: string | null = null;
    let applicants_info: string | null = null;

    const primaryDescEl =
      document.querySelector('.job-details-jobs-unified-top-card__primary-description-container') ||
      document.querySelector('.job-details-jobs-unified-top-card__primary-description') ||
      document.querySelector('.jobs-unified-top-card__primary-description');

    if (primaryDescEl?.textContent) {
      const parts = primaryDescEl.textContent
        .split(/[·•]/)
        .map((p) => p.trim())
        .filter(Boolean);

      for (const part of parts) {
        if (/ago|ontem|hoje|semana|mês|ano|dia|hour|minute|week|month|year/i.test(part)) {
          posted_time_ago = part;
        } else if (/applicant|candidat|inscrit|pessoa/i.test(part)) {
          applicants_info = part;
        } else if (!location && part.length > 2 && part !== company_name) {
          location = part;
        }
      }
    }

    if (!location) {
      const locationEl =
        document.querySelector('.job-details-jobs-unified-top-card__bullet') ||
        document.querySelector('.jobs-unified-top-card__bullet');
      if (locationEl?.textContent) {
        location = locationEl.textContent.trim();
      }
    }

    // 4. Modalidade de trabalho e tipo de contrato (Remote - Full-time)
    let workplace_type: string | null = null;
    let employment_type: string | null = null;

    const badgeEls = document.querySelectorAll(
      '.job-details-jobs-unified-top-card__job-insight, .jobs-unified-top-card__job-insight, .job-details-jobs-unified-top-card__job-insight span'
    );
    badgeEls.forEach((el) => {
      const txt = (el.textContent || '').trim();
      if (/remote|remoto|hybrid|híbrido|on-site|presencial/i.test(txt) && txt.length < 30) {
        workplace_type = txt;
      }
      if (
        /full-time|tempo integral|part-time|meio período|contract|contrato|temporary|temporário|internship|estágio/i.test(
          txt
        ) &&
        txt.length < 35
      ) {
        employment_type = txt;
      }
    });

    // 5. Link de candidatura e tipo (Easy Apply vs External)
    let apply_type: string | null = null;
    let apply_url: string | null = canonicalUrl;
    const applyBtnEl =
      document.querySelector('button.jobs-apply-button') ||
      Array.from(document.querySelectorAll('button, a')).find((el) =>
        /^(apply|easy apply|candidatar|candidatura)/i.test((el.textContent || '').trim())
      );

    if (applyBtnEl) {
      const txt = (applyBtnEl.textContent || '').trim();
      if (/easy apply|simplificada/i.test(txt)) {
        apply_type = 'easy_apply';
      } else {
        apply_type = 'external';
        if (applyBtnEl instanceof HTMLAnchorElement && applyBtnEl.href) {
          apply_url = applyBtnEl.href;
        }
      }
    }

    // 6. People you can reach out to (Hiring team / Contatos)
    const hiring_team: HiringTeamMember[] = [];
    const hirerCards = document.querySelectorAll(
      '.hirer-card__hirer-information, .job-details-jobs-unified-top-card__hirer-card'
    );
    hirerCards.forEach((card) => {
      const nameEl = card.querySelector('a span, h3, .app-aware-link');
      const linkEl = card.querySelector<HTMLAnchorElement>('a[href*="/in/"]');
      const roleEl = card.querySelector('.hirer-card__hirer-job-title, .t-14.t-black--light, p');

      const name = nameEl?.textContent?.trim();
      if (name && name.length > 2) {
        hiring_team.push({
          name,
          role: roleEl?.textContent?.trim() || 'Recrutador(a) / Hiring Team',
          url: linkEl?.href || undefined,
        });
      }
    });

    // 7. Skills exigidas na vaga
    const initialSkills: string[] = [];
    const skillEls = document.querySelectorAll(
      '.job-details-how-you-match__skills-item-subtitle, .job-details-jobs-unified-top-card__job-insight span[aria-hidden="true"]'
    );
    skillEls.forEach((el) => {
      const txt = (el.textContent || '').trim();
      if (txt && txt.length > 1 && txt.length < 40 && !/skills|competências/i.test(txt)) {
        initialSkills.push(txt);
      }
    });

    // 8. Descrição completa da vaga ("About the job")
    let description_raw: string | null = null;
    const descSelectors = [
      '#job-details',
      '.jobs-description__content',
      '.jobs-description-content__text',
      '.jobs-box__html-content',
      'div[class*="jobs-description"]',
      'article',
      '.job-details-module',
    ];

    for (const sel of descSelectors) {
      const el = document.querySelector(sel);
      const txt = el?.textContent?.trim();
      if (txt && txt.length > 30) {
        description_raw = txt;
        break;
      }
    }

    // Fallback aprimorado por cabeçalho "About the job"
    if (!description_raw) {
      const headings = Array.from(document.querySelectorAll('h2, h3, h4'));
      const aboutHeading = headings.find((el) =>
        /about the job|sobre a vaga|sobre a área|sobre o emprego|nossa área/i.test(
          (el.textContent || '').trim()
        )
      );
      if (aboutHeading) {
        const container =
          aboutHeading.closest('.jobs-box__html-content') ||
          aboutHeading.closest('.job-details-module') ||
          aboutHeading.closest('.jobs-description') ||
          aboutHeading.closest('article') ||
          aboutHeading.parentElement?.parentElement ||
          aboutHeading.parentElement;
        const txt = container?.textContent?.trim();
        if (txt && txt.length > 30 && txt !== aboutHeading.textContent?.trim()) {
          description_raw = txt;
        }
      }
    }

    // 9. Extrair skills técnicas adicionais a partir da descrição
    const skills = extractSkillsFromDescription(description_raw, initialSkills);

    return {
      source: 'linkedin',
      job_url: canonicalUrl,
      title,
      company_name,
      location,
      linkedin_url: canonicalUrl,
      description_raw,
      workplace_type,
      employment_type,
      posted_time_ago,
      applicants_info,
      apply_type,
      apply_url,
      salary_info: null,
      hiring_team,
      skills,
    };
  },

  findActionsMountTarget(): ActionsMountTarget | null {
    const applyBtn =
      document.querySelector('button.jobs-apply-button') ||
      Array.from(document.querySelectorAll('button, a')).find((el) => {
        const text = (el.textContent || '').trim();
        return /^(apply|easy apply|candidatar|candidatura)/i.test(text);
      });

    let actionsContainer: HTMLElement | null =
      document.querySelector('.job-details-jobs-unified-top-card__actions') ||
      document.querySelector('.jobs-unified-top-card__actions-container') ||
      document.querySelector('.job-details-jobs-unified-top-card__container--two-pane');

    if (!actionsContainer && applyBtn && applyBtn.parentElement) {
      actionsContainer = applyBtn.parentElement;
    }

    if (!actionsContainer) return null;

    const applyTarget = applyBtn
      ? applyBtn.closest('.jobs-apply-button--top-card') || applyBtn
      : null;

    return {
      container: actionsContainer,
      insertBefore: applyTarget,
      applyFlexLayout: true,
    };
  },
};
