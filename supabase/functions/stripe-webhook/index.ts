// ==============================================================================
// TrackApply — Edge Function: stripe-webhook (doações)
// ==============================================================================
// Eventos tratados:
//   - checkout.session.completed → registra doação e concede/renova selo
//   - charge.refunded            → marca doação como reembolsada e encerra o selo
//
// Segurança: valida assinatura (stripe-signature + STRIPE_WEBHOOK_SECRET)
// Idempotência: stripe_event_id único em billing_events + stripe_session_id
//               único em donations (dentro de grant_donation)
// ==============================================================================

// @ts-ignore
import Stripe from "npm:stripe@14.21.0";
// @ts-ignore
import { createClient } from "npm:@supabase/supabase-js@2";

declare const Deno: any;

const VALID_BADGES = ["bronze", "prata", "ouro", "diamante", "jedi"];

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") {
    return new Response("Method Not Allowed", { status: 405 });
  }

  const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY")!, { apiVersion: "2024-04-10" });
  const supabaseSecretKey =
    Deno.env.get("SB_SECRET_KEY") || Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    supabaseSecretKey,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );

  const signature = req.headers.get("stripe-signature");
  if (!signature) return new Response("Missing stripe-signature", { status: 400 });

  const rawBody = await req.text();

  let event: Stripe.Event;
  try {
    event = await stripe.webhooks.constructEventAsync(
      rawBody,
      signature,
      Deno.env.get("STRIPE_WEBHOOK_SECRET")!
    );
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Signature verification failed";
    console.error("[stripe-webhook] Assinatura inválida:", msg);
    return new Response(`Webhook signature error: ${msg}`, { status: 400 });
  }

  // Idempotência
  const { data: existingEvent } = await supabase
    .from("billing_events")
    .select("id")
    .eq("stripe_event_id", event.id)
    .maybeSingle();

  if (existingEvent) {
    return new Response(JSON.stringify({ received: true, duplicate: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }

  let userId: string | null = null;

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        userId = session.metadata?.supabase_user_id ?? null;
        const badgeType = session.metadata?.badge_type ?? null;

        if (session.mode !== "payment" || session.payment_status !== "paid") break;

        if (!userId || !badgeType || !VALID_BADGES.includes(badgeType)) {
          console.error("[stripe-webhook] checkout.session.completed sem metadata válida");
          break;
        }

        const { error } = await supabase.rpc("grant_donation", {
          p_user_id: userId,
          p_badge_type: badgeType,
          p_amount_cents: session.amount_total ?? 0,
          p_session_id: session.id,
          p_payment_intent_id: (session.payment_intent as string) ?? null,
        });
        if (error) throw error;
        break;
      }

      case "charge.refunded": {
        const charge = event.data.object as Stripe.Charge;
        if (charge.payment_intent && charge.refunded) {
          const { error } = await supabase.rpc("refund_donation", {
            p_payment_intent_id: charge.payment_intent as string,
          });
          if (error) throw error;
        }
        break;
      }

      default:
        console.log(`[stripe-webhook] Evento ignorado: ${event.type}`);
    }

    // Registra após processar com sucesso (falhas permitem retry do Stripe)
    await supabase.from("billing_events").insert({
      user_id: userId,
      stripe_event_id: event.id,
      type: event.type,
      payload: event as unknown as Record<string, unknown>,
    });

    return new Response(JSON.stringify({ received: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : JSON.stringify(err);
    console.error(`[stripe-webhook] Erro ao processar ${event.type}:`, msg);
    return new Response(`Processing error: ${msg}`, { status: 500 });
  }
});
