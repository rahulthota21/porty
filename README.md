# Thota Rahul — Portfolio

A personal portfolio for backend engineering, AI systems and published research: project case studies, publications, an experience timeline, a personal "Beyond work" page, a contact form and a private content editor. Every text and image on the site is stored in Supabase and edited from the private portal.

Live at **https://rahulthota.dev**.

## Tech stack

- React 19, TypeScript, Tailwind CSS 4
- TanStack Start and TanStack Router on Vite (server-rendered, with server functions)
- Supabase: Postgres with row-level security, Auth (password + authenticator app) and Storage
- Resend for the contact notification email
- Nitro with the `vercel` preset for the production build

This is a server-rendered app, not a static single-page app. It has no `index.html`, and it needs no `vercel.json` rewrite: the build tells Vercel to send every path that is not a static file to the server function, so direct visits and refreshes work on every route.

## Run locally

Requires Node.js 24 (22.12 or newer also works) and npm.

```sh
git clone <your-repo-url>
cd <repo>
npm install
cp .env.example .env   # then fill in the values below
npm run dev            # http://localhost:8080
```

## Environment variables

| Variable                     | Where it is used                                          | Required  |
| ---------------------------- | --------------------------------------------------------- | --------- |
| `VITE_SUPABASE_URL`          | Browser: Supabase project URL                             | yes       |
| `VITE_SUPABASE_ANON_KEY`     | Browser: Supabase anon key                                | yes       |
| `SUPABASE_URL`               | Server: Supabase project URL                              | yes       |
| `SUPABASE_ANON_KEY`          | Server: anon key used with authenticated requests        | yes       |
| `SUPABASE_SERVICE_ROLE_KEY`  | Server only: reads the closed settings tables             | yes       |
| `CRON_SECRET`                | Server/Edge Functions: authenticates scheduled requests  | for cron  |
| `RESEND_API_KEY`             | Server only: sends the contact notification email         | for email |
| `CONTACT_FROM_EMAIL`         | Server only: sender, e.g. `Portfolio <hello@rahulthota.dev>` | optional |
| `CONTACT_TO_EMAIL`           | Server only: recipient of the notification                | optional  |

Supabase values are found in the Supabase dashboard (Settings → API); the Resend key is in the Resend dashboard (API Keys). Never give the service-role key, cron secret or Resend key a `VITE_` prefix: `VITE_` values are sent to the browser.

Without `CONTACT_FROM_EMAIL` the email is sent from Resend's shared test sender, which only delivers to the address that owns the Resend account. Verify a domain in Resend and set `CONTACT_FROM_EMAIL` to send from your own address.

## Contact notifications

Each contact message is saved to the `messages` table first. The server then emails it (name, email, company and message, with reply-to set to the sender) through Resend and records `notified_at`. If the email fails or takes longer than five seconds, the failure is logged and the form still reports success: the message is already in the inbox.

## Checks

```sh
npm run test
npm run lint
npm run build
```

Outside Vercel, `npm run build` produces a Node server in `dist/`; start it with `node dist/server/index.mjs` (with the environment variables set) to try the production build locally.

## Deploy on Vercel

1. Push the repository to GitHub and import it in Vercel (**Add New → Project**).
2. Use these build settings:

   | Setting          | Value                  |
   | ---------------- | ---------------------- |
   | Framework Preset | **Other**              |
   | Build Command    | `npm run build`        |
   | Output Directory | leave empty (default)  |
   | Install Command  | `npm install`          |
   | Node.js Version  | 24.x                   |

   `vite.config.ts` selects Nitro's `vercel` preset when Vercel sets its `VERCEL` build variable. Nitro writes Vercel's Build Output format to `.vercel/output` (static files plus one server function); leave the Output Directory blank so Vercel detects it. Do not select a TanStack framework adapter or set `dist` as the output directory. No `vercel.json` is needed.

3. Add all required environment variables above under **Settings → Environment Variables** for Production and Preview, including `CRON_SECRET` when scheduled endpoints are used. The `VITE_` values are read at build time, so redeploy after changing them.
4. Deploy, then add `rahulthota.dev` under **Settings → Domains**.
5. In Supabase, set **Authentication → URL Configuration → Site URL** to `https://rahulthota.dev`.

After the first deploy, open a deep link directly (for example `/work` and the private portal's sign-in page) and refresh it to confirm the server answers every route.

## Database

The schema, access policies and seed content live in `supabase/migrations/`. Apply them to a new Supabase project with the Supabase CLI (`supabase db push`). The private portal only admits accounts listed in the `admin_users` table with a verified authenticator-app session; this is enforced by database policies, not by the frontend.
