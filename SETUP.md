# Setup — finishing the deploy

The code is done and already build-tested. What's left needs your own
accounts (Vercel, Supabase, Resend), so these are steps for you to run.
No GitHub involved anywhere — Vercel deploys straight from this folder.

## 0. Install dependencies

```bash
cd Desktop/portfolio
npm install
```

## 1. Supabase (content + contact-form storage)

You already have a Supabase account/project on the free tier -- this adds
a **second** free project (the free plan allows 2), so your existing one
is untouched.

1. https://supabase.com/dashboard/new -> create a new project (any name,
   e.g. "portfolio"). Note the database password somewhere safe.
2. Once it's ready: **Project Settings -> API**. Copy three values:
   - `Project URL` -> this is `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key -> this is `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key -> this is `SUPABASE_SERVICE_ROLE_KEY` (keep this
     one secret -- it bypasses all security rules; never put it in
     `NEXT_PUBLIC_*`, never commit it, never share it)
3. **SQL Editor -> New query** -> paste the entire contents of
   `supabase/schema.sql` from this folder -> Run. This creates the
   `messages`, `projects`, `experience` and `skills` tables and seeds the
   last three with your real resume content, so the site works
   immediately.
4. To edit your projects/experience/skills later: **Table Editor** in the
   Supabase dashboard -> open the table -> edit rows directly. The site
   re-reads this at most once an hour (no redeploy needed).
5. To read contact-form submissions: **Table Editor -> messages**.

## 2. Resend (real email from the contact form)

Free tier: 3,000 emails/month, no card required.

1. https://resend.com -> sign up.
2. **API Keys** -> create one -> this is `RESEND_API_KEY`.
3. Until you verify your own domain with Resend (optional, under
   **Domains** in their dashboard), leave `CONTACT_FROM_EMAIL` as
   `onboarding@resend.dev` -- Resend's shared test sender, works
   immediately with no setup. Once you verify a real domain there,
   switch it to something like `hello@yourdomain.com`.
4. `CONTACT_TO_EMAIL` is just your own inbox -- defaults to
   `amiya2607@gmail.com` if left unset.

## 3. Vercel (hosting + the backend)

```bash
npm i -g vercel
vercel login
cd Desktop/portfolio
vercel link       # creates a new Vercel project from this folder; pick "no" if it asks to link to an existing one unless you want to reuse one
```

Add the environment variables (repeat `vercel env add <NAME> production`
for each, pasting the matching value from steps 1-2 when prompted):

```bash
vercel env add NEXT_PUBLIC_SUPABASE_URL production
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY production
vercel env add SUPABASE_SERVICE_ROLE_KEY production
vercel env add RESEND_API_KEY production
vercel env add CONTACT_TO_EMAIL production
vercel env add CONTACT_FROM_EMAIL production
vercel env add NEXT_PUBLIC_SITE_URL production   # e.g. https://amiyasoni.dev -- or your vercel.app URL for now
```

Then deploy:

```bash
vercel --prod
```

Every time you change the code, running `vercel --prod` again from this
folder redeploys it -- there's no GitHub step at any point.

## 4. Your domain, once you buy one

**Vercel Dashboard -> your project -> Settings -> Domains** -> add the
domain -> follow the DNS records it gives you (added at whichever
registrar you buy it from). Then update `NEXT_PUBLIC_SITE_URL` (step 3)
to the real domain and redeploy, so SEO tags, the sitemap and the JSON-LD
all point at the right URL.

## What you get once this is done

- A real, working contact form that emails you.
- Visitor analytics in the Vercel dashboard (Analytics tab) -- already
  wired in, needs nothing from you.
- Content (projects/experience/skills) editable from Supabase's table
  editor, no code or redeploy.
- `/llms.txt`, `/robots.txt` and `/sitemap.xml` already live, with a
  Person JSON-LD block in every page's `<head>` -- the SEO/GEO half of
  this is done and ships with the first deploy, no extra setup.
