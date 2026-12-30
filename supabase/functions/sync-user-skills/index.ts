// ==============================================================================
// TrackApply — Edge Function: sync-user-skills
// ==============================================================================
// Sincroniza em lote as skills do usuário autenticado.
// Chamada pela extensão Chrome (profile-script.ts) e pelo Web App.
//
// Fluxo por skill:
//   1. Busca na tabela `skills` (case-insensitive)
//   2. Se não existir, cria no catálogo
//   3. Verifica se já está vinculada ao usuário
//   4. Se não estiver, insere em `user_skills`

// @ts-ignore - Deno runtime (npm:)
import { createClient } from "npm:@supabase/supabase-js@2";

declare const Deno: any;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  const jsonHeaders = { ...corsHeaders, "Content-Type": "application/json" };

  try {
    // ── Autenticação ──
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: "Token de autenticação ausente" }),
        { status: 401, headers: jsonHeaders }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const supabasePublishableKey =
      Deno.env.get("SB_PUBLISHABLE_KEY") || Deno.env.get("SUPABASE_ANON_KEY") || "";
    const supabaseSecretKey =
      Deno.env.get("SB_SECRET_KEY") || Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";

    // Validar JWT
    const userClient = createClient(supabaseUrl, supabasePublishableKey, {
      global: { headers: { Authorization: authHeader } },
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const {
      data: { user },
      error: userError,
    } = await userClient.auth.getUser();

    if (userError || !user) {
      return new Response(
        JSON.stringify({
          error: "Sessão inválida ou expirada",
          details: userError?.message,
        }),
        { status: 401, headers: jsonHeaders }
      );
    }

    // ── Payload ──
    const body = await req.json();
    const skillsInput: string[] = Array.isArray(body.skills)
      ? body.skills
          .map((s: any) => String(s).trim())
          .filter((s: string) => s.length > 0)
      : [];

    if (skillsInput.length === 0) {
      return new Response(
        JSON.stringify({ success: true, count: 0, message: "Nenhuma skill informada" }),
        { status: 200, headers: jsonHeaders }
      );
    }

    // Usa secret key para bypass de RLS (seguro porque já validamos o user acima)
    const db = createClient(supabaseUrl, supabaseSecretKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    let synced = 0;

    for (const rawName of skillsInput) {
      try {
        const normalized = rawName.trim().toLowerCase();
        if (!normalized) continue;

        // 1. Buscar skill no catálogo (case-insensitive)
        let { data: skill } = await db
          .from("skills")
          .select("id, name")
          .ilike("name", normalized)
          .maybeSingle();

        // 2. Se não existir, criar
        if (!skill) {
          const { data: created, error: createError } = await db
            .from("skills")
            .insert({ name: normalized })
            .select("id, name")
            .maybeSingle();

          if (created && !createError) {
            skill = created;
          } else {
            // Race condition: outra requisição criou ao mesmo tempo — busca de novo
            const { data: refetched } = await db
              .from("skills")
              .select("id, name")
              .ilike("name", normalized)
              .maybeSingle();
            skill = refetched;
          }
        }

        if (!skill?.id) continue;

        // 3. Verificar se já está vinculada ao usuário
        const { data: existing } = await db
          .from("user_skills")
          .select("id")
          .eq("user_id", user.id)
          .eq("skill_id", skill.id)
          .maybeSingle();

        if (existing) {
          synced++; // Já existe — conta como sincronizada
          continue;
        }

        // 4. Inserir vinculação
        const { error: insertError } = await db
          .from("user_skills")
          .insert({ user_id: user.id, skill_id: skill.id });

        if (!insertError) {
          synced++;
        } else {
          // Se falhou por duplicata (constraint), tudo bem — conta como sucesso
          if (insertError.code === "23505") {
            synced++;
          } else {
            console.error(`Erro ao vincular skill "${normalized}":`, insertError);
          }
        }
      } catch (err) {
        console.error("Erro ao sincronizar skill:", rawName, err);
      }
    }

    console.log(
      `[sync-user-skills] user=${user.id} input=${skillsInput.length} synced=${synced}`
    );

    return new Response(
      JSON.stringify({
        success: true,
        count: synced,
        message: `${synced} skills sincronizadas com sucesso.`,
      }),
      { status: 200, headers: jsonHeaders }
    );
  } catch (error: any) {
    console.error("Erro em sync-user-skills:", error);
    return new Response(
      JSON.stringify({ error: error?.message || "Erro interno na Edge Function" }),
      { status: 500, headers: jsonHeaders }
    );
  }
});
