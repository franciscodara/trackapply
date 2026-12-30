# TrackApply

Organize sua busca por emprego em um Kanban inteligente: capture vagas com 1 clique no **LinkedIn** e no **Indeed Brasil** usando a extensão do Chrome/Edge, acompanhe cada etapa do processo seletivo e descubra seu match de skills antes de se candidatar.

**100% gratuito**, sem restrições de uso. Doações opcionais mantêm o projeto no ar e rendem selos de doador no perfil.

- **Aplicação web:** [trackapply.tech](https://trackapply.tech)
- **Extensão Chrome/Edge:** [Chrome Web Store](https://chromewebstore.google.com/detail/trackapply-%E2%80%94-captura-de-v/obdgkgbinffcgmodcglfcehhjnjdilaf)

![TrackApply Kanban](public/landing/hero.png)

## Funcionalidades
- **Captura em 1 clique:** extensão para Chrome/Edge integrada ao **LinkedIn** e ao **Indeed Brasil**.
- **Cadastro manual:** adicione vagas de qualquer outra plataforma diretamente no board.
- **Kanban personalizável:** gerencie colunas, notas de entrevista, contatos de recrutadores e histórico de movimentações.
- **Match de skills:** importe seu currículo (PDF/DOCX) ou sincronize skills do LinkedIn para calcular compatibilidade com cada vaga.
- **Analytics:** acompanhe funil de conversão, atividade semanal, distribuição de match e vagas paradas.
- **Gratuito com selos de apoio:** doações anuais opcionais via Stripe concedem selos de doador (Bronze, Prata, Ouro, Diamante e Membro Jedi) válidos por 13 meses.

## Stack
- **Frontend:** React 19, Vite, Tailwind CSS 4, TanStack Query, Zustand, Recharts e dnd-kit.
- **Backend:** Supabase (PostgreSQL, Auth, Row Level Security e Edge Functions).
- **Pagamentos (doações):** Stripe Checkout (`mode=payment`).
- **Extensão:** Manifest V3 (TypeScript + Vite + CRXJS) em `trackapply-extension/`.

## Desenvolvimento local

### Pré-requisitos
- Node.js 20+
- Um projeto Supabase (cloud ou local via [Supabase CLI](https://supabase.com/docs/guides/cli))

### Frontend
```bash
npm install
cp .env.example .env.local   # preencha VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY
npm run dev
```

### Extensão Chrome/Edge
```bash
cd trackapply-extension
npm install
cp .env.example .env.local   # preencha as variáveis e VITE_WEB_APP_URL
npm run build
```
Depois, abra `chrome://extensions`, ative o **Modo do desenvolvedor**, clique em **Carregar sem compactação** e selecione a pasta `trackapply-extension/dist`.

### Banco de dados e Edge Functions
```bash
supabase db push
```
> Os segredos de backend (`STRIPE_SECRET_KEY` e `STRIPE_WEBHOOK_SECRET`) são opcionais localmente e ficam nos **Supabase Secrets** das Edge Functions — nunca nos arquivos `.env` do frontend.

## Licença
Código-fonte disponível sob a licença [PolyForm Noncommercial 1.0.0](LICENSE): você pode estudar, usar e modificar para fins **não comerciais**. Uso comercial exige autorização por escrito do licenciante.

## Contribuições
Contribuições são bem-vindas! Leia [CONTRIBUTING.md](CONTRIBUTING.md) antes de abrir um pull request (inclui o CLA obrigatório).

## Marcas
O nome **TrackApply**, seu logotipo e seus domínios são marcas e ativos do autor e **não** estão licenciados sob a PolyForm.

## Segurança
Encontrou uma vulnerabilidade? **Não abra uma issue pública.** Reporte em privado para [contato@codara.tech](mailto:contato@codara.tech).
