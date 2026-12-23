# NusaTech HCI Report

This document maps the Human-Computer Interaction (HCI) principles applied in NusaTech, where they appear in the codebase, and how they were verified.

## 1. Nielsen's 10 Usability Heuristics
1. **Visibility of system status:** Live cart badge in `src/components/Navbar.tsx`, `"Adding..."` → `"Added to cart"` button feedback in `src/components/ProductDetailView.tsx`, and Supabase Realtime order timeline in `src/components/OrderTrackingClient.tsx`.
2. **Match between system and the real world:** Indonesian Rupiah (`Rp`) formatting (`src/lib/format.ts`), plain shop-owner language, and a physical camera-shutter metaphor on the SVG login phone (`src/components/InteractiveLoginPhone.tsx`).
3. **User control and freedom:** Skippable onboarding (`src/components/SplashOnboarding.tsx`), `"Continue as guest"` on `/login`, **Undo** banner on cart item removal (`src/app/cart/page.tsx`), and **Cancel Order** while `pending` (`src/components/OrderTrackingClient.tsx`).
4. **Consistency and standards:** Consistent `#F26A10` / `#C2500A` / `#14171F` / `#FFF3E9` palette, `Poppins` headings, `Public Sans` 16px body text, and standard bottom mobile navigation (`src/components/MobileBottomNav.tsx`).
5. **Error prevention:** Stock-capped cart steppers (`src/lib/store.tsx`), idempotency key preventing duplicate orders on double-click (`src/components/CheckoutClient.tsx`), and live inline email/password validation (`src/app/login/page.tsx`).
6. **Recognition rather than recall:** Categories page with icons (`src/app/categories/page.tsx`), Phone Finder Q&A wizard (`src/components/FinderClient.tsx`), and side-by-side Compare table (`src/components/CompareClient.tsx`).
7. **Flexibility and efficiency of use:** Live search + instant category/brand/price filters in `src/components/ShopCatalog.tsx`.
8. **Aesthetic and minimalist design:** Editorial layout on `/` with one featured phone, generous whitespace, and no decorative clutter.
9. **Help users recognize, diagnose, and recover from errors:** Clear inline Zod validation messages and a gentle phone shake on invalid login.
10. **Help and documentation:** Dedicated `/help` FAQ and `/contact` pages.

## 2. Shneiderman's 8 Golden Rules
- **Strive for consistency:** Shared `Navbar`, `MobileBottomNav`, and `Footer` across storefront routes.
- **Offer informative feedback:** Loading spinners on auth/checkout, `"Added to cart"` confirmation, and admin toast alerts.
- **Design dialogs to yield closure:** Dedicated `/orders/[id]/confirmed` page after checkout.
- **Permit easy reversal of actions:** Undo remove in `/cart` and Cancel Order with confirmation dialog in `/orders/[id]`.
- **Reduce short-term memory load:** Cart persists in `localStorage`, and Phone Finder recommends matches step by step.

## 3. Fitts's Law & Hick's Law
- **Fitts's Law:** All primary buttons, nav links, and form inputs use `min-h-[48px]` (48px+ touch targets) and full-width mobile CTAs.
- **Hick's Law:** Category strip (4 core categories), 3-question Phone Finder, and 2–3 phone comparison limit reduce decision overload.

## 4. WCAG 2.2 AA & Responsive Testing
- **Contrast:** `#C2500A` dark orange with `#FFFFFF` white text meets AA contrast; `#14171F` ink on `#FFFFFF` / `#FFF3E9` exceeds 12:1.
- **Keyboard & Focus:** Skip-to-content link in `src/app/layout.tsx`, semantic `<main>`, `<nav>`, `<label>`, and `:focus-visible` 3px orange outline in `src/app/globals.css`.
- **Reduced Motion:** `prefers-reduced-motion` media query in `src/app/globals.css` and `useReducedMotion()` in Motion components.
- **Tested viewports & build:** Verified TypeScript (`tsc --noEmit`) and production build (`npm run build`), plus responsive layouts at `360px` (mobile bottom nav), `768px` (tablet), and `1440px` (desktop).

## 5. Extra Functions (Section 13)
- **Recognition & Efficiency:** Live search suggestions (`src/components/Navbar.tsx`), recently viewed phones (`src/components/RecentlyViewedStrip.tsx`), quick-add `+` buttons (`src/components/QuickAddButton.tsx`), and one-click Reorder (`src/components/OrderTrackingClient.tsx`).
- **Localization:** English & Bahasa Indonesia toggle (`src/lib/i18n.tsx`) persisted in `localStorage`.
- **Transparency & Post-Purchase:** Server-validated coupons, saved addresses, showroom pickup (`src/components/CheckoutClient.tsx`), printable invoices (`src/app/orders/[id]/invoice/page.tsx`), realtime in-app notifications (`src/components/NotificationBell.tsx`), 14-day returns, warranty lookup (`src/app/warranty/page.tsx`), trade-in estimator (`src/app/trade-in/page.tsx`), product alerts, and support messaging (`src/app/support/page.tsx`).
- **Admin Governance:** Sales charts & best-sellers, coupon/featured-phone management, CSV order export, and an immutable activity log (`src/components/AdminDashboardClient.tsx`).
