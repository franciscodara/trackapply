# Landing Page (Marketing) — TrackApply

> Substitui a tela atual de login como primeira coisa que o visitante vê na raiz (`/`). O fluxo de autenticação continua existindo em `/auth`, sem alterações — a landing só existe para converter, não para logar.

## 1. Por que all-in-one (single page)

Confirmado como a escolha certa neste estágio: o produto ainda não tem conteúdo suficiente (blog, cases de uso, comparativos) para justificar múltiplas páginas, e uma página única com scroll converte melhor porque o visitante vê toda a história sem decidir "clicar em outro lugar". Cada seção tem um `id` (ex.: `#como-funciona`) para permitir links de âncora no menu fixo do topo.

## 2. Estrutura de seções (ordem e propósito)

### 2.1 Hero
- Headline focada no problema, não na tecnologia: "Organize sua busca por emprego no LinkedIn — sem perder o controle de nenhuma candidatura".
- Subtítulo curto reforçando o mecanismo: extensão de 1 clique + Kanban.
- Dois CTAs: primário "Criar conta grátis" (leva a `/auth`), secundário "Ver como funciona" (scroll âncora para a seção 2.3).
- Abaixo do texto: screenshot real do Kanban em produção (não ilustração genérica) — é a prova mais forte que existe, porque mostra o produto de verdade.

### 2.2 O que somos (problema → solução, 3 blocos)
Três cards curtos, cada um com ícone + 1 frase:
- **Kanban do processo** — visualize onde cada candidatura está.
- **Captura em 1 clique** — sem sair do LinkedIn, sem planilha.
- **Match de skills** — saiba, antes de aplicar, se seu perfil combina com a vaga.

Essa seção existe para responder rapidamente "o que é isso" para quem chegou sem contexto (ex.: veio de um link compartilhado).

### 2.3 Como funciona (3 passos, com imagem em cada um)
1. Instale a extensão e capture a vaga do LinkedIn.
2. A vaga cai automaticamente na coluna "Vagas" do seu Kanban.
3. Marque as skills exigidas, veja seu % de match, e acompanhe até a entrevista.

Cada passo com um screenshot real (não mockup) — a extensão em ação, o card no Kanban, o badge de match.

### 2.4 Funcionalidades em detalhe
Expansão da seção 2.2 com mais profundidade — pode ser um layout de "imagem à esquerda, texto à direita" alternando lado, cobrindo:
- O board completo com as 8 colunas.
- O detalhe do card (skills, match, contatos, notas).
- A extensão em uso sobre uma página real de vaga do LinkedIn.

### 2.5 Planos e preços
Quatro colunas (Mensal, Trimestral, Semestral, Anual), com o plano Anual destacado visualmente (borda/cor diferente) como "melhor valor" — prática padrão de pricing que direciona o olhar para o plano de maior ticket médio recorrente.

Cada coluna mostra:
- Preço "por mês" em destaque (R$ 34,90 / R$ 29,90 / R$ 24,90 / R$ 19,90).
- Texto de apoio menor com o valor total do ciclo (ex.: "R$ 89,70 cobrados a cada 3 meses") — evita confusão sobre cobrança, ver `06-billing.md` seção 3.
- Botão "Começar grátis por 15 dias" (não "Assinar agora" — o pagamento só ocorre depois do trial).

Acima das 4 colunas, uma linha de destaque: **"15 dias grátis, acesso completo, sem cartão de crédito."** — essa frase é o gancho de conversão mais importante da seção, porque remove a maior objeção de quem hesita em testar um SaaS pago.

### 2.6 CTA final
Repetição do CTA primário, com uma frase de reforço diferente da hero (ex.: "Leva menos de 2 minutos para organizar sua primeira vaga").

### 2.7 Rodapé
Minimalista: logo, e-mail de contato (`contato@codara.tech`), e nada de formulário, conforme solicitado. Pode incluir links leves (Termos de Uso, Política de Privacidade, se já existirem como documentos).

## 3. Estratégia de marketing aplicada a cada seção

- **Hero:** fórmula clássica de dor → mecanismo → prova visual imediata. Evitar jargão técnico ("Supabase", "RLS") — o visitante não liga para stack, liga para resultado.
- **Hierarquia de CTA:** um único CTA primário visualmente dominante por seção (nunca dois botões "fortes" competindo). Repetir o mesmo texto de botão em todo o site ("Criar conta grátis") para reforço de reconhecimento.
- **Prova real, não estoque de imagem:** todos os screenshots devem ser do produto real em produção — isso é mais persuasivo do que qualquer ilustração genérica de "pessoas sorrindo no notebook", e evita o descompasso entre a promessa visual e o produto real (um risco de credibilidade).
- **Sem prova social falsa:** como o produto é novo, não incluir depoimentos ou números fabricados ("+1000 usuários"). Se quiser, uma linha honesta tipo "Em construção ativa — feedback direto com o criador" pode até gerar confiança por autenticidade, mas isso é opcional.
- **Preço:** o hero pode reforçar "15 dias grátis, sem cartão" em vez de detalhar valores — a seção 2.5 (Planos e preços) é onde a decisão de compra de fato acontece, então o hero só precisa remover a objeção inicial, não vender o preço.

## 4. Recursos visuais necessários (antes de implementar)

Levantar/capturar antes de passar para o agente:
1. Screenshot do Kanban completo (produção), com dados de exemplo (não vazio).
2. Screenshot do detalhe de um card, mostrando skills + badge de match + contatos.
3. Screenshot ou GIF curto da extensão capturando uma vaga real do LinkedIn (borrar/mascarar dados sensíveis de terceiros, se a vaga real tiver nome de empresa que você prefira não expor publicamente).
4. Ícone/logo do TrackApply em alta resolução (já existe, usado na extensão — reaproveitar).

Sem esses assets, o agente vai ter que usar placeholders — melhor já ter em mãos.

## 5. Aspectos técnicos

- **Roteamento condicional por sessão:** a rota raiz (`/`) verifica a sessão do Supabase Auth antes de decidir o que renderizar:
  - **Sem sessão ativa** → renderiza a `LandingPage`.
  - **Sessão ativa** → redireciona imediatamente para `/board` (o Kanban), sem exibir a landing. Um usuário já cadastrado não deve precisar ver a página de marketing a cada visita.
  - Essa verificação deve acontecer o mais rápido possível no carregamento (idealmente antes de montar o conteúdo da landing), para evitar um "flash" da página de marketing antes do redirecionamento.
- **Roteamento:** hoje a raiz (`/`) redireciona direto para `/auth`. Isso muda: a raiz passa a aplicar a lógica acima; o botão "Criar conta grátis"/"Entrar" dentro da landing leva para `/auth` (comportamento que já existe, sem alterar).
- **SEO básico:** como é uma SPA Vite (não Next.js/SSR), o HTML inicial não é indexado com todo o conteúdo — aceitável para agora, já que o objetivo imediato é conversão de quem chega por link direto (extensão, redes sociais), não busca orgânica no Google. Ainda assim, ajustar `<title>` e `<meta name="description">` no `index.html` custa pouco e ajuda em compartilhamentos (ex.: preview ao colar o link no WhatsApp/LinkedIn) — incluir também Open Graph básico (`og:title`, `og:description`, `og:image`).
- **Performance:** usar `loading="lazy"` nas imagens abaixo da hero, para não pesar o carregamento inicial.
- **Sem novo pacote necessário:** a landing usa os mesmos componentes/estilo (Tailwind) já configurados no projeto — não é preciso instalar nada novo.

## 6. Fora de escopo (por agora)

- Seção de pricing/planos (depende da Fase 3 de billing).
- Depoimentos/prova social (sem base de usuários ainda para ser honesto).
- Blog ou páginas adicionais (all-in-one é suficiente neste estágio).
- Internacionalização (site em outro idioma) — não mencionado como necessidade.
