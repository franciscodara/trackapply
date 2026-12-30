# Prompt de Handoff — Landing Page de Marketing (Rota `/`)

Sou o responsável por implementar a landing page de marketing do TrackApply, que
substitui o redirecionamento atual da raiz (`/`) direto para `/auth`.

## Contexto
O app web já existe e está em produção (Vite + React + TypeScript + Tailwind). A
landing page é single-page (all-in-one), com seções em scroll e links de âncora. A
especificação completa de conteúdo e estratégia está em `docs/08-landing-page.md` —
leia esse arquivo primeiro, ele define a ordem das seções, os textos-guia e o que
está fora de escopo.

**Não altere a rota `/auth` nem o fluxo de login/cadastro existente.** Esta tarefa é
só sobre a nova página em `/`.

## O que preciso que você faça

1. Crie um componente de página `LandingPage` (ex.: `src/pages/LandingPage.tsx`) e
   ajuste o roteamento da raiz (`/`) com a seguinte lógica:
   - **Sem sessão ativa** (verificar via Supabase Auth) → renderiza `LandingPage`.
   - **Sessão ativa** → redireciona imediatamente para `/board`, sem exibir a
     landing. Faça essa verificação o mais rápido possível no carregamento, para
     evitar um "flash" da landing antes do redirecionamento.
   Os CTAs "Criar conta grátis" e "Entrar" dentro da landing devem levar para
   `/auth` (comportamento que já existe, não recriar).

2. Implemente as seções na ordem definida em `docs/08-landing-page.md` seção 2:
   - Hero (headline + subtítulo + 2 CTAs + screenshot do Kanban)
   - O que somos (3 cards: Kanban do processo, Captura em 1 clique, Match de skills)
   - Como funciona (3 passos, cada um com imagem)
   - Funcionalidades em detalhe (imagem + texto alternando lado)
   - **Planos e preços** (4 colunas: Mensal R$ 34,90/mês, Trimestral R$ 29,90/mês,
     Semestral R$ 24,90/mês, Anual R$ 19,90/mês — cada coluna exibindo também o
     valor total cobrado por ciclo como texto de apoio, ex.: "R$ 89,70 cobrados a
     cada 3 meses". Ver `docs/06-billing.md` seção 3 para os valores exatos. Deixe
     claro e em destaque que os primeiros 15 dias são grátis e sem necessidade de
     cartão — os botões desta seção levam para `/auth` (cadastro), não para
     checkout direto, já que o pagamento só é necessário após o trial.)
   - CTA final
   - Rodapé (logo + e-mail de contato `contato@codara.tech` — SEM formulário de
     contato, apenas o endereço de e-mail como texto/link `mailto:`)

3. Use os assets de imagem que eu vou fornecer na pasta `public/landing/` (screenshots
   reais do produto). Se algum ainda não estiver disponível quando você rodar esta
   tarefa, use um placeholder visualmente discreto (ex.: bloco cinza com o texto
   "screenshot em breve") em vez de travar a implementação — me avise quais faltam.

4. Ajuste `index.html`: `<title>`, `<meta name="description">`, e tags Open Graph
   básicas (`og:title`, `og:description`, `og:image`) apontando para a URL de
   produção (`https://trackapply-zeta.vercel.app/`).

5. Adicione `loading="lazy"` em todas as imagens abaixo da seção Hero.

6. Garanta responsividade mobile — a maioria do tráfego de link compartilhado
   (extensão, redes sociais) tende a vir de celular.

## Restrições
- Não invente depoimentos, números de usuários, ou qualquer prova social
  fabricada.
- Não adicione formulário de contato no rodapé — apenas o e-mail, como especificado.
- Os botões de plano não devem redirecionar para checkout do Stripe diretamente —
  isso só existe a partir de `/auth` em diante, quando o backend de billing
  (`docs/06-billing.md`) estiver implementado. Por ora, os botões de plano na
  landing levam para `/auth` (cadastro), iniciando o trial.
- Não instale nenhuma nova dependência — a landing deve usar só o que já está no
  projeto (Tailwind, ícones já em uso, etc.), a menos que você identifique uma
  necessidade real e me avise antes de instalar algo novo.
