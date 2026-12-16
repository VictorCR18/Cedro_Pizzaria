# Histórico "Meus pedidos" no navegador

## Intent

Hoje o site guarda apenas o último pedido feito. Quem pede mais de uma vez perde o atalho para os pedidos anteriores, que só continuam acessíveis pelo link na conversa do WhatsApp. A mudança cria uma página "Meus pedidos" com o histórico recente salvo no próprio navegador, para o cliente reabrir qualquer pedido e acompanhar o status.

## Goals and non-goals

- Página pública `/meus-pedidos` listando os pedidos recentes feitos naquele navegador.
- Cada item mostra código, data, total e status atual, com link para `/pedido/:id`.
- Os pedidos em andamento continuam atualizando sozinhos a cada 10 segundos.
- O checkout passa a adicionar cada pedido ao histórico, sem duplicar.
- O cabeçalho mostra "Meus pedidos" quando existe histórico, no desktop e no mobile.
- Permitir remover um pedido da lista e limpar o histórico.
- Não criar login, conta de cliente ou histórico entre dispositivos.
- Não criar endpoint público que liste pedidos por telefone.
- Não mudar o endpoint de tracking existente nem as regras de status.

## Approaches

- **Histórico local no navegador (escolhida):** os IDs dos pedidos ficam no `localStorage`; a página consulta o tracking que já existe para cada ID. Não exige backend novo, preserva a privacidade e funciona offline para abrir a lista.
- **Lista no backend por telefone:** permitiria histórico entre dispositivos, mas qualquer pessoa que soubesse o telefone veria os pedidos de outra. Exigiria login ou verificação por código, muito maior que o problema atual.
- **Manter só o último pedido:** é o comportamento atual e não resolve quem faz pedidos separados.

## Design

- `frontend/src/lib/orderHistory.ts` substitui `lastOrder.ts`:
  - Chave `cedro-orders` com array de IDs, mais recente primeiro, sem duplicatas, limitado a 10.
  - Migra automaticamente o antigo `cedro-last-order` para o novo formato.
  - Funções `getOrderIds`, `saveOrderId`, `removeOrderId` e `clearOrderHistory`.
  - Cada alteração dispara o evento `cedro-orders-updated` para o cabeçalho reagir na hora.
- Hook `useMyOrders(ids)` usa `useQueries` do React Query para buscar o tracking de cada ID, com polling de 10s apenas para pedidos ativos.
- Página `frontend/src/pages/MyOrders.tsx` na rota pública `/meus-pedidos`:
  - Usa `Header`, `Footer` e `Container`.
  - Lista os pedidos em cards com código, data, total e `StatusBadge`.
  - Cada card leva para `/pedido/:id`; pedido com erro 404 mostra "Pedido indisponível" e permite remover.
  - Botão "Limpar histórico" com confirmação.
  - Estado vazio com link para o cardápio.
- `Header`: lê a quantidade de pedidos salvos, escuta `cedro-orders-updated` e mostra o link "Meus pedidos" para `/meus-pedidos`.
- `CheckoutForm` salva o pedido com `saveOrderId`; `OrderTracking` também registra o pedido aberto e oferece o link "Meus pedidos".
- `App.tsx` adiciona a rota `/meus-pedidos`.

## Verification

- Build do frontend (`tsc && vite build`) e do backend (`npx tsc`).
- Com histórico vazio, `/meus-pedidos` mostra o estado vazio.
- Com dois pedidos salvos, a lista mostra os dois, o mais recente primeiro, sem duplicar.
- Mudar o status de um pedido no admin atualiza o card em até 10s.
- Remover um pedido e limpar o histórico atualizam a lista e o link do cabeçalho.
- O antigo `cedro-last-order` é migrado ao abrir a página.
- Pedido inexistente mostra "Pedido indisponível" sem quebrar a lista.

## Limitações

- O histórico existe apenas no navegador/dispositivo onde os pedidos foram feitos.
- Limpar os dados do navegador apaga a lista.
- Em dispositivo compartilhado, outra pessoa pode ver os pedidos listados, mas apenas status, total e data (sem nome, telefone ou endereço).
