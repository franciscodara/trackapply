# Prompt de Handoff — Atualizar Documentação sobre `activeTab`

A extensão TrackApply foi rejeitada uma vez pela Chrome Web Store por declarar a
permissão `activeTab` sem utilizá-la. Isso já deve ter sido corrigido no código
(manifest e build), mas preciso garantir que a documentação do projeto reflita essa
decisão, para que a permissão não seja reintroduzida por engano em uma iteração
futura.

**Importante: essa atualização de documentação pode já ter sido feita em uma sessão
anterior. Verifique o estado atual antes de editar — só altere o que ainda estiver
pendente.**

## O que preciso que você faça

### 1. Diagnóstico

Abra `docs/03-especificacao-extensao.md` e verifique a seção "2. Plataforma e
permissões":

- A lista de "Permissões mínimas necessárias" ainda inclui `activeTab`?
- Existe alguma nota explicando por que `activeTab` não é necessária (por conta do
  content script ser injetado estaticamente via `content_scripts`/`matches`, e não
  via `chrome.scripting.executeScript` sob clique)?
- Existe algum registro de que essa rejeição já ocorreu, para servir de contexto
  histórico?

Me reporte o que encontrou antes de editar.

### 2. Só edite o que ainda estiver pendente

- Se `activeTab` ainda aparecer na lista de permissões necessárias: remova-a.
- Se não houver uma nota explicando a decisão: adicione uma, explicando que
  `activeTab` não deve ser declarada porque o content script é injetado
  estaticamente (não sob gesto do usuário), e que a Chrome Web Store já rejeitou o
  pacote por esse motivo uma vez.
- Verifique também `.agents/rules/project-rules.md` (se esse arquivo existir no
  repositório): confirme se já existe uma regra proibindo a declaração de
  `activeTab` no manifest. Se não existir, adicione uma linha nesse sentido na
  seção "Regras inegociáveis de segurança".

### 3. Não altere nada além disso

- Não reescreva outras seções do documento.
- Não toque no manifest ou no código da extensão nesta tarefa — o objetivo aqui é
  exclusivamente de documentação/regra, para prevenir regressão futura.

## Restrição
Se ao final do diagnóstico (passo 1) você concluir que tudo já está documentado
corretamente, apenas confirme isso e não faça nenhuma edição.
