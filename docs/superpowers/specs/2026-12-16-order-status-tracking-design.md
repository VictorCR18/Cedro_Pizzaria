# Acompanhamento público do pedido

## Intent

O cliente precisa saber como está o andamento do pedido sem precisar perguntar no WhatsApp. Hoje o checkout cria o pedido, abre o `wa.me`, limpa o carrinho e volta para a home; depois disso não existe tela de acompanhamento.

A mudança entrega uma página pública de acompanhamento que se atualiza sozinha. O aviso automático no WhatsApp chegou a ser considerado, mas foi descartado: o cliente acompanha o status pelo site, e a mensagem do pedido para a pizzaria leva o link da página.

## Goals and non-goals

- Página pública `/pedido/:id` com status atual, linha do tempo e atualização automática a cada 10 segundos.
- Depois de finalizar o pedido, o WhatsApp abre em outra aba e a aba atual vai para `/pedido/:id`.
- O link de acompanhamento aparece na mensagem do pedido para a pizzaria.
- O último pedido fica salvo no navegador; quando existe, o cabeçalho do site mostra o link "Acompanhar pedido".
- Não criar conta de cliente, login, push, e-mail, SMS, WebSocket ou painel novo de notificações no admin.
- Não enviar mensagens automáticas para o cliente no WhatsApp.
- Não mudar as regras de transição de status existentes.

## Approaches

- **Acompanhamento por polling (escolhida):** a página pública consulta um endpoint mínimo a cada 10s. Funciona na Vercel sem conexão persistente e sem infraestrutura extra.
- **SSE/WebSocket para tempo real:** atualiza instantaneamente, mas conexões longas são pouco confiáveis na Vercel Functions e exigem mais infraestrutura. O polling de 10s resolve o mesmo caso.
- **Aviso automático no WhatsApp:** descartado nesta versão; exigiria manter um serviço de WhatsApp sempre conectado (oficial com templates e custo, ou não oficial com risco de bloqueio).

## Design

### Backend

- Env nova em `backend/src/config/env.ts`, `.env.example` e `README.md`:
  - `FRONTEND_URL` (padrão `http://localhost:5173` em dev e `https://cedropizzaria.vercel.app` em produção) para montar links de acompanhamento.
- `GET /api/orders/:id/tracking` público, validado com `orderParamsSchema` (UUID). Retorna apenas `id`, `status`, `total`, `createdAt` e `updatedAt`. Nunca retorna nome, telefone, endereço ou itens. Pedido inexistente → 404.
- `generateOrderWhatsAppLink` passa a incluir `Acompanhe seu pedido: {FRONTEND_URL}/pedido/{id}` na mensagem enviada à pizzaria.
- `updateOrderStatus` continua validando a transição e respondendo o pedido atualizado como hoje, sem envio externo.

### Frontend

- `GET /api/orders/:id/tracking` adicionado ao `api.ts`.
- Hook `useOrderTracking(id)` com React Query: `queryKey: ['order-tracking', id]`, polling de 10s enquanto o status for ativo (`PENDENTE`, `EM_PREPARO`, `EM_ENTREGA`), parando em `CONCLUIDO`/`CANCELADO`; `refetchOnWindowFocus: true` para atualizar ao voltar da aba do WhatsApp.
- Página `pages/OrderTracking.tsx` na rota pública `/pedido/:id`:
  - Usa `Header`, `Footer` e `Container`.
  - Mostra código do pedido, total, data/hora e `StatusBadge`.
  - Linha do tempo acessível (`<ol>` com `aria-current="step"`): Pedido recebido → Em preparo → Em entrega → Concluído; `CANCELADO` vira alerta vermelho.
  - `role="status"`/`aria-live="polite"` anuncia o novo status; toast quando o status muda depois da carga inicial.
  - Estados de carregando (`Carregando…`), erro com botão "Tentar novamente", e pedido não encontrado com link para o cardápio.
  - Rodapé do card com "Atualiza automaticamente a cada 10 segundos" e botão de ajuda no WhatsApp.
  - Salva o id atual no navegador (`cedro-last-order`) para reabrir depois.
- Checkout:
  - `CheckoutForm` salva o último pedido, abre o WhatsApp em nova aba e devolve o id ao `Checkout`.
  - `Checkout` navega para `/pedido/:id` com `replace`; a guarda de carrinho vazio não pode mandar para a home nesse caso.
  - Toast de sucesso informa que o status será acompanhado na página.
- `Header`: quando existe pedido salvo, exibe "Acompanhar pedido" no menu desktop e no menu mobile, apontando para `/pedido/:id`.

## Verification

- Build do frontend (`tsc && vite build`) e do backend (`npx tsc`).
- API: `GET /api/orders/:id/tracking` retorna só os campos permitidos, 404 para id inexistente e 400 para id inválido.
- Status update continua alterando o status normalmente e retorna o pedido atualizado.
- Fluxo manual: finalizar pedido → WhatsApp abre em outra aba e a aba atual mostra `/pedido/:id`; admin muda o status → página atualiza em até 10s, id é salvo no navegador e o link "Acompanhar pedido" aparece na home.
