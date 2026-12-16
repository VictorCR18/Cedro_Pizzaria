# Admin order dialog and table actions

## Intent

Make order status changes complete their flow and make table action controls consistent and usable.

## Goals and limits

- Close the order status dialog after a successful update; keep it open when the request fails.
- Render icon-only actions as square 48-by-48 controls, matching the existing minimum touch height.
- Align the order action control to the end of its column and leave enough room for product actions.
- Do not change global button sizing, other table behavior, or the wider admin visual style.

## Approaches

- **Shared icon size (selected):** Add an `icon` size to the existing Button component and use it in the orders, products, and categories tables. This keeps sizing consistent and leaves other buttons unchanged.
- **Local overrides:** Set dimensions on each table button. This avoids changing the Button API but repeats the same sizing rules.
- **Change global small-button sizing:** Reduce the shared minimum height. This affects unrelated controls and weakens the existing touch target.

The shared icon size is selected because the defect comes from table buttons conflicting with the global minimum height. A scoped size fixes those controls without changing the rest of the application.

## Implementation scope

- Close the order dialog only after `updateOrderStatus` succeeds; preserve it on failure for retry.
- Add the 48-by-48 `icon` size to the shared Button component.
- Use it for icon actions in the orders, products, and categories tables; right-align the order action and widen the products action column to fit its controls.
- Validate with the frontend build and a focused visual check where the authenticated admin page is available.
