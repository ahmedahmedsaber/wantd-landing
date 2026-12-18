# wantd landing page + admin

Early-access site for wantd, in English and Arabic.
- **The form** has two tabs, **I'm hiring** and **I want to work**, and the page follows whichever is selected.
- **Invites:** everyone gets an invite link and code. When 5 people join through it, they unlock **3 months of wantd Pro**.
- **"My invites"** shows each person their progress and who joined.
- **Analytics** run on wantd's own Supabase database (no third-party trackers).
- **The admin dashboard** at **`/admin`** shows analytics, a live view and an Areas table (visitors, sign-ups and conversion by city, invites by place), time-of-day insights by exact hour (Cairo time), and lets you edit everything.

```
index.html, styles.css, app.js     the public page (+ anonymous analytics tracker in app.js)
admin/                             the dashboard (sign-in, overview, live, map, sign-ups, referrals, visitors, activity, settings)
config.js                          Supabase URL + publishable key (used by both)
supabase.sql                       tables, security, dashboard queries: run in Supabase SQL Editor
supabase/functions/signup/index.ts the public API: sign-ups, invite emails, "my invites", tracking
assets/                            favicon, share image, email logo
```

## How it fits together

```
visitor ──▶ page ──track (every 15 s while open)──▶ Edge Function ──▶ visitors / sessions / events
                 ──sign up─────────────────────────▶ Edge Function ──▶ signups  ──▶ Resend emails
you     ──▶ /admin ──(Supabase login, admins only)──▶ tables + admin_* queries
```

- **Visitors**: one anonymous random ID per browser = a "unique visitor". A **session** ends after 30 minutes idle. **Live** = active in the last 45 seconds.
- **Area**: on each visit, the function looks up an approximate city from the visitor's network (ipwho.is by default; set `IPINFO_TOKEN` to use ipinfo.io instead). IP addresses are **not** stored.
- **Activity tracked**: page views, tab switches, language changes, form started, form errors, sign-ups, link shares (WhatsApp/copy/share sheet), Pro clicks, FAQ opens, sections seen, scroll depth, "My invites" and "send me my link" requests.
- **Invites**: the public **code** (`?ref=K7QX2MP`) is for sharing. A separate private **token** (`?me=…`, emailed only to the owner) shows progress and who joined.

## Setup / upgrade (in this order)

1. **Database**: Supabase → SQL Editor → paste all of `supabase.sql` → Run. It's safe to re-run, and it never deletes sign-ups.
2. **Function**: Supabase → Edge Functions → `signup` → replace the code with `supabase/functions/signup/index.ts` → Deploy. Keep **"Enforce JWT verification" OFF**.
   Secrets: `RESEND_API_KEY`, `EMAIL_FROM` (`wantd <hello@www.wantdeg.com>`), `SITE_URL` (`https://www.wantdeg.com`), and optionally `IPINFO_TOKEN`.
3. **Your admin login**:
   - Supabase → Authentication → Users → **Add user** → your email + a password (tick *Auto confirm*).
   - `ahmedjnr14@gmail.com` is already in the `admins` table. Add more people from the dashboard's **Settings** tab.
   - Recommended: Authentication → Sign In / Providers → turn **off "Allow new users to sign up"**. Admin access is granted only through the `admins` table anyway.
4. **Push** to GitHub. Railway redeploys automatically.
5. Open **`https://www.wantdeg.com/admin`** and sign in.

## Your own visits

The dashboard marks the browser you use it in as "don't count me". On your phone, open `www.wantdeg.com/?notrack=1` once (`?notrack=0` undoes it). You can also flip it in **Settings**.

## Links for Instagram

```
https://www.wantdeg.com/?utm_source=instagram&utm_campaign=claw_machine
https://www.wantdeg.com/?for=hire&utm_source=instagram&utm_campaign=funnel   ← opens on "I'm hiring"
https://www.wantdeg.com/?lang=ar                                             ← opens in Arabic
```

The dashboard groups visitors and sign-ups by `utm_source` and `utm_campaign`, so tag every post.

## Notes

- Phone numbers must be Egyptian mobiles (`010/011/012/015` + 8 digits). Each number can sign up once per tab.
- "Email me my link" sends at most one email per sign-up every 10 minutes, and gives the same answer whether or not the email exists.
- CVs are not collected on the waitlist. Candidates add them in the app later. The old `cv_path` column stays but is unused.
- Settings → *Delete old analytics* removes visitors, sessions and events before a date. Sign-ups are never touched.

## Live

- Site: https://www.wantdeg.com (Railway custom domain; DNS at Vondera)
- `wantdeg.com` → `www` via ForwardDomain.net (A `@` 167.172.5.31 + TXT `fwd` `forward-domain=https://www.wantdeg.com`)
- Admin: https://www.wantdeg.com/admin

## Brand sites (`<brand>.wantdeg.com`)

Each folder in `brands/` is served on its own subdomain: `brands/lilkitchen/` → `lilkitchen.wantdeg.com`.
The Caddyfile routes any `*.wantdeg.com` host (except `www`) to `/srv/brands/<first label>`, and allows the
camera only there (for QR scanning). `brands/*/supabase/` holds setup files and is never deployed.

### Lil Kitchen (Semsem wallet cards) — one-time setup

Lil Kitchen uses the **same Supabase project as wantd**. Its tables are all `lk_*` and closed to
anyone not in `lk_members`, so wantd and Lil Kitchen data stay apart.

1. **SQL Editor**: run `supabase.sql` (wantd), then `brands/lilkitchen/supabase/schema.sql`.
2. **Authentication → Users → Add user** (your email + password, tick *Auto confirm*), then run the
   "FIRST ADMIN" lines at the bottom of `schema.sql` with your email.
3. **Edge Functions → Deploy a new function** named `lil`, paste `brands/lilkitchen/supabase/function-lil/index.ts`,
   and turn **off** "Verify JWT" (the function checks sign-in itself; the join page must work signed out).
4. **Edge Functions → Secrets**: `WALLETWALLET_API_KEY` = a fresh WalletWallet key,
   `LIL_SITE_URL` = `https://lilkitchen.wantdeg.com`.
5. **Railway → service → Settings → Networking → Custom domain**: add `lilkitchen.wantdeg.com`.
   At Vondera DNS add the CNAME Railway shows (`lilkitchen` → `…up.railway.app`).
6. **Menu, dashboard, Foodics**: run `brands/lilkitchen/supabase/schema-2-menu.sql`, then redeploy the function.
   Foodics (optional): once Foodics gives a developer app, add secrets `FOODICS_CLIENT_ID`, `FOODICS_CLIENT_SECRET`
   (and `FOODICS_ENV=live` for production), then press Connect in the admin's Foodics tab.
7. If the Supabase project is ever recreated, put the new URL and publishable key in **both**
   `config.js` and `brands/lilkitchen/config.js`.

Pages: `/` staff + admin (sign in with username or email), `/join/` customer self sign-up (print the
poster from the admin "Join poster" tab).
