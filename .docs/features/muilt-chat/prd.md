# PRD — Single-chat para multi-chat

> Baseado em `.docs/features/muilt-chat/brain-dump.md`. Decisões de produto validadas antes da escrita (ver seção "Decisões tomadas").

---

## 1. Visão geral

**Feature:** transformar o chat de conversa única em um chat com **múltiplas conversas**, gerenciadas por um sidebar.

**Objetivo:** o usuário pode criar, selecionar, renomear e excluir conversas. Cada conversa tem seu próprio histórico de mensagens (`Message[]`). O estado global passa a ser gerenciado por **Zustand**, com store em `src/stores/`. Não há backend nem persistência: ao recarregar, tudo some e o site abre sem nenhuma conversa (empty state).

**Stack (já configurada):** Vite + React 19 + TypeScript (strict) + Tailwind CSS v4 + Oxlint. **Novo:** Zustand.

---

## 2. Decisões tomadas (escopo fechado)

| Item | Decisão |
|------|---------|
| Gerenciamento de estado | Zustand, store única em `src/stores/chatStore.ts` |
| Conteúdo da store | `conversations` (histórico por conversa) + `activeConversationId` + `sender` (toggle global) |
| Identificação no sidebar | **ID curto de 8 caracteres** derivado do UUID (ex.: `a3f9c21b`) |
| Nome da conversa | Editável (renomear). Nome padrão = ID curto; se o nome for apagado, volta ao ID curto |
| Ações disponíveis | Criar, selecionar, renomear **e excluir** conversas |
| Criar conversa | Cria **e ativa automaticamente** |
| Excluir conversa | Ícone de lixeira em cada item, **sem confirmação** |
| Excluir conversa ativa | `activeConversationId` volta a `null` → empty state global, **mesmo que ainda existam outras conversas na lista** |
| Ordem do sidebar | **Mais antiga no topo** (ordem de criação). Enviar mensagem ou renomear **não** reordena |
| Persistência | **Nenhuma** (apenas memória). Reload → lista vazia, nenhuma conversa ativa |
| Estado vazio (sem conversa ativa) | Mensagem única na área principal, acima do input: "Crie ou selecione uma conversa" |
| Estado vazio (conversa ativa sem mensagens) | Mantém "Nenhuma mensagem ainda" |
| Input sem conversa ativa | Renderizado, porém **desabilitado**: opacidade 50%, textarea/toggle/botão não interagem |
| Toggle Usuário/Robô | **Global**: a última seleção vale para qualquer conversa ativa |
| Sidebar desktop | Fixa à esquerda; chat continua centralizado com `max-w-2xl` no espaço restante |
| Sidebar mobile | Retrátil (drawer), aberta por botão hambúrguer no canto superior esquerdo |

---

## 3. Requisitos funcionais

### RF01 — Store de conversas (Zustand)
- Deve existir uma store única com:
  - `conversations: Conversation[]` — cada item com `id`, `name`, `messages`, `createdAt`.
  - `activeConversationId: string | null` — `null` ao abrir o site.
- A store expõe ações:
  - `createConversation()` — gera UUID, nome padrão (ID curto), `messages: []`, adiciona ao **final** da lista (ordem de criação) e define como ativa.
  - `selectConversation(id)` — define a conversa ativa (se existir).
  - `renameConversation(id, name)` — aplica `trim`; se o resultado for vazio, restaura o ID curto.
  - `deleteConversation(id)` — remove da lista; se era a ativa, zera `activeConversationId`.
  - `addMessage(text, sender)` — valida que há conversa ativa; gera `id`/`createdAt` e adiciona ao histórico **da conversa ativa**.

### RF02 — Sidebar
- Lista todas as conversas, da **mais antiga para a mais recente** (ordem de criação).
- Cada item exibe o **nome** (padrão: ID curto de 8 caracteres) e indica visualmente a conversa ativa.
- Clique no item seleciona a conversa.
- Botão **Nova conversa** no topo do sidebar cria e ativa uma conversa.
- Cada item possui ações de **renomear** (edição inline) e **excluir** (ícone de lixeira no próprio item).
- Renomear: ativa um campo de texto no item; `Enter` ou blur confirma, `Esc` cancela. Limite de 40 caracteres.
- Excluir: remove imediatamente pelo ícone de lixeira, **sem modal de confirmação** no MVP.
- Lista vazia exibe um texto curto ("Nenhuma conversa").
- Sem conversa ativa, nenhum item aparece destacado.

### RF03 — Área principal do chat
- Renderiza o histórico **apenas da conversa ativa**, reutilizando `MessageList` e `MessageBubble`.
- Sem conversa ativa: exibe "Crie ou selecione uma conversa" **acima** do input desabilitado.
- Com conversa ativa e histórico vazio: exibe "Nenhuma mensagem ainda".
- Com conversa ativa e mensagens: histórico normal (alinhamento por remetente, timestamp, auto-scroll).
- O input continua fixo na parte inferior e centralizado.

### RF04 — Input desabilitado
- Sem conversa ativa, o card de input fica com `opacity-50` e:
  - textarea `disabled` (não recebe foco/teclado),
  - toggle com botões `disabled`,
  - botão Enviar `disabled`.
- Ao ativar/criar uma conversa, o input volta ao normal sem perder o texto eventualmente digitado? **Não se aplica:** como fica `disabled`, não há digitação; ao habilitar, o campo está vazio.

### RF05 — Toggle global
- A seleção Usuário/Robô vive na store (`sender`), então é global entre conversas.
- Trocar de conversa **não** reseta a seleção do toggle.
- A atribuição do toggle é aplicada somente no momento do envio (`addMessage`).

### RF06 — Estado vazio e navegação
- Ao abrir o site: `conversations = []`, `activeConversationId = null`, mensagem "Crie ou selecione uma conversa" e input desabilitado.
- Excluir a conversa ativa leva ao mesmo estado global, **mesmo que outras conversas permaneçam na lista** (nenhuma é ativada automaticamente).
- Trocar de conversa atualiza histórico e título do item ativo, sem perder mensagens.

### RF07 — Sidebar responsivo
- **Desktop (`≥ md`):** sidebar fixa à esquerda, sempre visível; conteúdo principal deslocado pela largura do sidebar e centralizado em `max-w-2xl`.
- **Mobile (`< md`):** sidebar oculta por padrão; botão hambúrguer no canto superior esquerdo abre o drawer sobre um backdrop escuro.
- Fechar o drawer: clique no backdrop, no botão de fechar (`X`) ou ao selecionar uma conversa.

---

## 4. Especificação visual

| Elemento | Especificação |
|----------|---------------|
| Layout | Fundo marrom claro (`bg-brown-50`) mantido; shell em duas colunas no desktop |
| Sidebar desktop | Fixa à esquerda, largura `18rem` (`w-72`), altura total, fundo branco, borda à direita |
| Sidebar mobile | Drawer com a mesma largura, animação de `translate-x`, `z-index` acima do conteúdo, backdrop semi-transparente |
| Botão hambúrguer | Canto superior esquerdo, visível apenas no mobile, com `aria-expanded`/`aria-controls` |
| Botão "Nova conversa" | Largura total no topo do sidebar, destaque primário |
| Item da conversa | Nome truncado com `truncate`; estado ativo com fundo destacado; ações (renomear e lixeira) visíveis no hover/focus e sempre acessíveis por teclado |
| Área do chat | `max-w-2xl`, centralizada no espaço restante; `padding-bottom` para não ficar sob o input fixo |
| Input desabilitado | `opacity-50`, `cursor-not-allowed`, controles `disabled` |
| Empty state | Texto centralizado em cinza (`text-gray-500`), acima do input |
| Confirmação de exclusão | **Não haverá modal** no MVP |
| Nome editável | Input inline no item do sidebar; `Enter`/blur salva, `Esc` cancela |

---

## 5. Requisitos técnicos / não-funcionais

- **Zustand** instalado via `npm install zustand`.
- Store em `src/stores/chatStore.ts`.
- Types em `src/types/` (usando `type`, não `interface`).
- `src/types/message.ts` mantém `Sender` e `Message`; novo `src/types/conversation.ts` com `Conversation` (e tipos auxiliares da store, se necessário).
- Componentes em `src/components/`.
- Nenhuma biblioteca extra de UI; sidebar e drawer feitos com Tailwind + React.
- Acessibilidade básica:
  - sidebar como `<nav aria-label="Conversas">`;
  - item ativo com `aria-current="true"`;
  - botões com `aria-label` (criar, renomear, excluir, abrir/fechar sidebar);
  - foco visível em todos os controles;
  - hambúrguer com `aria-expanded`.
- Sem persistência: não usar `localStorage`/`sessionStorage`.
- `npm run build` e `npm run lint` devem passar sem erros.

---

## 6. Estrutura de pastas proposta

```
src/
  main.tsx
  index.css
  App.tsx                      (composição do layout: sidebar + chat + input)
  types/
    message.ts                 (Sender, Message — existente)
    conversation.ts            (Conversation)
  stores/
    chatStore.ts               (Zustand: conversations + activeConversationId + sender + ações)
  components/
    Sidebar.tsx                (desktop fixa / drawer mobile, botão nova conversa, lista)
    ConversationItem.tsx       (nome, seleção, renomear inline, excluir)
    MessageList.tsx            (histórico com auto-scroll e folga inferior para o input)
    MessageBubble.tsx          (existente)
    EmptyState.tsx             (passa a receber a mensagem via prop)
    InputCard.tsx              (ganha prop `disabled`; toggle usa a store)
    SenderToggle.tsx           (ganha suporte a `disabled`)
    SendButton.tsx             (existente)
```

> `App.css` continua sendo legado e não importado.

---

## 7. Modelos de dados

`src/types/conversation.ts`

```ts
import type { Message } from "./message";

export type Conversation = {
  id: string;        // UUID completo — chave técnica
  name: string;      // padrão: id.slice(0, 8); editável
  messages: Message[];
  createdAt: string; // ISO — define a ordem (mais antiga no topo)
};
```

`src/stores/chatStore.ts` (contrato)

```ts
import { create } from "zustand";
import type { Conversation } from "../types/conversation";
import type { Sender } from "../types/message";

type ChatStore = {
  conversations: Conversation[];
  activeConversationId: string | null;
  sender: Sender;

  createConversation: () => void;
  selectConversation: (id: string) => void;
  renameConversation: (id: string, name: string) => void;
  deleteConversation: (id: string) => void;
  addMessage: (text: string, sender: Sender) => void;
  setSender: (sender: Sender) => void;
  toggleSender: () => void;
};

export const useChatStore = create<ChatStore>((set, get) => ({
  conversations: [],
  activeConversationId: null,
  sender: "user",
  // implementação das ações...
}));
```

Regras de implementação:

- `createConversation`: `crypto.randomUUID()`, `name = id.slice(0, 8)`, `createdAt = new Date().toISOString()`, `messages: []`; adiciona ao final (`[...atuais, nova]`) e ativa.
- `addMessage`: se `activeConversationId` for `null` ou não existir, **no-op**; caso contrário, append imutável em `messages` da conversa correspondente.
- `deleteConversation`: remove por `id`; se `id === activeConversationId`, define `null`.
- `renameConversation`: `trim()`; vazio → `id.slice(0, 8)`; limite de 40 caracteres.

---

## 8. Tarefas de implementação — ordem progressiva

### Fase 1 — Fundação (Zustand + tipos)
- [x] **T1.1** Instalar `zustand` (`npm install zustand`).
- [x] **T1.2** Criar `src/types/conversation.ts` com `Conversation`.
- [x] **T1.3** Criar `src/stores/chatStore.ts` com estado e as cinco ações (RF01).
- [x] **T1.4** Migrar `App.tsx` para consumir a store (remover `useState<Message[]>` e `addMessage` local), ainda sem sidebar.

### Fase 2 — Sidebar (desktop)
- [x] **T2.1** Criar `Sidebar` com título, botão "Nova conversa" e lista ordenada (mais antiga no topo).
- [x] **T2.2** Criar `ConversationItem` exibindo nome/ID curto, destaque de ativo e clique para selecionar.
- [x] **T2.3** Integrar layout desktop: sidebar fixa (`w-72`) + área principal deslocada e centralizada em `max-w-2xl`.
- [x] **T2.4** Estado vazio da lista no sidebar ("Nenhuma conversa").

### Fase 3 — Ações de conversa
- [x] **T3.1** Renomear inline no item (`Enter`/blur salva, `Esc` cancela, fallback para ID curto, limite 40).
- [x] **T3.2** Excluir via ícone de lixeira no item, sem confirmação; se for a ativa, definir `activeConversationId = null` mesmo com outras conversas na lista.
- [x] **T3.3** Garantir isolamento de históricos: `MessageList` recebe apenas `messages` da conversa ativa.
- [x] **T3.4** Auto-scroll continua disparando na troca de conversa e em novos envios.

### Fase 4 — Input desabilitado e empty states
- [x] **T4.1** Adicionar prop `disabled` ao `InputCard` e `SenderToggle`; aplicar `opacity-50` e desabilitar controles.
- [x] **T4.2** Parametrizar `EmptyState` com a mensagem.
- [x] **T4.3** Sem conversa ativa: "Crie ou selecione uma conversa" acima do input desabilitado.
- [x] **T4.4** Conversa ativa vazia: "Nenhuma mensagem ainda"; com mensagens: histórico normal.
- [x] **T4.5** Conectar `addMessage(text, sender)` da store ao `InputCard`.

### Fase 5 — Mobile (drawer)
- [x] **T5.1** Criar botão hambúrguer no canto superior esquerdo (apenas `< md`) com `aria-expanded`/`aria-controls`.
- [x] **T5.2** Transformar o sidebar em drawer com backdrop, animação e `z-index` acima do conteúdo (inclusive acima do input fixo).
- [x] **T5.3** Fechar ao clicar no backdrop, no `X` ou ao selecionar uma conversa.

### Fase 6 — Refinamento e quality gates
- [x] **T6.1** Revisar `z-index` do drawer × input fixo × backdrop.
- [x] **T6.2** Ajustar `padding` da área principal para o input fixo não cobrir a última mensagem.
- [x] **T6.3** Revisar acessibilidade: `aria-current`, `aria-label`s, foco visível, navegação por teclado no sidebar.
- [x] **T6.4** Rodar `npm run lint` e `npm run build` sem erros.
- [x] **T6.5** Revisão visual final contra o brain-dump.

---

## 9. Critérios de aceitação (Definition of Done)

- [x] Ao abrir o site, não há conversas, nenhuma está ativa, aparece "Crie ou selecione uma conversa" e o input está desabilitado (50% de opacidade).
- [x] "Nova conversa" cria uma conversa, exibe seu ID curto (8 caracteres) no sidebar e a ativa automaticamente.
- [x] A conversa ativa fica destacada; clicar em outra conversa troca o histórico exibido.
- [x] Cada conversa mantém seu próprio histórico, sem misturar mensagens.
- [x] Enviar mensagem adiciona ao histórico **da conversa ativa**, com autor e timestamp corretos.
- [x] O toggle Usuário/Robô mantém a seleção ao trocar de conversa.
- [x] Renomear uma conversa atualiza o nome no sidebar; nome vazio volta ao ID curto; `Esc` cancela.
- [x] Excluir uma conversa pelo ícone de lixeira a remove da lista, sem confirmação; excluir a ativa leva ao empty state global com input desabilitado, mesmo que restem outras conversas (nenhuma é ativada automaticamente).
- [x] Conversas aparecem da mais antiga (primeira criada) para a mais recente.
- [x] O histórico rola automaticamente para a última mensagem ao enviar e ao trocar de conversa.
- [x] No desktop, sidebar fixa à esquerda e chat centralizado em `max-w-2xl`.
- [x] No mobile, sidebar abre/fecha pelo hambúrguer e fecha ao selecionar uma conversa.
- [x] Não há persistência: recarregar a página zera conversas e estado ativo.
- [x] `npm run build` e `npm run lint` concluem sem erros.

---

## 10. Fora do escopo (MVP)

- Persistência (localStorage / IndexedDB / backend).
- Modal de confirmação para excluir conversa.
- Busca, filtro ou agrupamento de conversas no sidebar.
- Badges de não lidas, contadores ou prévia da última mensagem no item.
- Reordenação manual (drag and drop).
- Edição/exclusão de mensagens individuais.
- Upload de arquivos, indicador "digitando...", notificações.
- Sincronização entre abas ou dispositivos.
- Focus trap completo no drawer mobile (apenas fechamento e foco visível no MVP).

---

## 11. Riscos e pontos de atenção

1. **Centralização com sidebar fixa:** centralizar na viewport pode deslocar visualmente o chat. Centralizar no espaço restante (área com offset do sidebar) evita esse efeito.
2. **Conflito de camadas no mobile:** drawer, backdrop e input fixo disputam `z-index`. Definir uma escala única (ex.: conteúdo `0`, input `10`, backdrop `40`, drawer `50`).
3. **Input fixo cobrindo conteúdo:** manter `padding-bottom` generoso na área principal, já previsto no layout atual.
4. **Renomear inline × seleção:** clicar no input de renomear não deve selecionar a conversa nem disparar ações duplicadas; tratar `stopPropagation` e estados de edição locais.
5. **Nome vazio ou muito longo:** aplicar `trim`, limite de 40 caracteres e fallback para o ID curto.
6. **Colisão de IDs curtos:** o ID curto é só visual; a chave e todas as operações usam o UUID completo.
7. **Toggle global:** a seleção Usuário/Robô fica centralizada na store (`sender`), garantindo o mesmo valor ao trocar de conversa.
8. **Regressão do fluxo atual:** `MessageList`, `MessageBubble` e auto-scroll devem continuar funcionando igual, agora alimentados pela store em vez do estado local do `App`.
