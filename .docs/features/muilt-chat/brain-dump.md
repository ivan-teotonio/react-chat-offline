## Feature? Single-chat to multi-chat

Preciso transformar um chat de conversa única para multiplas conversas.

### Aspectos técnicos

Vamos usar a biblioteca zustand para gerenciamento de estado

- Store na biblioteca Zustand armazenando 2 informações:
  - Histórico de cada conversa indiividualmente (com todas as informações do type Message).
  - Qual chat está ativo (com um ID).

A store do zustand deve ficar no src/stores.

### Fluxo de informações

Ao abrir o site, não estará em nemhuma conversa (empty state).

### Fluxo de informações

No sidebar teremos a lista das conversas e um botão para criar uma nova conversa.
A identificação do chat no sidebar é exibindo o própio ID dele.

O input fica desabilitado quando não há conversas ativas (opacidade 50% e botões não funcionam)

### Aspectos visuais

O sidebar ficará do lado esquerdo, sendo retrátil no celular. (botão hamburguer no canto superior esquerdo)
