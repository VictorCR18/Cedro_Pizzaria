# Admin notifications

## Intent

Make the Bell button in the admin header work by showing actionable notifications derived from real orders, with an unread badge, read state, and a way to jump to the orders screen.

## Goals and limits

- The Bell button opens a notifications panel listing pending orders (`status = PENDENTE`) as "Novo pedido #XXXXXXXX" with customer name, total, and relative time.
- The badge shows the unread count instead of the hardcoded `3` and is hidden when zero.
- Opening or clicking a notification marks it read and navigates to `/admin/orders`; a "Marcar todas como lidas" action clears the unread state.
- Read state persists in the browser so reloading does not bring back already-read notifications.
- Orders are refreshed by polling every 30 seconds while an admin page is open; no backend changes, WebSocket, sound, push, or email.
- Do not change the orders API, other admin screens, or add a separate notification history page.

## Approaches

- **Client-side notifications from polled orders (selected):** Reuse the authenticated orders endpoint with a 30-second refetch interval and derive notifications from pending orders. Read state lives in a persisted Zustand store. No backend or schema changes, quick to ship, and fits the single-admin panel.
- **Backend notification model and real-time events:** Persist notification records and push them over WebSocket/SSE. More accurate across devices and supports event types beyond orders, but requires schema, endpoints, and connection handling for a single-admin panel.
- **Separate notification center page:** Full history with filters and pagination. Overkill for the current workflow; the Bell panel already covers the actionable list.

The client-side polling option is selected to keep the change small while staying grounded in real order data.

## Design decisions

### Data and state

- Add `AdminNotification` type: `id` (order id), `type: 'new-order'`, `title`, `description`, `createdAt`.
- New hook `useAdminNotifications`: queries `GET /api/orders?limit=50` with React Query (`queryKey: ['orders', { limit: 50 }]`, `refetchInterval: 30000`, `staleTime: 30000`) so it shares cache with the orders page and updates after status changes. Maps pending orders (newest first) to notifications.
- Persisted Zustand store (key `cedro-admin-notifications`) keeps `readIds` (capped to the most recent 200) with `markAsRead(id)` and `markAllAsRead(ids)`. Unread count is the number of current notifications whose id is not in `readIds`. Pending orders that leave `PENDENTE` disappear automatically.

### UI

- New `NotificationsMenu` component used by `AdminHeader` in place of the current hardcoded Bell button, sharing the same dropdown behavior as the Admin menu: `aria-label` includes the unread count, `aria-haspopup="dialog"`, dynamic `aria-expanded`, `aria-controls`, panel `role="dialog"`, closes on Escape, outside click, and route change, focus moves into the panel on open, visible focus rings, and dark-mode styles.
- Panel states: loading ("Carregando…"), error ("Não foi possível carregar as notificações."), empty ("Nenhuma notificação"), and list. Each item is a `<Link>` to `/admin/orders` that marks the notification read and closes the panel; unread items show a visual indicator and stronger text. A header row shows "Notificações" and "Marcar todas como lidas" when there are unread items. Relative times use `Intl.RelativeTimeFormat('pt-BR')`; counts use the existing `formatCurrency`.
- Badge renders only when unread count is above zero (`9+` above nine) and is `aria-hidden` because the button label already announces the count.

## Verification

- Frontend build passes.
- Manual check with pending orders in the database: badge shows unread count, panel lists pending orders, clicking goes to `/admin/orders` and decrements the badge, "Marcar todas como lidas" clears it, reload keeps read state, and the empty state shows when there are no pending orders.
