# The Tech Report (`iotec-code-camp-blog`)

**The Tech Report** is a full-stack editorial publication and content management platform built with React, TypeScript, Vite, Convex, Tailwind CSS v4, and shadcn/ui. It provides both a public reader experience (Landing Page & Blog Details) and an Admin Dashboard (Blogs, Transactions, and Users management).

---

## Tech Stack & Documentation

If you are new to any of the tools in this repository, consult their official documentation:

- **[React 19](https://react.dev/) & [TypeScript](https://www.typescriptlang.org/)** — UI library and static type checking.
- **[Vite](https://vite.dev/guide/)** — Frontend build tool and development server.
- **[Convex](https://docs.convex.dev/)** — Reactive, end-to-end type-safe backend-as-a-service (database, server functions, and real-time sync).
  - [Convex React Quickstart](https://docs.convex.dev/quickstart/react)
  - [Convex Schema & Database Docs](https://docs.convex.dev/database/schemas)
- **[Tailwind CSS v4](https://tailwindcss.com/docs)** — Utility-first CSS framework integrated via `@tailwindcss/vite`.
- **[shadcn/ui](https://ui.shadcn.com/docs)** — Reusable, accessible UI primitives located in `src/components/ui/`.
- **[Lucide Icons (`lucide-react`)](https://lucide.dev/guide/packages/lucide-react)** — Standardized icon library used across all components and navigation configs.

---

## Project Structure

```text
iotec-code-camp-blog/
├── convex/                        # Convex backend schema and server functions
│   ├── _generated/                # Auto-generated Convex types & API bindings
│   └── schema.ts                  # Database table definitions
├── src/
│   ├── components/
│   │   ├── ui/                    # shadcn/ui components (e.g., button.tsx)
│   │   ├── guest/Header.tsx             # Public sticky top header
│   │   ├── guest/Footer.tsx             # Public footer with Admin Portal entry
│   │   ├── admin/AdminHeader.tsx        # Admin dashboard sticky top header
│   │   ├── admin/AdminFooter.tsx        # Admin dashboard footer
│   │   └── admin/AdminSidebar.tsx       # Admin dashboard sticky left navigation sidebar
│   ├── layouts/
│   │   ├── PublicLayout.tsx       # Wraps public pages with Header + Footer
│   │   └── AdminLayout.tsx        # Wraps admin pages with AdminSidebar + AdminHeader + AdminFooter
│   ├── lib/
│   │   └── utils.ts               # Class-name merging utility (`cn`)
│   ├── navigation/
│   │   ├── paths.ts               # Central route paths (`PATHS`) & sidebar items (`ADMIN_NAV_ITEMS`)
│   │   ├── RouterContext.tsx      # History API router provider, `<Link>`, `<NavLink>`
│   │   ├── router-context.ts      # Shared router context and hooks (`useNavigate`, `useLocation`)
│   │   └── routes.tsx             # Declarative route table (`ROUTES`) & `<AppRouter />`
│   ├── pages/
│   │   ├── LandingPage.tsx        # Default public screen (`/`)
│   │   ├── BlogDetailsPage.tsx    # Public blog post screen (`/blog`)
│   │   └── admin/
│   │       ├── AdminBlogsPage.tsx         # Admin blogs screen (`/admin/blogs`)
│   │       ├── AdminTransactionsPage.tsx  # Admin transactions screen (`/admin/transactions`)
│   │       └── AdminUsersPage.tsx         # Admin users screen (`/admin/users`)
│   ├── App.tsx                    # Mounts RouterProvider and AppRouter
│   ├── index.css                  # Tailwind CSS v4 imports, theme tokens & typography
│   └── main.tsx                   # App entry point with ConvexProvider
└── package.json
```

---

## How Navigation & Layouts Work

Routing is centrally managed inside `src/navigation/` so that `src/App.tsx` never needs to be manually edited when adding new screens.

### 1. Route Paths & Sidebar Config (`src/navigation/paths.ts`)
- **`PATHS`**: A `const` object containing every route path in the application (`LANDING`, `BLOG_DETAILS`, `ADMIN`, `ADMIN_BLOGS`, `ADMIN_TRANSACTIONS`, `ADMIN_USERS`).
- **`AppPath`**: A union type derived from `PATHS`. TypeScript enforces that `navigate(...)`, `<Link to={...}>`, and `<NavLink to={...}>` only accept valid `AppPath` values.
- **`ADMIN_NAV_ITEMS`**: An array of `{ label, path, icon }` objects (using `LucideIcon` components from `lucide-react`) that automatically populates the menu items in `AdminSidebar.tsx`.

### 2. Declarative Route Registry (`src/navigation/routes.tsx`)
- **`ROUTES`**: Maps each `AppPath` to:
  - `title`: Automatically updates `document.title` when the user navigates.
  - `layout`: Either `'public'` (wrapped in `PublicLayout`) or `'admin'` (wrapped in `AdminLayout`).
  - `component`: The React page component to render (or `redirectTo` for route aliases such as `/admin` -> `/admin/blogs`).
- **`AppRouter`**: Reads the current pathname, resolves the matching entry in `ROUTES`, and wraps the page in its assigned layout.

### 3. Navigating Between Pages (`src/navigation/RouterContext.tsx` and `router-context.ts`)
- **With shadcn `<Button />`**: Use the `useNavigate()` hook together with `PATHS`:
  ```tsx
  import { useNavigate } from '@/navigation/router-context'
  import { PATHS } from '@/navigation/paths'
  import { Button } from '@/components/ui/button'

  const navigate = useNavigate()
  <Button onClick={() => navigate(PATHS.BLOG_DETAILS)}>Read Dispatch</Button>
  ```
- **With `<Link />` or `<NavLink />`**: Use `<Link to={PATHS.LANDING}>` for standard anchor links or `<NavLink to={item.path}>` for navigation menus that need active-state styling and `aria-current="page"`.

### 4. How to Add a New Page
1. **Add the path** to `PATHS` in `src/navigation/paths.ts` (and add an entry to `ADMIN_NAV_ITEMS` if it should appear in the Admin Sidebar).
2. **Create the page component** in `src/pages/` (or `src/pages/admin/`).
3. **Register the route** in `ROUTES` inside `src/navigation/routes.tsx` with `layout: 'public'` or `layout: 'admin'`.

---

## Getting Started (Local Development)

### Prerequisites
- **[Node.js](https://nodejs.org/)** (v20+ recommended)
- **[pnpm](https://pnpm.io/installation)** (Package manager used in this workspace)
- A free **[Convex](https://www.convex.dev/)** account for the backend deployment

### Step 1: Clone the Repository & Install Dependencies
```bash
git clone <repository-url>
cd iotec-code-camp-blog
pnpm install
```

### Step 2: Configure Convex Backend & Environment Variables
The application connects to Convex in `src/main.tsx` using the `VITE_CONVEX_URL` environment variable stored in `.env.local`.

If `.env.local` is not yet present on your machine, initialize/link your Convex development deployment by running:
```bash
pnpm run dev:backend
```
This command will prompt you to log in to Convex, link or create a project, generate files in `convex/_generated/`, and automatically write `VITE_CONVEX_URL` to `.env.local`.

### iotecPay blog payments

Configure these variables on the **Convex deployment** (Dashboard > Settings > Environment Variables), not only in `.env.local`:

| Variable | Purpose |
| :--- | :--- |
| `IOTEC_AUTH_ISSUER` | iotecPay OAuth realm URL |
| `IOTEC_AUTH_CLIENT_ID` | iotecPay client ID |
| `IOTEC_AUTH_CLIENT_SECRET` | iotecPay client secret |
| `IOTEC_PAY_BASE_URL` | iotecPay API base URL |
| `IOTEC_PAY_WALLET_ID` | Wallet receiving blog collections |
| `IOTEC_PAY_CURRENCY` | `ITX` for staging/dev test collections; `UGX` for live Ugandan payments |

The amount is read from the published blog on the server; the deployment's `IOTEC_PAY_CURRENCY` determines the collection currency and the displayed currency. `ITX` accepts only provider test numbers `0111777770` through `0111777779`. `UGX` accepts local ten-digit numbers starting with `07` (sent to the provider as `2567...`). Payments are disabled by default. Both a configured currency and explicit server-side `IOTEC_PAY_ENABLED=true` are required, along with verified sign-in. Collections are checked against iotecPay before article access is granted. Access and restore are bound to a verified signed-in identity; knowing another reader's email or transaction ID does not grant access. Legacy payments without an identity binding require a separate verified migration; they are not automatically assigned to a caller. Do not expose payment credentials through `VITE_` variables.

### Step 3: Start the Application
Once dependencies are installed, start both the Vite frontend server and the Convex backend watcher in parallel:
```bash
pnpm run dev
```
Open the local URL printed by Vite (typically `http://localhost:5173`) in your browser.

---

## Available Scripts (`package.json`)

| Command | Description |
| :--- | :--- |
| `pnpm run dev` | Runs `dev:frontend` and `dev:backend` in parallel (`pnpm run --parallel /dev:/`). Use this for normal daily development. |
| `pnpm run dev:frontend` | Starts only the [Vite](https://vite.dev/) frontend development server with Hot Module Replacement (HMR). |
| `pnpm run dev:backend` | Starts `convex dev`, watching the `convex/` folder and syncing schema/functions with your Convex dev deployment. |
| `pnpm run build` | Runs TypeScript project-reference type checking (`tsc -b`) followed by a production Vite bundle (`vite build`) into `dist/`. |
| `pnpm run lint` | Runs [ESLint](https://eslint.org/) across the project to catch code quality and formatting issues. |
| `pnpm run preview` | Locally previews the production build generated in `dist/` via `vite preview`. |

---

## UI & Icon Conventions

- **Buttons & UI Primitives**: Always use components from `src/components/ui/` (such as `Button` from `@/components/ui/button`) rather than unstyled native `<button>` elements. To add more [shadcn/ui](https://ui.shadcn.com/docs/cli) components, run:
  ```bash
  pnpx shadcn@latest add <component-name>
  ```
- **Icons**: Do not hardcode inline `<svg>` elements inside components. Import icons from [`lucide-react`](https://lucide.dev/icons/) instead (e.g., `import { Plus, ArrowLeft } from 'lucide-react'`).
- **Convex Guidelines**: Before writing or modifying backend code under `convex/`, review `convex/_generated/ai/guidelines.md` for project-specific Convex conventions.


## Upstream integration (December 2026)

The application follows the facilitator's landing/guest/admin component structure,
Convex-backed articles, rich-text editor, image uploads, admin filters/tables, and
ioTec Pay action flow. Grace's portrait, biography, links, blue `#090cc4` theme,
legacy article slugs, excerpt-only posts, and original structured demo are preserved.
`/blog?id=<Convex ID or legacy slug>` uses the existing router. Missing/unknown IDs
never silently select another article. Demo fixtures live only in `src/data/mockBlogs.ts`;
reader pages never import their full bodies. Convex is the runtime source of truth.

### Local setup and verification

Use Node.js 24+ and pnpm. `pnpm install --frozen-lockfile`, then configure your
existing `.env.local` with the **development** deployment URL in `VITE_CONVEX_URL`.
Do not copy another publication's secrets. The integration itself does not change
`.env.local`, deploy Convex, seed a cloud database, or activate payments.

`pnpm run dev:frontend` starts Vite only. After explicitly choosing your own dev
Convex deployment, `pnpm run dev:backend` publishes/watches backend changes; inspect
the deployment selection before running it. Existing deployments must receive the
merged functions, optional schema fields, indexes, and auth config before the new
UI can query them. The checked-in generated environment declarations are aligned
locally; regenerate via the Convex workflow when publishing to your selected dev
backend. Do not run deployment commands against production as part of setup.

For optional demonstration data, the deployment owner can invoke
`blogs:seedMockBlogsInternal` through authenticated Convex tooling against a
verified **dev** target. Seeding only inserts missing slugs and never replaces
existing articles. It is not called automatically by the browser. All seed
articles are labelled demo content, not previous publications by Grace.

```bash
pnpm run lint
pnpm run typecheck  # includes the separate convex/ TypeScript project
pnpm test          # in-memory Convex, router and HTML-sanitization tests; no payment network
pnpm run build
```

### Authentication is a setup blocker, not an anonymous admin bypass

Set `USER_AUTH_ISSUER` and `USER_AUTH_AUDIENCE` on the **Convex deployment** to your
chosen JWT provider. The current project does not include an OAuth login UI or a
provider SDK. Wire the provider into `ConvexProviderWithAuth` (or its official
provider adapter) in `src/main.tsx` so signed-in requests actually send verified
access tokens. A plain `ConvexProvider` intentionally remains anonymous.

Only after that setup, the deployment owner can use the internal
`blogs:grantAdminInternal` operation with the verified user's `tokenIdentifier` to
create the admin role record. There is no browser-accessible role assignment.
All admin queries, writes, uploads, and draft/editor reads check that role on the
server. The UI does not mount protected queries for unauthorized readers.
Until sign-in is configured, admin/editor tools are preserved but unavailable;
this is deliberate. Do not weaken the checks to preview them.

### Payments remain disabled pending verified configuration

Keep `IOTEC_PAY_ENABLED` unset or `false`. The server must also have
`IOTEC_PAY_CURRENCY`, `IOTEC_PAY_BASE_URL`, `IOTEC_PAY_WALLET_ID`,
`IOTEC_AUTH_ISSUER`, `IOTEC_AUTH_CLIENT_ID`, and `IOTEC_AUTH_CLIENT_SECRET`.
All provider URLs must be HTTPS. None of these credentials belong in `VITE_*`
variables. Do not put provider secrets in the browser or in version control.

Before an operator enables payments, finish user authentication with verified
email claims, verify provider/wallet credentials in the approved sandbox, and
review currency/amount mapping. The action reserves a transaction before sending
collection requests, matches provider transaction/amount/currency/wallet on
confirmation, and keeps ambiguous outcomes pending rather than retrying a charge.
Access keys alone and email-only recovery no longer unlock another identity's
article. The 120-second UI polling window is not a final payment failure; pending
attempts need reconciliation. No real collections have been tested here.

### Known upstream limits

- The admin table filters/paginates the latest 200 records; counts are bounded,
  not publication-wide totals. Larger catalogues need indexed search and true
  server pagination/aggregates.
- Transactions and Subscribers pages are upstream placeholders, not finished
  management screens.
- Login UI/provider integration and payment reconciliation/webhook operations
  remain follow-up work. There is no production readiness claim.
- Rich text is sanitized before rendering; paid full bodies and editor HTML are
  authorized on the server. Failed queries show a generic recovery screen.
- Native Convex query caching replaces the upstream module-level retained cache,
  which could otherwise retain private results across account changes.
- The rich-text editor is lazy-loaded. Its large optional bundle still triggers
  Vite's size advisory; the landing bundle is separate. The old `__dirname`
  configuration warning is fixed using `import.meta.dirname`.
- Browser visual verification may need to be repeated locally after configuring
  the updated dev backend; offline tests do not substitute for that review.


### Troubleshooting local blog loading

A read-only probe during this fix reproduced `Could not find public function for
'blogs:listPublished'` on the configured development backend. The URL was present,
valid and reachable. This means that backend did not have the merged blog query;
changing the portrait or adding fake credentials cannot fix the deployment mismatch.
No functions or payment settings were deployed/changed during the investigation.

The landing hero is independent of the blog-data boundary. A query error now shows
**Unable to load recent blogs** in that section, leaving the hero, navigation and
footer mounted. **Try again** remounts only the failed section; it does not reload
the entire app or start an application retry loop. React/Convex retain the original
query diagnostic in the developer console. No mock data is substituted.

Missing or invalid `VITE_CONVEX_URL` now renders a localized configuration message,
instead of crashing the entry point. Check `.env.local` and restart Vite after an
environment change. A syntactically valid URL does not prove the required functions
are installed. Only an authorized operator should publish the merged functions to
the verified development deployment, as a separate operation. Do not disable admin
or payment guards to make a local preview appear operational.

A query that has not resolved after 15 seconds shows either a disconnected-service
or slow-connected-service message based on Convex connection state. This is a UI
status timer, not a fetch retry timer. Native Convex reconnection/reactivity remains
in place, so real results can replace the notice when the service recovers.

The portrait uses its real 4000 × 5433 intrinsic dimensions and is absolutely
positioned inside the unchanged 4:5 card with `object-cover`. This avoids relying
on percentage height resolution inside an aspect-ratio flex container.

Browser automation was unavailable for this investigation. To verify manually:

1. Run `pnpm run dev:frontend` and open `http://localhost:5173`. The hero, portrait,
   professional links, header and footer should remain visible even if the blog
   query fails. Only the blog section should show the error.
2. In DevTools **Console**, filter for `blogs:listPublished`. Before backend setup,
   expect the missing-public-function diagnostic. After the correctly selected
   dev backend is updated separately, the query should load real published cards,
   or show the honest empty-list state if no posts have been published.
3. In **Network**, select **WS**, open the connection to your configured
   `*.convex.cloud` host, and inspect **Messages** for the query failure. A connected
   WebSocket can still report a missing function; this is different from a failed
   WebSocket handshake/offline connection. Do not paste credentials into the console.
4. In **Network → Img**, confirm `grace-portrait` returns successfully. In Console,
   run the following read-only measurement:

   ```js
   (() => {
     const image = document.querySelector('img[alt="Portrait of Grace Nakiyemba"]');
     return {
       loaded: image.complete && image.naturalWidth > 0,
       naturalSize: [image.naturalWidth, image.naturalHeight],
       imageBox: image.getBoundingClientRect().toJSON(),
       cardBox: image.parentElement.getBoundingClientRect().toJSON(),
       position: getComputedStyle(image).position,
       objectFit: getComputedStyle(image).objectFit,
     };
   })()
   ```

   Expect `loaded: true`, `position: "absolute"`, `objectFit: "cover"`, and an image
   box filling the card's inner area. Check a narrow mobile viewport and desktop;
   the photo should stack first on mobile and remain left on desktop.
5. To test a connection outage, switch DevTools Network to **Offline** after the
   page has loaded, then choose an uncached blog category. After 15 seconds the
   localized connection notice should appear without removing the hero. Restore
   **Online** and verify recovery. Cached real cards may remain visible while offline.
