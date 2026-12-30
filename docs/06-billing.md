# 06 — Doações e selos (substitui o modelo de assinatura)

O TrackApply é **100% gratuito**, sem restrições de uso. Doações são opcionais e dão direito a selos.

## Faixas (doação única anual, Stripe Checkout `mode=payment`)
| Selo | Valor |
|---|---|
| Bronze | R$ 19,90 |
| Prata | R$ 24,90 |
| Ouro | R$ 29,90 |
| Diamante | R$ 34,90 |
| Membro Jedi (extra) | valor livre, mín. R$ 5,00 |

## Regras
- Validade: **13 meses**; renovação manual (sem cobrança automática).
- Novo vencimento = `greatest(vencimento_atual, agora + 1 mês) + 12 meses`
  (1ª doação/vencido → agora + 13 meses; renovação antecipada → vencimento + 12 meses).
- Selos de faixa compartilham 1 slot (doação menor não rebaixa selo ativo); o Jedi é independente.
- Reembolso (`charge.refunded`) encerra o selo concedido pela doação.

## Implementação
- Banco: `supabase/migrations/20261217000001_donations_badges.sql` (`donations`, `user_badges`, `grant_donation`, `refund_donation`).
- Edge Functions: `create-checkout-session` (valores definidos no servidor), `stripe-webhook` (`checkout.session.completed`, `charge.refunded`).
- Front: `/apoiar` (SupportPage), `DonorBadge`, `useBadges`, `src/lib/badges.ts`. `/planos` redireciona para `/apoiar`.
- Webhook Stripe: habilitar os eventos `checkout.session.completed` e `charge.refunded`.
