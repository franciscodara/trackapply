// ==============================================================================
// TrackApply (Job Application Tracker) - Edge Function: capture-job
// ==============================================================================
// Invocada pela extensão de navegador Chrome Manifest V3 ao capturar uma vaga
// diretamente na interface visível de plataformas suportadas (LinkedIn, Indeed BR).
//
// Responsabilidades:
// 1. Validar a autenticação do usuário (JWT Supabase).
// 2. Validar a coerência entre `source` e o domínio da URL canônica (`job_url`).
// 3. Fazer upsert da vaga na tabela `jobs` pelo `job_url` (mantendo `linkedin_url`
//    para retrocompatibilidade quando `source = 'linkedin'`).
// 4. Criar a candidatura inicial em `applications` vinculada à coluna inicial
//    do Kanban do usuário ("Vagas" ou coluna de menor order).
// 5. Registrar a movimentação inicial em `stage_history` com `from_stage_id = null`.

// @ts-ignore - Especificador do Deno Runtime (npm:)
import { createClient } from "npm:@supabase/supabase-js@2";

// Evita avisos "Cannot find name 'Deno'" em editores sem a extensão Deno ativa
declare const Deno: any;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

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

function extractSkillsFromText(text?: string | null): string[] {
  if (!text) return [];
  const found: string[] = [];
  for (const skill of TECH_SKILLS_DICTIONARY) {
    const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(`(?<=^|[^a-zA-Z0-9+#])${escaped}(?=$|[^a-zA-Z0-9+#])`, "i");
    if (regex.test(text)) {
      found.push(skill);
    }
  }
  return found;
}


interface HiringTeamMember {
  name: string;
  role?: string;
  email?: string;
  phone?: string;
  notes?: string;
  url?: string;
}

type JobSource = "linkedin" | "indeed";

interface CaptureJobPayload {
  source?: JobSource;
  title?: string;
  company_name?: string;
  location?: string;
  job_url?: string;
  url?: string;
  linkedin_url?: string;
  description?: string;
  description_raw?: string;
  workplace_type?: string;
  employment_type?: string;
  posted_time_ago?: string;
  applicants_info?: string;
  apply_type?: string;
  apply_url?: string;
  salary_info?: string;
  hiring_team?: HiringTeamMember[];
  skills?: string[];
}

Deno.serve(async (req: Request) => {
  // Tratar requisição preflight (CORS)
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: "Token de autenticação ausente (Authorization header obrigatório)" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const supabasePublishableKey =
      Deno.env.get("SB_PUBLISHABLE_KEY") || Deno.env.get("SUPABASE_ANON_KEY") || "";
    const supabaseSecretKey =
      Deno.env.get("SB_SECRET_KEY") || Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";

    // 1. Cliente autenticado com as credenciais do usuário para validar JWT
    const userClient = createClient(supabaseUrl, supabasePublishableKey, {
      global: { headers: { Authorization: authHeader } },
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data: { user }, error: userError } = await userClient.auth.getUser();
    if (userError || !user) {
      return new Response(
        JSON.stringify({ error: "Usuário não autenticado ou token inválido", details: userError?.message }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // 2. Ler payload da requisição
    const body: CaptureJobPayload = await req.json();
    const canonicalUrl = (body.job_url || body.linkedin_url || body.url)?.trim();
    const title = body.title?.trim();
    const company_name = body.company_name?.trim();
    const location = body.location?.trim() ?? null;
    const description_raw = (body.description_raw || body.description)?.trim() ?? null;
    const workplace_type = body.workplace_type?.trim() ?? null;
    const employment_type = body.employment_type?.trim() ?? null;
    const posted_time_ago = body.posted_time_ago?.trim() ?? null;
    const applicants_info = body.applicants_info?.trim() ?? null;
    const apply_type = body.apply_type?.trim() ?? null;
    const apply_url = body.apply_url?.trim() ?? null;
    const salary_info = body.salary_info?.trim() ?? null;
    const hiring_team = Array.isArray(body.hiring_team) ? body.hiring_team : [];
    const skillsList = Array.isArray(body.skills) ? body.skills.map(s => s.trim()).filter(Boolean) : [];

    if (!canonicalUrl || !title || !company_name) {
      return new Response(
        JSON.stringify({ error: "Campos obrigatórios ausentes: title, company_name, job_url" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    let parsedUrl: URL;
    try {
      parsedUrl = new URL(canonicalUrl);
    } catch {
      return new Response(
        JSON.stringify({ error: "URL da vaga inválida" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (parsedUrl.protocol !== "https:") {
      return new Response(
        JSON.stringify({ error: "A URL da vaga deve usar protocolo HTTPS" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const hostname = parsedUrl.hostname.toLowerCase();
    const resolvedSource: JobSource =
      body.source === "indeed"
        ? "indeed"
        : body.source === "linkedin"
          ? "linkedin"
          : hostname === "br.indeed.com"
            ? "indeed"
            : "linkedin";

    const isValidDomain =
      resolvedSource === "linkedin"
        ? hostname === "linkedin.com" || hostname.endsWith(".linkedin.com")
        : hostname === "br.indeed.com";

    if (!isValidDomain) {
      return new Response(
        JSON.stringify({
          error: `Domínio da URL incompatível com a origem '${resolvedSource}'`,
        }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // 3. Cliente com secret key para executar escrita em jobs e lógica segura
    const serviceClient = createClient(supabaseUrl, supabaseSecretKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    // Upsert na tabela jobs (evita duplicação de vagas pelo job_url canônico)
    const { data: job, error: jobError } = await serviceClient
      .from("jobs")
      .upsert(
        {
          job_url: canonicalUrl,
          linkedin_url: resolvedSource === "linkedin" ? canonicalUrl : null,
          source: resolvedSource,
          title,
          company_name,
          location,
          description_raw,
          workplace_type,
          employment_type,
          posted_time_ago,
          applicants_info,
          apply_type,
          apply_url,
          salary_info,
          captured_at: new Date().toISOString(),
        },
        { onConflict: "job_url" }
      )
      .select()
      .single();

    if (jobError || !job) {
      return new Response(
        JSON.stringify({ error: "Falha ao persistir vaga em jobs", details: jobError?.message }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Processar skills da vaga em job_skills (combinando payload e extração automática de description_raw)
    const extractedFromDesc = extractSkillsFromText(description_raw);
    const combinedSkills = Array.from(new Set([...skillsList, ...extractedFromDesc]));

    if (combinedSkills.length > 0) {
      for (const skillName of combinedSkills) {
        try {
          // 1. Encontrar ou criar em skills
          let { data: skill } = await serviceClient
            .from("skills")
            .select("id")
            .ilike("name", skillName)
            .maybeSingle();

          if (!skill) {
            const { data: createdSkill } = await serviceClient
              .from("skills")
              .insert({ name: skillName })
              .select("id")
              .maybeSingle();
            skill = createdSkill;
          }

          if (skill?.id) {
            await serviceClient
              .from("job_skills")
              .upsert(
                { job_id: job.id, skill_id: skill.id },
                { onConflict: "job_id, skill_id" }
              );
          }
        } catch (e) {
          console.error("Erro ao processar skill:", skillName, e);
        }
      }
    }

    // 4. Localizar a coluna inicial do Kanban para o usuário ("Vagas" ou coluna de menor order)
    let { data: stage } = await serviceClient
      .from("stages")
      .select("id, name, order")
      .eq("user_id", user.id)
      .eq("name", "Vagas")
      .maybeSingle();

    if (!stage) {
      const { data: firstStage, error: stageError } = await serviceClient
        .from("stages")
        .select("id, name, order")
        .eq("user_id", user.id)
        .order("order", { ascending: true })
        .limit(1)
        .maybeSingle();

      stage = firstStage;
      if (stageError || !stage) {
        return new Response(
          JSON.stringify({ error: "Nenhuma coluna de estágio encontrada para o usuário" }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    }

    // 5. Verificar se o usuário já possui uma application para essa vaga
    const { data: existingApp } = await serviceClient
      .from("applications")
      .select("*")
      .eq("user_id", user.id)
      .eq("job_id", job.id)
      .maybeSingle();

    const targetApp = existingApp || (
      await serviceClient
        .from("applications")
        .insert({
          user_id: user.id,
          job_id: job.id,
          stage_id: stage.id,
        })
        .select()
        .single()
    ).data;

    if (!targetApp) {
      return new Response(
        JSON.stringify({ error: "Falha ao processar candidatura" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const isNew = !existingApp;

    // Se é nova candidatura, registrar histórico
    if (isNew) {
      const { error: historyError } = await serviceClient
        .from("stage_history")
        .insert({
          application_id: targetApp.id,
          from_stage_id: null,
          to_stage_id: stage.id,
          changed_at: new Date().toISOString(),
        });

      if (historyError) {
        console.error("Aviso: Falha ao registrar entrada no stage_history:", historyError);
      }
    }

    // Salvar hiring_team em contacts
    if (hiring_team.length > 0 && targetApp) {
      for (const member of hiring_team) {
        if (!member.name) continue;
        try {
          // Evitar duplicidade de contato com mesmo nome na mesma candidatura
          const { data: existingContact } = await serviceClient
            .from("contacts")
            .select("id")
            .eq("application_id", targetApp.id)
            .eq("name", member.name)
            .maybeSingle();

          if (!existingContact) {
            await serviceClient
              .from("contacts")
              .insert({
                application_id: targetApp.id,
                user_id: user.id,
                name: member.name,
                role: member.role || "Recrutador(a) / Hiring Team",
                email: member.email || null,
                phone: member.phone || null,
                notes: member.url
                  ? `${member.url.includes('linkedin.com') ? 'Perfil LinkedIn' : 'Perfil'}: ${member.url}${member.notes ? `\n${member.notes}` : ''}`
                  : (member.notes || null),
              });
          }
        } catch (e) {
          console.error("Erro ao salvar contato:", member.name, e);
        }
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        job,
        application: targetApp,
        is_new: isNew,
        message: isNew ? undefined : "A candidatura para esta vaga já existe em seu Kanban.",
      }),
      { status: isNew ? 201 : 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("Erro interno em capture-job:", err);
    return new Response(
      JSON.stringify({ error: "Erro interno no servidor ao capturar vaga", details: String(err) }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
