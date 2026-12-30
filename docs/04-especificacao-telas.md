# Especificação de Telas — App Web

## 1. Autenticação
- **Login / Cadastro:** e-mail + senha (Supabase Auth). Opcional futuro: login social (Google), útil já que o público é profissional já habituado a SSO.
- **Callback de autenticação da extensão** (`/extension-auth`): tela intermediária que, após login, comunica o token de volta à extensão instalada.

## 2. Kanban (tela principal)
- Colunas renderizadas dinamicamente a partir da tabela `stages` do usuário (não hardcoded).
- Cada card exibe: título da vaga, empresa, localização, tempo desde a captura/aplicação, e o badge de match (quando a vaga já tiver skills tageadas).
- Drag-and-drop entre colunas (via `dnd-kit`), disparando:
  - Update de `stage_id` na `application`;
  - Registro automático em `stage_history`.
- Ao mover para a coluna correspondente a "Aplicada", preenchimento automático de `applied_at` (com opção de ajuste manual pelo usuário, caso a candidatura tenha sido feita em outro momento).
- Estados vazios por coluna com mensagem orientativa (ex.: coluna "Vagas" vazia → "Use a extensão para capturar vagas do LinkedIn").

## 3. Detalhe do card (modal ou painel lateral)
- Descrição completa da vaga (capturada pela extensão).
- Campo de notas livres do usuário.
- Histórico de movimentação (timeline com base em `stage_history`) — visualização simples de por quantas etapas a candidatura já passou e quando.
- Link direto para a vaga original no LinkedIn.
- Ação de exclusão/arquivamento do card.
- **Skills exigidas:** lista de tags (chips) com as skills da vaga, com opção de adicionar/remover a partir do catálogo compartilhado (autocomplete que sugere skills já existentes, com opção de criar uma nova).
- **Nível de match:** badge percentual (ex.: "68% de match"), calculado a partir da comparação entre as skills da vaga e as skills do perfil do usuário. Exibe "Sem skills marcadas" quando a vaga ainda não tem skills tageadas, em vez de mostrar 0%.
- **Contatos:** lista de pessoas envolvidas no processo (nome, cargo, e-mail, telefone), com ação de adicionar/editar/remover contato diretamente no card.

## 3.1 Perfil do usuário (nova tela)
- Cadastro de skills do próprio usuário (mesmo componente de tags/autocomplete usado nas skills da vaga, para manter o catálogo consistente).
- Essas skills alimentam o cálculo de match em todas as candidaturas do usuário.

## 4. Filtros e busca
- Filtro por empresa, localização, palavra-chave no título/descrição.
- Filtro por intervalo de datas de captura ou de aplicação.
- Espelha o tipo de filtro que o próprio LinkedIn oferece, para o usuário conseguir fazer o mesmo recorte mental dentro do Kanban.

## 5. Métricas (fase 2, pós-MVP)
- Funil visual: quantidade de candidaturas em cada etapa.
- Tempo médio entre "Aplicada" e primeira resposta.
- Taxa de conversão por etapa.

## 6. Configurações
- Gerenciamento das colunas do Kanban (renomear, reordenar, adicionar, remover) — interface simples de edição da tabela `stages`.
- Gerenciamento de conta (plano atual, dados de perfil).
- Status de conexão da extensão instalada.
