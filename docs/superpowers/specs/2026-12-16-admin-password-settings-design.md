# Admin user menu and password settings

## Intent

Make the Admin button in the admin header open a working user menu, and give the single admin a way to change the panel password from inside the panel instead of editing environment variables.

## Goals and limits

- Clicking the Admin button opens a menu with Configurações (goes to `/admin/settings`), Ver cardápio (goes to `/`), and Sair (logs out and goes to `/admin/login`).
- `/admin/settings` has a change-password form with current password, new password, and confirmation.
- The new password is stored in PostgreSQL as a bcrypt hash. `ADMIN_PASSWORD` stays as the initial password and seed only.
- After a successful change, the current session ends and the admin signs in again with the new password.
- Single admin only: no user accounts, email, password recovery, or other settings.
- Do not change the public site navigation, other admin screens, or the existing login design beyond reading the stored password.

## Approaches

- **Database-backed hash (selected):** Add an `AdminUser` model to Prisma with the bcrypt hash. Login compares against the stored hash; a protected endpoint verifies the current password and saves the new hash. Persists across restarts and deploys and matches the existing PostgreSQL stack.
- **Rewrite `.env` from the backend:** The endpoint rewrites `ADMIN_PASSWORD` in the environment file. No migration, but fragile on hosts with ephemeral or read-only filesystems and makes the server edit its own config file.
- **In-memory override:** Keep the new password only in the server process. Simple, but resets on restart, so it is not a real setting.

The database-backed hash is selected because it is the only option that is durable and works in the existing deployment model.

## Design decisions

### Backend

- Add Prisma model `AdminUser` with `id` (singleton `'admin'`), `passwordHash`, `createdAt`, `updatedAt`. Add a migration for the new table.
- `POST /api/auth/login`: load the admin record. If none exists, compare the given password with `env.ADMIN_PASSWORD`; on match, create the record with a bcrypt hash of that password. If a record exists, verify with `bcrypt.compare` against the stored hash. Wrong password still returns 401 `Senha incorreta`.
- Add `PUT /api/auth/password`, protected by `authRequired`, validated with Zod via the existing `validate` middleware. Body: `currentPassword` (non-empty), `newPassword` (minimum 8 characters). Verify the current password against the stored hash (falling back to `env.ADMIN_PASSWORD` if no record exists yet); reject with 400 `Senha atual incorreta` on mismatch. Hash the new password with bcrypt (cost 10), save it, and return success. Never return the password or hash.
- `GET /api/auth/me` stays as is. Existing JWTs remain valid until their 8-hour expiry; other active sessions are not force-invalidated (acceptable for a single-admin panel).

### Frontend

- `frontend/src/services/api.ts`: add `changePassword(currentPassword, newPassword)` calling `PUT /auth/password`.
- `AdminHeader` user menu: real dropdown controlled by state. Button gets `aria-haspopup="menu"`, dynamic `aria-expanded`, `aria-controls`, and `aria-label="Menu do usuário"` so it is labelled on mobile where the "Admin" text is hidden. Menu uses `role="menu"` / `role="menuitem"`, closes on Escape, outside click, and route change, moves focus into the menu on open, and supports ArrowUp/ArrowDown/Home/End. Navigation items are `Link`; logout is a `button`. Visible focus rings and dark-mode styles match the header.
- New page `frontend/src/pages/Admin/Settings.tsx` at `/admin/settings` inside the protected admin routes. Heading "Configurações" and a "Trocar senha" section with current password, new password, and confirm new password fields, each with a label, correct `autoComplete` (`current-password` / `new-password`), type (password), show/hide toggle with `aria-label`, and inline error text with `role="alert"`.
- Client validation with Zod (new password at least 8 characters, confirmation matches, new differs from current). Submit shows loading state and the button label ends with `…` while saving. On success: toast, logout, and navigate to `/admin/login` so the admin signs in with the new password. API errors (for example wrong current password) appear inline without clearing the form.
- The settings page uses the existing admin layout, cards, buttons, and dark-mode classes. Sidebar navigation stays unchanged; the page is reached from the Admin menu.

## Verification

- Backend TypeScript build passes and Prisma client regenerates.
- Frontend build passes.
- Manual/API check where the database is available: login with `ADMIN_PASSWORD`, change password, old password fails, new password succeeds; wrong current password is rejected.
