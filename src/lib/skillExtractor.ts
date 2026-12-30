/**
 * Dicionário e extrator inteligente de Tech & Hard Skills a partir do texto
 * completo da descrição da vaga ("About the job") ou do perfil do candidato.
 *
 * Regras de normalização:
 * - Termos são buscados de forma case-insensitive no texto.
 * - Aliases mapeiam variações para o nome canônico salvo no catálogo.
 * - O nome canônico é o primeiro elemento de cada grupo de aliases.
 */

/** Mapa de aliases: chave = variação encontrada no texto, valor = nome canônico */
const SKILL_ALIASES: Record<string, string> = {
  // GCP / Google Cloud
  'google cloud platform': 'GCP',
  'google cloud': 'GCP',
  // Airflow
  'apache airflow': 'Airflow',
  // Spark
  'apache spark': 'Spark',
  // dbt
  'dbt core': 'dbt',
  'dbt cloud': 'dbt',
  'dbt labs': 'dbt',
  // Kafka
  'apache kafka': 'Kafka',
  // Hive
  'apache hive': 'Hive',
  // Hadoop
  'apache hadoop': 'Hadoop',
  // Flink
  'apache flink': 'Flink',
  // CI/CD
  'cicd': 'CI/CD',
  'ci/cd': 'CI/CD',
  'integração contínua': 'CI/CD',
  // ML
  'machine learning': 'Machine Learning',
  'aprendizado de máquina': 'Machine Learning',
  // Deep Learning
  'deep learning': 'Deep Learning',
  'redes neurais': 'Deep Learning',
  // Data Engineering
  'engenharia de dados': 'Data Engineering',
  'data engineering': 'Data Engineering',
  // Analytics Engineering
  'analytics engineering': 'Analytics Engineering',
  'engenharia analítica': 'Analytics Engineering',
  'engenharia analitica': 'Analytics Engineering',
  // Data Modeling
  'data modeling': 'Data Modeling',
  'modelagem de dados': 'Data Modeling',
  // Data Governance
  'data governance': 'Data Governance',
  'governança de dados': 'Data Governance',
  'governanca de dados': 'Data Governance',
  // Data Warehouse
  'data warehouse': 'Data Warehouse',
  'dw': 'Data Warehouse',
  // Data Lake
  'data lake': 'Data Lake',
  // Lakehouse
  'lakehouse': 'Lakehouse',
  'lake house': 'Lakehouse',
  // REST API
  'rest api': 'REST API',
  'restful': 'REST API',
  'api rest': 'REST API',
  // Microservices
  'microsserviços': 'Microservices',
  'microsservicos': 'Microservices',
  // SQL Server
  'microsoft sql server': 'SQL Server',
  'mssql': 'SQL Server',
  // Power BI
  'powerbi': 'Power BI',
  'power bi': 'Power BI',
  // Looker
  'looker platform': 'Looker',
  'looker studio': 'Looker Studio',
  // Spring Boot
  'spring boot': 'Spring Boot',
  'spring framework': 'Spring Boot',
  // Next.js
  'nextjs': 'Next.js',
  'next js': 'Next.js',
  // Vue.js
  'vuejs': 'Vue.js',
  'vue js': 'Vue.js',
  // Node.js
  'nodejs': 'Node.js',
  'node js': 'Node.js',
  // Golang
  'go lang': 'Go',
  'golang': 'Go',
}

export const TECH_SKILLS_DICTIONARY = [
  // Cloud & Plataformas
  'AWS',
  'Azure',
  'GCP',
  'Google Cloud',
  'Multicloud',
  // Big Data & Analytics
  'BigQuery',
  'Snowflake',
  'Databricks',
  'Spark',
  'PySpark',
  'Airflow',
  'Kafka',
  'dbt',
  'Hadoop',
  'Hive',
  'Flink',
  'Presto',
  'Trino',
  'ETL',
  'ELT',
  'Data Lake',
  'Data Warehouse',
  'Lakehouse',
  'Delta Lake',
  'Apache Iceberg',
  // BI & Visualização
  'Looker',
  'Looker Studio',
  'Power BI',
  'Tableau',
  'Metabase',
  'Grafana',
  'Superset',
  'Redash',
  // Analytics & Data Engineering
  'Analytics Engineering',
  'Data Engineering',
  'Data Modeling',
  'Data Governance',
  'DataOps',
  'MLOps',
  // Linguagens & Query
  'Python',
  'SQL',
  'NoSQL',
  'JavaScript',
  'TypeScript',
  'Java',
  'Scala',
  'C#',
  'C++',
  'Go',
  'Golang',
  'Rust',
  'Ruby',
  'PHP',
  'R',
  'Bash',
  'Shell',
  // Bancos de Dados
  'PostgreSQL',
  'MySQL',
  'MongoDB',
  'Redis',
  'Elasticsearch',
  'DynamoDB',
  'Cassandra',
  'Oracle',
  'SQL Server',
  'Redshift',
  'Bigtable',
  'Firestore',
  'AlloyDB',
  'Spanner',
  // DevOps & Infra
  'Docker',
  'Kubernetes',
  'Terraform',
  'CI/CD',
  'Git',
  'GitHub',
  'GitLab',
  'Linux',
  'Jenkins',
  'Ansible',
  'Prometheus',
  'Datadog',
  'Helm',
  // Frameworks & Libs
  'React',
  'Next.js',
  'Vue.js',
  'Angular',
  'Node.js',
  'Express',
  'FastAPI',
  'Django',
  'Flask',
  'Spring Boot',
  'GraphQL',
  'REST API',
  'Microservices',
  // IA & ML
  'Machine Learning',
  'Deep Learning',
  'IA',
  'AI',
  'GenAI',
  'LLM',
  'NLP',
  'Computer Vision',
  'TensorFlow',
  'PyTorch',
  'scikit-learn',
  'Vertex AI',
  'SageMaker',
  'OpenAI',
  // Metodologias & Práticas
  'Scrum',
  'Kanban',
  'Agile',
  'JIRA',
  'Confluence',
  'Automação',
  'Testes',
  'TDD',
  'Compliance',
  // Perfis / Funções
  'Engenharia de Dados',
  'Analytics Engineering',
  'Ciência da Computação',
]

/**
 * Extrai skills técnicas de um texto livre (descrição de vaga, bio do LinkedIn, currículo).
 * Retorna os nomes canônicos das skills encontradas (deduplicated).
 */
export function extractSkillsFromText(text?: string | null): string[] {
  if (!text) return []

  const found = new Set<string>()

  // 1. Checar aliases primeiro (termos mais longos têm prioridade)
  const aliasEntries = Object.entries(SKILL_ALIASES).sort(
    (a, b) => b[0].length - a[0].length
  )
  for (const [alias, canonical] of aliasEntries) {
    const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const regex = new RegExp(`(?<![a-zA-Z0-9+#])${escaped}(?![a-zA-Z0-9+#])`, 'i')
    if (regex.test(text)) {
      found.add(canonical)
    }
  }

  // 2. Checar o dicionário principal
  for (const skill of TECH_SKILLS_DICTIONARY) {
    if (found.has(skill)) continue // já adicionado via alias
    const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const regex = new RegExp(`(?<![a-zA-Z0-9+#])${escaped}(?![a-zA-Z0-9+#])`, 'i')
    if (regex.test(text)) {
      found.add(skill)
    }
  }

  return Array.from(found)
}
