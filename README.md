# Chat Offline

Chat com múltiplas conversas em uma janela única. Cada conversa tem seu próprio histórico, e a mesma mensagem pode ser assinada como **Usuário** ou **Robô** por um toggle no card de input. Mensagens de usuário aparecem à direita; mensagens de robô, à esquerda.

Não há backend. As conversas são persistidas localmente no navegador via Zustand `persist`; ao recarregar, a lista volta, mas nenhuma conversa fica ativa.

## Stack

- Vite
- React 19
- TypeScript (strict)
- Tailwind CSS v4
- Zustand
- Oxlint

## Funcionalidades

### Conversas

- Sidebar fixa à esquerda no desktop e drawer retrátil no mobile (botão hambúrguer no canto superior esquerdo).
- Criar conversa (criada já ativa), selecionar, renomear inline e excluir, sem modal de confirmação.
- Identificação pelo ID curto de 8 caracteres; ao renomear, o nome pode ter até 40 caracteres e volta ao ID curto se ficar vazio.
- Lista em ordem de criação (mais antiga no topo).
- Excluir a conversa ativa leva ao estado sem conversa ativa, mesmo que outras permaneçam na lista.

### Chat

- Histórico isolado por conversa, com timestamp e alinhamento por remetente.
- Auto-scroll para a última mensagem ao enviar e ao trocar de conversa.
- Sem conversa ativa: mensagem "Crie ou selecione uma conversa" e input desabilitado (opacidade 50%).
- Conversa ativa sem mensagens: "Nenhuma mensagem ainda".

### Input

- Toggle global **Usuário / Robô**: no modo usuário o card tem fundo cinza claro; no modo robô, fundo branco com borda roxa.
- Textarea de altura automática até `8rem`; `Enter` envia e `Shift + Enter` quebra linha.
- Botão **Enviar** desabilitado enquanto não houver texto.
- Card fixo na base, centralizado, respeitando a largura do sidebar no desktop.

### Persistência

- A store do Zustand salva as conversas no `localStorage` com a chave `chat-offline`.
- O `partialize` persiste **apenas** `conversations`: a conversa ativa e a seleção do toggle não são salvas.
- Por isso, ao recarregar, as conversas reaparecem, mas a tela abre sem conversa ativa e com o remetente padrão **Usuário**.
- Para limpar manualmente: DevTools → Application → Local Storage → remover a chave `chat-offline`, ou executar `localStorage.removeItem("chat-offline")` no console.

## Requisitos

- Node.js (versão LTS recomendada) e npm.

## Como executar

```bash
npm install
npm run dev
```

Acesse o endereço exibido no terminal (por padrão, `http://localhost:5173`).

## Scripts

| Comando | Descrição |
|---------|-----------|
| `npm run dev` | Inicia o servidor de desenvolvimento com hot reload. |
| `npm run build` | Roda `tsc -b` e gera o build de produção em `dist/`. |
| `npm run lint` | Roda o Oxlint no projeto. |
| `npm run preview` | Serve localmente o build gerado em `dist/`. |

## Estrutura

```
src/
  main.tsx                 ponto de entrada
  index.css                import do Tailwind + tema (cor brown-50)
  App.tsx                  composição do layout: sidebar + chat + input
  types/
    message.ts             tipos Sender e Message
    conversation.ts        tipo Conversation
  stores/
    chatStore.ts           store Zustand: conversas, conversa ativa, remetente e ações
  components/
    Sidebar.tsx            sidebar desktop / drawer mobile + botão de nova conversa
    ConversationItem.tsx   item da conversa: seleção, renomear inline e excluir
    MessageList.tsx        histórico com auto-scroll e folga para o input fixo
    MessageBubble.tsx      bolha individual com texto e timestamp
    EmptyState.tsx         estado vazio (mensagem recebida via prop)
    InputCard.tsx          card fixo: textarea, toggle e botão de enviar
    SenderToggle.tsx       segmented button Usuário / Robô
    SendButton.tsx         botão de envio
.docs/
  prd.md                   PRD original do chat de conversa única
  brain-dump.md            visão original do produto
  features/muilt-chat/     PRD e brain dump da evolução para multi-chat
```

`src/App.css` é um arquivo legado do template inicial e não é importado.

## Documentação

- [PRD base](.docs/prd.md) — escopo e decisões do chat original.
- [PRD multi-chat](.docs/features/muilt-chat/prd.md) — sidebar, conversas, persistência e fases de implementação.
- [Brain dump](.docs/brain-dump.md) — visão original do produto.
- [Brain dump multi-chat](.docs/features/muilt-chat/brain-dump.md) — notas da evolução para múltiplas conversas.
