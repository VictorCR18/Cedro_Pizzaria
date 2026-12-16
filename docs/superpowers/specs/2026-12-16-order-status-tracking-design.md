# Acompanhamento do pedido e aviso de status no WhatsApp

## Intent

O cliente precisa saber como está o andamento do pedido sem precisar perguntar no WhatsApp. Hoje o checkout cria o pedido, abre o `wa.me`, limpa o carrinho e volta para a home; depois disso não existe tela de acompanhamento nem aviso quando o admin muda o status.

A mudança entrega duas coisas: uma página pública de acompanhamento que se atualiza sozinha e uma mensagem automática no WhatsApp do cliente a cada mudança de status, usando a WuzAPI (gratuita, self-hosted).

## Goals and non-goals

- Página pública `/pedido/:id` com status atual, linha do tempo e atualização automática a cada 10 segundos.
- Depois de finalizar o pedido, o WhatsApp abre em outra aba e a aba atual vai para `/pedido/:id`.
- O link de acompanhamento aparece na mensagem do pedido para a pizzaria e no aviso enviado ao cliente.
- O último pedido fica salvo no navegador; quando existe, o cabeçalho do site mostra o link "Acompanhar pedido".
- Quando o admin muda o status, o backend envia uma mensagem de texto livre pela WuzAPI para o telefone do cliente.
- Não criar conta de cliente, login, push, e-mail, SMS, WebSocket ou painel novo de notificações no admin.
- Não mudar as regras de transição de status existentes.

## Approaches

- **Acompanhamento por polling + aviso via WuzAPI (escolhida):** página pública consulta um endpoint mínimo a cada 10s; mudança de status dispara uma chamada HTTP à WuzAPI. Funciona na Vercel sem conexão persistente, não exige template aprovado e usa a WuzAPI escolhida.
- **SSE/WebSocket para tempo real:** atualiza instantaneamente, mas conexões longas são pouco confiáveis na Vercel Functions e exigem mais infraestrutura. O polling de 10s resolve o mesmo caso.
- **Meta Cloud API oficial:** mais estável contra bloqueio, porém exige conta Business, templates aprovados e custo por mensagem. A WuzAPI foi escolhida por ser gratuita.
- **Aviso manual via `wa.me`:** não atende ao pedido de atualização automática.

## Design

### Backend

- Env novos em `backend/src/config/env.ts`, `.env.example` e `README.md`:
  - `WUZAPI_URL` e `WUZAPI_TOKEN` (opcionais; sem eles o envio é ignorado).
  - `FRONTEND_URL` (padrão `http://localhost:5173` em dev e `https://cedropizzaria.vercel.app` em produção) para montar links de acompanhamento.
- `GET /api/orders/:id/tracking` público, validado com `orderParamsSchema` (UUID). Retorna apenas `id`, `status`, `total`, `createdAt` e `updatedAt`. Nunca retorna nome, telefone, endereço ou itens. Pedido inexistente → 404.
- `generateOrderWhatsAppLink` passa a incluir `Acompanhe seu pedido: {FRONTEND_URL}/pedido/{id}` na mensagem enviada à pizzaria.
- Serviço `sendOrderStatusNotification` em `backend/src/services/whatsapp.ts`:
  - Sem `WUZAPI_URL` ou `WUZAPI_TOKEN`, retorna `skipped` sem erro.
  - Normaliza o telefone para dígitos internacionais: remove não-dígitos; com 10 ou 11 dígitos adiciona `55`.
  - `POST {WUZAPI_URL}/chat/send/text` com header `Token: {WUZAPI_TOKEN}` e corpo `{ Phone, Body }`, com timeout de 5s.
  - Mensagem: saudação com o nome do cliente, código do pedido (#8 primeiros caracteres em maiúsculo), novo status legível e link de acompanhamento.
  - Sucesso apenas com HTTP 2xx e resposta `success: true`. Falha ou timeout são logados sem derrubar a atualização de status.
- `updateOrderStatus`:
  - Continua validando a transição como hoje.
  - Só envia aviso quando o status realmente mudou.
  - Atualiza o banco primeiro e depois chama a WuzAPI.
  - Responde o pedido atualizado com o campo extra `whatsappNotification: 'sent' | 'skipped' | 'failed'`.

### Frontend

- `GET /api/orders/:id/tracking` adicionado ao `api.ts`; `updateOrderStatus` tipado com `whatsappNotification`.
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
- `OrdersTable` (admin): se `whatsappNotification === 'failed'`, mostra aviso no toast de que o status foi salvo mas o WhatsApp não foi enviado. `skipped` mantém o toast normal de sucesso.

## Verification

- Build do frontend (`tsc && vite build`) e do backend (`npx tsc`).
- API: `GET /api/orders/:id/tracking` retorna só os campos permitidos, 404 para id inexistente e 400 para id inválido.
- Status update com WuzAPI não configurada retorna `whatsappNotification: 'skipped'` e altera o status normalmente.
- Status update com um servidor WuzAPI falso local retorna `sent` e confere URL, header `Token`, telefone com `55` e corpo da mensagem; erro simulado retorna `failed` sem desfazer o status.
- Fluxo manual: finalizar pedido → WhatsApp abre em outra aba e a aba atual mostra `/pedido/:id`; admin muda o status → página atualiza em até 10s, hash do link é salvo no navegador e o link "Acompanhar pedido" aparece na home.

## Operação da WuzAPI

- Subir uma instância WuzAPI acessível pela internet (a URL configurada precisa ser alcançável pelo backend na Vercel).
- Criar um usuário/token, conectar o número da pizzaria via QR code e colocar URL e token em `WUZAPI_URL`/`WUZAPI_TOKEN` nas variáveis de ambiente.
- Como a WuzAPI usa o protocolo do WhatsApp Web (não oficial), há risco de bloqueio do número; usar um número dedicado e monitorar a conexão.
