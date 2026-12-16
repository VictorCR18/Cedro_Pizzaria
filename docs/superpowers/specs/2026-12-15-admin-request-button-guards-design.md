# Admin request button guards

## Intent

Prevent accidental repeated clicks while admin changes are waiting on the server, especially order status changes.

## Goals and limits

- Show loading feedback on the action that started a request and disable conflicting actions until it settles.
- Guard synchronously against rapid repeated clicks before React updates the disabled state.
- Keep independent product rows usable while another row is saving.
- Re-enable actions after failure so the administrator can retry; preserve current success/error behavior.
- Cover order status changes, product availability/deletion and product/category create, update, and deletion flows.
- Do not add a global lock to every Button or block unrelated navigation, search, and refresh controls.

## Approaches

- **Only guard order status actions:** Smallest change, but leaves the same interaction risk in other admin mutations.
- **Per-flow, per-record guards (selected):** Use existing loading/disabled button support, with an in-flight guard in mutation handlers. Scope locks to the active dialog or product row so unrelated work remains available.
- **Global Button lock:** Centralizes behavior, but a Button cannot reliably infer request state and would block unrelated controls.

The per-flow approach is selected to cover the requested admin actions without coupling the shared Button component to network requests.

## Implementation scope

- In the order status dialog, show loading on the selected status, disable other statuses and cancel/close while saving, and reject duplicate submissions. Keep the dialog open and controls usable after failure.
- In product rows, show loading on the active availability action and block conflicting actions for that same product while keeping other rows independent. Preserve and harden existing delete feedback.
- In product and category forms, preserve submit loading, prevent duplicate saves, and prevent closing while a save is in flight.
- In category deletion, preserve existing loading/disabled behavior and add a synchronous duplicate-request guard.
- Validate with the frontend production build and targeted source checks; the authenticated admin page may not be available for visual testing.
