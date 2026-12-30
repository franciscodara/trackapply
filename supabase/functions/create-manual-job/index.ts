// ==============================================================================
// TrackApply - Edge Function: create-manual-job
// ==============================================================================
// Invocada pelo frontend quando o usuário adiciona uma vaga manualmente
// (indicação de amigo, e-mail, site de vagas, etc.).
//
// Responsabilidades:
// 1. Validar autenticação do usuário (JWT Supabase).
// 2. Inserir a vaga na tabela `jobs` com linkedin_url = NULL e source = 'manual'.
// 3. Criar a candidatura em `applications` na coluna escolhida pelo usuário
//    (ou na primeira coluna, se não informada).
// 4. Registrar movimentação inicial em `stage_history`.
// 5. Extrair e salvar skills da descrição (quando fornecida).
// ==============================================================================

// @ts-ignore - Especificador do Deno Runtime (npm:)
import { createClient } from "npm:@supabase/supabase-js@2";

declare const Deno: any;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

// Mesmo dicionário utilizado em capture-job para extração automática de skills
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

interface CreateManualJobPayload {
  title?: string;
  company_name?: string;
  location?: string;
  description_raw?: string;
  apply_url?: string;
  stage_id?: string; // Coluna inicial escolhida pelo usuário (opcional)
}

Deno.serve(async (req: Request) => {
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

    // 1. Validar JWT do usuário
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

    // 2. Ler e validar payload
    const body: CreateManualJobPayload = await req.json();
    const title = body.title?.trim();
    const company_name = body.company_name?.trim();
    const location = body.location?.trim() ?? null;
    const description_raw = body.description_raw?.trim() ?? null;
    const apply_url = body.apply_url?.trim() ?? null;
    const requested_stage_id = body.stage_id ?? null;

    if (!title || !company_name) {
      return new Response(
        JSON.stringify({ error: "Campos obrigatórios ausentes: title, company_name" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // 3. Cliente com secret key para escrita nas tabelas protegidas
    const serviceClient = createClient(supabaseUrl, supabaseSecretKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    // 4. Inserir vaga com source='manual' e linkedin_url=NULL
    const { data: job, error: jobError } = await serviceClient
      .from("jobs")
      .insert({
        linkedin_url: null,
        title,
        company_name,
        location,
        description_raw,
        apply_url,
        source: "manual",
        captured_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (jobError || !job) {
      return new Response(
        JSON.stringify({ error: "Falha ao criar vaga", details: jobError?.message }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // 5. Extrair e salvar skills da descrição (se houver)
    const extractedSkills = extractSkillsFromText(description_raw);
    if (extractedSkills.length > 0) {
      for (const skillName of extractedSkills) {
        try {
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

    // 6. Determinar a coluna de destino
    //    Prioridade: stage_id informado pelo usuário → coluna "Vagas" → primeira coluna
    let targetStageId: string | null = null;

    if (requested_stage_id) {
      // Validar que o stage_id pertence ao usuário
      const { data: stageCheck } = await serviceClient
        .from("stages")
        .select("id")
        .eq("id", requested_stage_id)
        .eq("user_id", user.id)
        .maybeSingle();

      if (stageCheck) {
        targetStageId = stageCheck.id;
      }
    }

    if (!targetStageId) {
      // Fallback: coluna "Vagas" ou primeira por order
      const { data: defaultStage } = await serviceClient
        .from("stages")
        .select("id, name, order")
        .eq("user_id", user.id)
        .eq("name", "Vagas")
        .maybeSingle();

      if (defaultStage) {
        targetStageId = defaultStage.id;
      } else {
        const { data: firstStage, error: stageError } = await serviceClient
          .from("stages")
          .select("id")
          .eq("user_id", user.id)
          .order("order", { ascending: true })
          .limit(1)
          .maybeSingle();

        if (stageError || !firstStage) {
          // Limpar a vaga criada para evitar órfão
          await serviceClient.from("jobs").delete().eq("id", job.id);
          return new Response(
            JSON.stringify({ error: "Nenhuma coluna de estágio encontrada para o usuário" }),
            { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }
        targetStageId = firstStage.id;
      }
    }

    // 7. Criar candidatura
    const { data: application, error: appError } = await serviceClient
      .from("applications")
      .insert({
        user_id: user.id,
        job_id: job.id,
        stage_id: targetStageId,
      })
      .select()
      .single();

    if (appError || !application) {
      // Limpar vaga órfã
      await serviceClient.from("jobs").delete().eq("id", job.id);
      return new Response(
        JSON.stringify({ error: "Falha ao criar candidatura", details: appError?.message }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // 8. Registrar entrada no stage_history
    const { error: historyError } = await serviceClient
      .from("stage_history")
      .insert({
        application_id: application.id,
        from_stage_id: null,
        to_stage_id: targetStageId,
        changed_at: new Date().toISOString(),
      });

    if (historyError) {
      console.error("Aviso: Falha ao registrar stage_history:", historyError);
    }

    return new Response(
      JSON.stringify({
        success: true,
        job,
        application,
        skills_extracted: extractedSkills,
      }),
      { status: 201, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("Erro interno em create-manual-job:", err);
    return new Response(
      JSON.stringify({ error: "Erro interno no servidor", details: String(err) }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
