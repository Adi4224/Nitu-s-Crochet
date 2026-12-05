# Nitu's Crochet

Website for a handmade crochet business in Bangladesh. Customers browse products and send enquiries. There is no cart or checkout.

Stack: Next.js 16 (App Router, Cache Components) · TypeScript · Tailwind CSS v4 · Supabase (Postgres, Auth, Storage) · Lucide icons.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build (also type-checks; needs Supabase env vars)
npm run lint
```

## Supabase setup (one time)

1. Create a free project at https://supabase.com (pick a region near Bangladesh, e.g. Singapore or Mumbai).
2. **SQL Editor → New query**: paste and run `supabase/migrations/0001_initial_schema.sql`.
3. **SQL Editor → New query**: paste and run `supabase/migrations/0002_table_grants.sql` (table permissions), then `supabase/migrations/0003_enquiry_submission.sql` (the enquiry form's database function).
4. **SQL Editor → New query**: paste and run `supabase/seed.sql` (sample products).
5. **Project Settings → API Keys**: copy the project URL and the **publishable** key into `.env.local` (copy `.env.example` first). Never use the secret/service_role key here.
6. **Authentication → Sign In / Providers**: turn **off** "Allow new users to sign up".
7. **Authentication → Users → Add user**: create the admin account (email + strong password, "Auto Confirm User" on).
8. **SQL Editor**: make that user an admin:
   ```sql
   insert into public.admins (user_id, role)
   select id, 'owner' from auth.users where email = 'the-admin-email@example.com';
   ```
9. Restart `npm run dev`, then sign in at http://localhost:3000/admin/login.

## Where things live

| Path | What it does |
| --- | --- |
| `src/app/(site)/` | Public pages. `(site)` is a route group: it doesn't appear in URLs. |
| `src/app/admin/login/` | Admin sign-in page (outside the sign-in check). |
| `src/app/admin/(dashboard)/` | The dashboard: overview, products, photos, categories. Its `layout.tsx` checks the user is an admin. Each folder's `actions.ts` holds the Server Actions that change data. |
| `src/lib/data/admin.ts` | Dashboard reads (all products incl. hidden, counts). Never cached. |
| `src/lib/images/resize.ts` | Shrinks photos in the browser before upload. |
| `src/app/(site)/products/[slug]/actions.ts` | Enquiry form submission (validation, honeypot, saves via `submit_enquiry`). |
| `src/lib/notifications/` | New-enquiry notifications. Add a channel here when a method is chosen. |
| `src/lib/phone.ts` | Phone validation and WhatsApp number conversion. |
| `src/lib/theme.ts` | Morning/night theme: saved choice, no-flash `<head>` script, `setTheme()`. |
| `src/components/theme/ThemeToggle.tsx` | The sun/moon switch in both headers. |
| `src/components/scene/` | The countryside landscape (SVG) and its morning/night styles and animations. |
| `src/app/globals.css` | Design tokens: colours, fonts, shadows. |
| `src/components/` | Reusable UI, grouped by area. |
| `src/lib/site-config.ts` | Business name, tagline, contact links (all placeholders). |
| `src/lib/data/catalog.ts` | Storefront data access (cached Supabase queries). |
| `src/lib/auth.ts` | `requireAdmin()`: the check every admin page/action must call. |
| `src/lib/supabase/` | Supabase clients: `public` (visitors), `server` (signed-in admin), `proxy` (session refresh). |
| `src/proxy.ts` | Refreshes login sessions on `/admin` requests. |
| `supabase/` | Database schema, security rules (RLS), storage bucket, sample data. |

## Progress

- [x] Phase 1: storefront with mock data
- [x] Phase 2: Supabase (database, auth, storage, RLS). Run `node scripts/check-security.mjs` to re-check the security rules.
- [x] Phase 3: admin dashboard (products, photos, categories, visibility/featured switches)
- [x] Phase 4: enquiry system (form, `submit_enquiry` with rate limits, inbox, statuses, WhatsApp, pluggable notifications)
- [ ] Phase 5: testing and deployment
