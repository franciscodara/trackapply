// ==============================================================================
// TrackApply — Edge Function: create-checkout-session (doações)
// ==============================================================================
// Recebe { badge_type, amount_cents? } do usuário autenticado e retorna a URL de
// uma Stripe Checkout Session em modo "payment" (pagamento único, sem renovação
// automática). Os valores das faixas são definidos AQUI (nunca confiar no client).
//
// Variáveis de ambiente (Supabase secrets):
//   STRIPE_SECRET_KEY, SUPABASE_URL, SB_SECRET_KEY (fallback: SUPABASE_SERVICE_ROLE_KEY)
// ==============================================================================

// @ts-ignore
import Stripe from "npm:stripe@14.21.0";
// @ts-ignore
import { createClient } from "npm:@supabase/supabase-js@2";

declare const Deno: any;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Faixas fixas (centavos de BRL) — doação única anual
const TIER_AMOUNTS: Record<string, number> = {
  bronze: 1990,
  prata: 2490,
  ouro: 2990,
  diamante: 3490,
};
const TIER_LABELS: Record<string, string> = {
  bronze: "Bronze",
  prata: "Prata",
  ouro: "Ouro",
  diamante: "Diamante",
  jedi: "Membro Jedi",
};

// Selo Jedi: valor livre
const JEDI_MIN_CENTS = 500; // R$ 5,00
const JEDI_MAX_CENTS = 1_000_000; // R$ 10.000,00

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) return json({ error: "Missing Authorization header" }, 401);

    const supabaseSecretKey =
      Deno.env.get("SB_SECRET_KEY") || Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      supabaseSecretKey,
      { auth: { persistSession: false, autoRefreshToken: false } }
    );

    const { data: { user }, error: userError } = await supabase.auth.getUser(
      authHeader.replace("Bearer ", "")
    );
    if (userError || !user) return json({ error: "Unauthorized" }, 401);

    const { badge_type, amount_cents } = (await req.json()) as {
      badge_type?: string;
      amount_cents?: number;
    };

    if (!badge_type || !(badge_type in TIER_LABELS)) {
      return json({ error: `badge_type inválido. Aceitos: ${Object.keys(TIER_LABELS).join(", ")}` }, 400);
    }

    let unitAmount: number;
    if (badge_type === "jedi") {
      if (
        !Number.isInteger(amount_cents) ||
        (amount_cents as number) < JEDI_MIN_CENTS ||
        (amount_cents as number) > JEDI_MAX_CENTS
      ) {
        return json({ error: "Valor inválido para o selo Jedi (mín. R$ 5,00)." }, 400);
      }
      unitAmount = amount_cents as number;
    } else {
      unitAmount = TIER_AMOUNTS[badge_type];
    }

    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY")!, { apiVersion: "2024-04-10" });
    const origin = req.headers.get("origin") || "https://trackapply.app";

    const metadata = {
      supabase_user_id: user.id,
      badge_type,
    };

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: user.email!,
      locale: "pt-BR",
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "brl",
            unit_amount: unitAmount,
            product_data: {
              name: `Doação TrackApply — Selo ${TIER_LABELS[badge_type]}`,
              description: "Doação única anual. Validade do selo: 13 meses.",
            },
          },
        },
      ],
      success_url: `${origin}/checkout/sucesso?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/apoiar`,
      metadata,
      payment_intent_data: { metadata },
    });

    return json({ url: session.url });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Erro interno";
    console.error("[create-checkout-session] Erro:", message);
    return json({ error: message }, 500);
  }
});
