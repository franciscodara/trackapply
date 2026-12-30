# Visão do Produto — Job Application Tracker

## 1. Problema

Quem está aplicando ativamente para vagas no LinkedIn recebe dezenas de recomendações por semana, distribuídas entre "vagas para você", buscas salvas e alertas. Não existe hoje uma forma nativa de:

- Acompanhar o status real de cada candidatura ao longo do tempo (aplicada → triagem → entrevistas → resultado);
- Visualizar o funil inteiro de forma consolidada;
- Medir o próprio processo (quantas vagas geram resposta, quanto tempo leva cada etapa, taxa de conversão por tipo de vaga).

O LinkedIn mostra a vaga, mas não ajuda a **gerenciar o processo de candidatura**. É esse vácuo que o produto resolve.

## 2. Público

- **Fase 1 (MVP):** o próprio criador do produto, validando o fluxo no dia a dia real de busca de emprego.
- **Fase 2 (SaaS):** profissionais em transição de carreira ou busca ativa de emprego, que já usam LinkedIn intensamente e sentem a mesma dor de desorganização.

## 3. Proposta de valor

Um quadro Kanban dedicado ao processo de candidatura, com captura de vagas do LinkedIn feita de forma assistida (via extensão de navegador), preservando o algoritmo de recomendação do LinkedIn (que já é bom) e adicionando a camada de gestão de processo que falta.

## 4. Decisão de arquitetura fundamental (e por quê)

Foi avaliada e descartada a automação total via scraping ou via APIs restritas do LinkedIn:

- A API oficial de busca de vagas do LinkedIn é restrita a parceiros aprovados e não cobre "vagas recomendadas para o usuário".
- Scraping automatizado (login simulado via Selenium/Playwright) viola os Termos de Uso do LinkedIn e coloca em risco a suspensão da conta pessoal do usuário — inaceitável para um produto que outras pessoas vão confiar seu acesso ao LinkedIn.
- APIs de terceiros pagas (Bright Data, RapidAPI etc.) entregam vagas públicas gerais, não as vagas já filtradas pelo algoritmo do LinkedIn para o usuário específico — não resolvem o problema real.

**Decisão:** captura assistida via extensão de navegador. O usuário navega normalmente no LinkedIn (exatamente como já faz hoje) e usa um botão injetado pela extensão para adicionar a vaga que está vendo ao Kanban, com um clique. Isso elimina o risco de ToS/ban e entrega exatamente as vagas relevantes para aquele usuário.

## 5. Colunas do Kanban (v1, sujeitas a customização por usuário)

1. Vagas (capturadas, ainda não avaliadas)
2. Selecionadas (usuário decidiu que vai aplicar)
3. Aplicadas
4. Entrevista com RH
5. Entrevista técnica
6. Entrevista com cliente
7. Aprovado
8. Recusada (coluna "terminal", pode ser atingida a partir de qualquer etapa)

Nota de arquitetura: as colunas serão modeladas como dados (tabela `stages`), não como enum fixo no código, para permitir customização por usuário sem deploy — importante já pensando em SaaS multiusuário, onde cada empresa/pessoa pode ter um funil levemente diferente.

## 6. Contatos, skills exigidas e match candidato-vaga

Além do funil, o produto cobre três informações adicionais por candidatura:

- **Contatos do processo:** nome, cargo, e-mail e telefone de recrutadores/gestores envolvidos naquela candidatura específica — fica registrado na candidatura, não na vaga (a mesma vaga pode ter contatos diferentes se dois usuários distintos capturaram e falaram com pessoas diferentes).
- **Skills exigidas pela vaga:** marcadas manualmente pelo usuário a partir da descrição capturada. Na v1, não há extração automática via NLP/IA — é o usuário quem tageia, a partir de um catálogo compartilhado de skills que cresce organicamente conforme o uso.
- **Nível de match candidato-vaga:** calculado como a proporção de skills exigidas pela vaga que também constam no perfil do usuário (`skills da vaga ∩ skills do candidato ÷ total de skills da vaga`). Não usa IA nesta versão — é uma métrica simples e transparente, calculada sob demanda, nunca armazenada de forma que possa ficar desatualizada.

Essas três funcionalidades entram juntas, na mesma fase (ver `05-roadmap.md`), porque compartilham a mesma dependência: o catálogo de skills.

## 7. Modelo de negócio (visão futura, não implementar agora)

- MVP gratuito, uso pessoal do criador.
- Fase SaaS: modelo freemium (limite de candidaturas ativas no plano grátis) com upgrade pago para uso ilimitado + métricas avançadas de funil.

## 8. Métricas de sucesso do produto

- Tempo médio entre "Aplicada" e primeira resposta (RH ou recusa).
- Taxa de conversão por etapa do funil.
- Número de candidaturas ativas geridas simultaneamente sem perda de controle (o problema original do usuário).
