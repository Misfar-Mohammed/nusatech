# NusaTech: New Application Build Instructions

## 1. Goal
Build **NusaTech** from scratch: a phone and accessories store for Indonesia, as a responsive web app that can also be installed on phones (PWA). It is a university Human-Computer Interaction project. **Every visible button, link and form must really work.** No dead links, no "coming soon".

Show me an implementation plan first. Build phase by phase and test each phase in the browser before continuing.

## 2. Stack
- Language: **TypeScript** for both frontend and backend
- Framework: **Next.js** (App Router, latest stable): pages and server actions in one project
- Styling: Tailwind CSS; animation: **Motion** (Framer Motion)
- Database, login and image storage: **Supabase** (PostgreSQL, Auth, Storage)
- Validation: Zod on both client and server
- Hosting: Vercel

Ask me for the Supabase keys when needed. Keep them in `.env.local`, never in the code or GitHub. Keep the service role key on the server only.

## 3. Database
Tables: `profiles` (role: customer or admin), `products`, `orders`, `order_items`, `reviews`, `bulk_requests`, `student_requests`. Provide SQL migrations, seed data and Row Level Security: customers see only their own data; only admins manage products and orders.

## 4. Login page (the highlight)
Split screen on desktop, stacked on mobile. A large phone, drawn in SVG, reacts to the user:
- Typing the email: the screen wakes and shows the typed name
- Typing the password: the camera lens closes like a shutter
- "Show password": the lens opens a little
- Wrong login: the phone shakes gently and a clear message appears
- Success: a "Welcome back" notification drops down, then redirect

Include register, forgot password, log out and "continue as guest" for browsing. The animation must never delay login, and must respect reduced motion.

## 5. Customer functions
- Home, shop with search, filters and sort, product details with colour and storage choice
- Compare 2-3 phones, wishlist, cart with stock limits
- Phone finder: question-and-answer wizard
- Checkout (login required): address, delivery, payment by cash on delivery or demo bank transfer. No real card data
- "My orders" with status timeline and cancel while still pending
- Reviews only from customers whose order was delivered
- Student discount request, business bulk request, help and contact pages

## 6. Orders must work end to end
1. Customer places an order; the server recalculates prices and checks stock
2. Order is saved as **Pending** with an order number; stock is reduced in the same transaction
3. Admin sees it on the dashboard at once and clicks **Accept** or **Reject** (with reason)
4. Status moves: Accepted, Packed, Shipped, Delivered
5. Customer sees each change without refreshing (Supabase Realtime)
6. Rejected or cancelled orders return the stock
7. Double-clicking "Place order" creates only one order

## 7. Admin dashboard (`/admin`)
Protected on the server. Manage orders, products, stock, images and requests. Show today's orders and low stock. Explain how to make the first admin account.

## 8. Design: must look hand-crafted, not AI-generated
- Use the supplied logo (`nusatech-orange-transparent.svg`, `nusatech-orange-icon.png`)
- Colours: orange #F26A10 (logo, accents), dark orange #C2500A (buttons with white text), ink #14171F, soft orange #FFF3E9, white
- Font: Poppins for headings, Public Sans for text
- Editorial shop layout: one large featured phone, then lists and grids of different sizes, left aligned
- Real product photos that allow reuse, on a consistent background
- **Avoid:** purple or blue gradients, glassmorphism, glowing circles, emojis, small capital labels above headings, identical cards everywhere, fade-in on every section, slogans such as "Elevate your experience"
- Copy: short, plain sentences a shop owner would write

## 9. HCI requirements
Nielsen's 10 heuristics, Shneiderman's 8 golden rules, Fitts's and Hick's laws, WCAG 2.2 AA. Touch targets at least 48px, body text 16px, keyboard access, visible focus, loading, empty and error states, undo for cart removal, confirmation before destructive actions. Mobile uses bottom navigation; test at 360px, 768px and 1440px.

## 10. Starting products (sample data)
Samsung Galaxy A55 Rp 5.799.000; vivo V30 Rp 5.999.000; iPhone 13 Rp 8.999.000; Samsung Galaxy A15 Rp 3.299.000; Galaxy Fit 3 Rp 899.000; Nusa Buds Pro Rp 649.000; Anker PowerCore 20K Rp 599.000; Watch Active S Rp 1.249.000. State in the footer that this is a student project with sample data.

## 11. Phases
1. Setup, Supabase, design system, logo
2. Login and roles
3. Shop, product, compare, finder
4. Cart, checkout, orders
5. Admin dashboard
6. Remaining pages, PWA, testing, deploy

## 12. Done means
- A full test passes: register, order, admin accepts, customer sees "Accepted", delivery, review
- `npm run build` has no errors and the live Vercel site passes the same test
- README explains setup, environment variables and Supabase redirect URLs
- `HCI_REPORT.md` lists each principle, where it is used and how it was tested

## 13. Extra functions (build after sections 1-12 pass)
All must work, use no paid service, and appear in the tests and `HCI_REPORT.md`. Add the tables and security rules they need.

**Customer**
- Search suggestions while typing, and recently viewed phones
- Discount coupons, checked on the server
- Saved delivery addresses and one-click reorder
- Printable invoice for each order
- In-app notifications when the order status changes
- Return request within 14 days of delivery
- Warranty lookup by order number (own orders only)
- Trade-in request with estimated value, confirmed by admin
- Back-in-stock and price-drop alerts inside the app
- Showroom pickup: choose branch, date and time
- Customer support messages with admin replies
- Language switch: English and Bahasa Indonesia

**Admin**
- Sales charts and best-selling phones
- Manage coupons and featured phones
- Answer support messages, returns and trade-ins
- Export orders to CSV
- Activity log of who changed what

**Phases:** first coupons, addresses, invoice and notifications; then returns, warranty, pickup and support; last the rest.

## 14. Visual and motion references
The files are in the `references/` folder:
- `colour-and-screens.png`: colour style and mobile screen flow
- `login-animation.mp4`: how the login page should move
- `functions.mp4`: how the functions should behave

Watch or open them before planning. First describe what you see in each, including movement and timing, and wait for my approval. If you cannot open a video, say so and ask me for screenshots; do not guess. Use them as inspiration only: do not copy their name, logo or artwork. If they conflict with section 4, follow the login video.

Also build from the screen reference (mobile): splash screen, short skippable onboarding, Google sign-in through Supabase, categories page, order confirmation and order tracking timeline.
