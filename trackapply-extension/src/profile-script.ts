// ==============================================================================
// TrackApply - Content Script para páginas de perfil do LinkedIn (/in/*)
// ==============================================================================

const TECH_SKILLS_DICTIONARY = [
  "AWS", "Azure", "GCP", "Google Cloud", "BigQuery", "Snowflake", "Databricks",
  "Spark", "PySpark", "Airflow", "Kafka", "dbt", "Hadoop", "ETL", "ELT",
  "Data Lake", "Data Warehouse", "Lakehouse",
  "Python", "SQL", "NoSQL", "JavaScript", "TypeScript", "Java", "C#", "C++",
  "Go", "Golang", "Rust", "Ruby", "PHP", "Scala", "R", "Bash", "Shell",
  "PostgreSQL", "MySQL", "MongoDB", "Redis", "Elasticsearch", "DynamoDB",
  "Cassandra", "Oracle", "SQL Server",
  "Docker", "Kubernetes", "Terraform", "CI/CD", "Git", "GitHub", "GitLab",
  "Linux", "Jenkins", "Ansible", "Prometheus", "Grafana",
  "React", "Next.js", "Vue.js", "Angular", "Node.js", "Express", "FastAPI",
  "Django", "Flask", "Spring Boot", "GraphQL", "REST API", "Microservices",
  "Machine Learning", "Deep Learning", "IA", "AI", "GenAI", "Scrum", "Kanban", "Agile",
  "Automação", "Testes", "Compliance", "Engenharia de Dados", "Ciência da Computação",
];

function extractSkillsFromDOMAndText(): string[] {
  const foundSkills = new Set<string>();

  // 1. Extração por badges ou itens de lista de competências no perfil
  const skillElements = document.querySelectorAll(
    '.pvs-list__paged-list-item span[aria-hidden="true"], .pv-skill-categories-section span[aria-hidden="true"], a[href*="/details/skills"] span[aria-hidden="true"]'
  );
  skillElements.forEach((el) => {
    const text = (el.textContent || '').trim();
    if (text && text.length > 1 && text.length < 50 && !/competência|skill|endossado/i.test(text)) {
      foundSkills.add(text);
    }
  });

  // 2. Extração por varredura de texto completo (Sobre, Experiência, etc.)
  const fullProfileText = document.body.innerText || '';
  for (const skill of TECH_SKILLS_DICTIONARY) {
    const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(`(?<=^|[^a-zA-Z0-9+#])${escaped}(?=$|[^a-zA-Z0-9+#])`, "i");
    if (regex.test(fullProfileText)) {
      foundSkills.add(skill);
    }
  }

  return Array.from(foundSkills);
}

function showProfileToast(message: string, isError = false) {
  let toast = document.getElementById('trackapply-profile-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'trackapply-profile-toast';
    Object.assign(toast.style, {
      position: 'fixed',
      bottom: '24px',
      right: '24px',
      padding: '12px 20px',
      borderRadius: '12px',
      fontFamily: 'system-ui, -apple-system, sans-serif',
      fontSize: '13px',
      fontWeight: '600',
      color: '#fff',
      zIndex: '999999',
      boxShadow: '0 10px 25px rgba(0,0,0,0.4)',
      transition: 'all 0.3s ease',
    });
    document.body.appendChild(toast);
  }

  toast.style.backgroundColor = isError ? '#e11d48' : '#4f46e5';
  toast.textContent = message;
  toast.style.display = 'block';

  setTimeout(() => {
    if (toast) toast.style.display = 'none';
  }, 4500);
}

async function syncProfileSkills() {
  if (!chrome.runtime?.id) {
    showProfileToast('⚠️ A extensão foi atualizada/recarregada. Atualize esta página (F5) para reconectar.', true);
    return;
  }

  const skills = extractSkillsFromDOMAndText();
  if (skills.length === 0) {
    showProfileToast('ℹ️ Nenhuma skill identificada nesta página de perfil.');
    return;
  }

  showProfileToast(`⏳ Sincronizando ${skills.length} skills com o TrackApply...`);

  try {
    const result = await chrome.runtime.sendMessage({
      action: 'SYNC_USER_SKILLS',
      skills,
    });

    if (!result || !result.success) {
      showProfileToast(result?.error || '❌ Erro ao enviar skills para o TrackApply.', true);
      return;
    }

    showProfileToast(`✨ Sucesso! ${result.message || `${skills.length} skills sincronizadas!`}`);
  } catch (err: any) {
    console.error('Erro ao sincronizar skills via sendMessage:', err);
    const errMsg = String(err?.message || err || '');
    if (!chrome.runtime?.id || errMsg.includes('Extension context invalidated') || errMsg.includes('context invalidated')) {
      showProfileToast('⚠️ A extensão foi atualizada/recarregada. Atualize esta página (F5) para reconectar.', true);
    } else {
      showProfileToast('❌ Erro na comunicação com a extensão.', true);
    }
  }
}

function injectSyncButton() {
  if (document.getElementById('trackapply-profile-sync-btn')) return;

  const btn = document.createElement('button');
  btn.id = 'trackapply-profile-sync-btn';
  btn.type = 'button';
  btn.innerHTML = '✨ Sincronizar Skills (TrackApply)';
  Object.assign(btn.style, {
    position: 'fixed',
    bottom: '24px',
    left: '24px',
    padding: '10px 18px',
    borderRadius: '9999px',
    backgroundColor: '#4f46e5',
    color: '#ffffff',
    border: '1px solid rgba(255,255,255,0.2)',
    fontWeight: '700',
    fontSize: '13px',
    cursor: 'pointer',
    zIndex: '999998',
    boxShadow: '0 8px 20px rgba(79, 70, 229, 0.4)',
    transition: 'all 0.2s ease',
  });

  btn.addEventListener('mouseover', () => {
    btn.style.backgroundColor = '#4338ca';
    btn.style.transform = 'scale(1.03)';
  });
  btn.addEventListener('mouseout', () => {
    btn.style.backgroundColor = '#4f46e5';
    btn.style.transform = 'scale(1)';
  });

  btn.addEventListener('click', () => {
    syncProfileSkills();
  });

  document.body.appendChild(btn);
}

const observer = new MutationObserver(() => {
  if (window.location.href.includes('/in/')) {
    injectSyncButton();
  }
});

observer.observe(document.body, { childList: true, subtree: true });
injectSyncButton();
