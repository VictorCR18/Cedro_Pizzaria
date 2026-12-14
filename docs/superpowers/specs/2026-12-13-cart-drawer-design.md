# Cart Drawer Design

## Intent

Keep the cart out of the landing page's document flow so opening it never pushes content below the menu or footer. Keep cart access quick while preserving the existing checkout route.

## Goals

- Show the cart as a fixed, right-side overlay on desktop, with a backdrop.
- Keep the existing full-screen cart treatment on mobile, with a visible close control and checkout action.
- Preserve the existing add-to-cart, quantity, observation, persistence, and `/checkout` behavior.

## Non-goals

- Create a separate cart route or redesign the checkout form.
- Change cart contents, pricing, or ordering behavior.
- Restyle the landing page.

## Anti-goals

- Never render the cart as a normal-flow section at the bottom of the landing page.
- Do not require navigation away from the menu just to inspect the cart.

## Constraints

- Use the existing React, Tailwind, Framer Motion, and Zustand setup.
- The checkout page already has its own order summary.
- Mobile keeps a full-height panel; only the item list scrolls while the existing header and bottom action remain available.

## Approaches

- **Fixed side drawer (chosen):** Make the existing cart a fixed overlay at every viewport. On desktop it occupies the right side; on mobile it remains full-screen. This addresses the inline layout bug with the smallest flow change.
- **Dedicated cart page:** Add a cart route before checkout. This separates the cart completely but adds a route and another navigation step, despite checkout already displaying the order summary.

## Design

The header cart control and adding a product continue to open the existing cart. On desktop, a dimmed backdrop covers the page and a fixed panel of the existing maximum width opens from the right; the panel has a visible close control and uses the existing summary and checkout action. On mobile, the panel remains full-screen with a scrollable item list and the existing sticky header and bottom checkout action. Closing the panel reveals the unchanged landing page, and checkout still navigates to `/checkout`.

## Acceptance

- Opening the cart at desktop and mobile never changes the landing page's document height.
- Desktop shows a right-side overlay and backdrop; mobile shows a full-screen cart with its close and checkout controls available.
- Existing cart contents and checkout navigation continue to work.
