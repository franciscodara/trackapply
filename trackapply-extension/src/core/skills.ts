// ==============================================================================
// TrackApply Extension - Extração compartilhada de skills técnicas
// ==============================================================================

const SKILL_ALIASES: Record<string, string> = {
  powerbi: 'Power BI',
  'power bi': 'Power BI',
  'google cloud platform': 'GCP',
  'google cloud': 'GCP',
  'apache airflow': 'Airflow',
  'apache spark': 'Spark',
  'apache kafka': 'Kafka',
  'data modeling': 'Data Modeling',
  'modelagem de dados': 'Data Modeling',
  'analytics engineering': 'Analytics Engineering',
  'engenharia analítica': 'Analytics Engineering',
  'engenharia analitica': 'Analytics Engineering',
  'microsoft fabric': 'Microsoft Fabric',
  'power automate': 'Power Automate',
  'power platform': 'Power Platform',
};

export const TECH_SKILLS_DICTIONARY = [
  'AWS', 'Azure', 'GCP', 'Google Cloud', 'BigQuery', 'Snowflake', 'Databricks',
  'Spark', 'PySpark', 'Airflow', 'Kafka', 'dbt', 'Hadoop', 'ETL', 'ELT',
  'Data Lake', 'Data Warehouse', 'Lakehouse', 'Data Modeling', 'Analytics Engineering',
  'Power BI', 'PowerBI', 'Power Automate', 'Power Platform', 'Microsoft Fabric',
  'Looker', 'Tableau', 'Excel',
  'Python', 'SQL', 'NoSQL', 'JavaScript', 'TypeScript', 'Java', 'C#', 'C++',
  'Go', 'Golang', 'Rust', 'Ruby', 'PHP', 'Scala', 'R', 'Bash', 'Shell',
  'PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'Elasticsearch', 'DynamoDB',
  'Cassandra', 'Oracle', 'SQL Server',
  'Docker', 'Kubernetes', 'Terraform', 'CI/CD', 'Git', 'GitHub', 'GitLab',
  'Linux', 'Jenkins', 'Ansible', 'Prometheus', 'Grafana',
  'React', 'Next.js', 'Vue.js', 'Angular', 'Node.js', 'Express', 'FastAPI',
  'Django', 'Flask', 'Spring Boot', 'GraphQL', 'REST API', 'Microservices',
  'Machine Learning', 'Deep Learning', 'IA', 'AI', 'GenAI', 'Scrum', 'Kanban', 'Agile',
  'Automação', 'Testes', 'Compliance', 'Engenharia de Dados', 'Ciência da Computação',
];

/**
 * Extrai skills técnicas a partir do texto da descrição e combina com skills pré-existentes sem duplicatas.
 */
export function extractSkillsFromDescription(
  description: string | null | undefined,
  existingSkills: string[] = []
): string[] {
  const skills = [...existingSkills];
  if (!description) return skills;

  for (const tech of TECH_SKILLS_DICTIONARY) {
    const escaped = tech.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(?<=^|[^a-zA-Z0-9+#])${escaped}(?=$|[^a-zA-Z0-9+#])`, 'i');
    if (regex.test(description)) {
      const canonical = SKILL_ALIASES[tech.toLowerCase()] || tech;
      if (!skills.some((s) => s.toLowerCase() === canonical.toLowerCase())) {
        skills.push(canonical);
      }
    }
  }

  return skills;
}
