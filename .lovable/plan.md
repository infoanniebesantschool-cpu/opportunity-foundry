# Site-wide shop access

## Changes
- Add **Shop** to the desktop and mobile navigation, linking to the existing shop page.
- Place the existing shopping-bag control in the header so the cart opens from every page.
- Enable cart synchronization in the shared site layout so completed or expired carts stay accurate.

## Verification
- Check the header at desktop and mobile widths.
- Confirm the Shop link opens the catalog and the bag opens the cart.
- Run the relevant automated checks and verify the main page in the browser.

## Technical details
- Reuse the existing `CartDrawer` and `useCartSync` implementations; no checkout or product-data behavior will change.
