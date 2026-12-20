# wantdeg.com: Stampet brands hub (+ wantd admin)

**wantdeg.com** is now the Stampet hub: living Wallet loyalty cards for many brands.
The old wantd jobs landing page was removed; the wantd admin still lives at `/admin`.

```
index.html                 hub: every brand (Stampet team sees all, owners see theirs), add a brand
app/                       shared UI (ui.css, core.js) and the pages below
  brand.html/.js/.css      /b/<brand>/        counter (scan, find, new card, today) + admin
  join.html/.js            /b/<brand>/join    customer sign-up with a 4-digit PIN
  char.html/.js            /c/<token>         customer character page: PIN, play, dress up, treats
brands/<brand>/            character.js (window.ST_CHAR), fonts/, img/ (icon, wordmark, strips)
stampet-backend/           stampet.sql + function/index.ts (not deployed by Docker)
admin/, config.js          wantd admin (unchanged) and the Supabase URL + publishable key
```

## Stampet setup (one time)

1. Supabase (wantd project) → SQL Editor → run `stampet-backend/stampet.sql`. It is safe to run again.
   Then run `stampet-backend/stampet-2-play.sql` (branches, friend invites, feeding, level-up ranks). Also safe to run again.
   It makes the `st_*` tables, adds Lil Kitchen (copying the old `lk_*` customers, staff and visits) and the Dara’s demo.
2. In the same editor, run the line at the bottom of that file with your email, to make yourself a Stampet admin.
3. Edge Functions → `smooth-task` → paste `stampet-backend/function/index.ts` → Deploy. Keep **Verify JWT** off.
   Secret `WALLETWALLET_API_KEY` must exist. `SITE_URL` is optional (default https://www.wantdeg.com).
4. Old Lil Kitchen cards: open a customer → **Sync card** (or Dashboard → Sync them) to add the new “Play with Semsem” link.

**New brand:** hub → New brand. It works at once with a simple blob character. For a real one, add
`brands/<brand>/character.js` and `brands/<brand>/img/` (icon.png 160², wordmark.png 1280×400, strip1..N.png 1125×432), then push.
Demo brands show “Demo by Stampet · not affiliated with …” on every public page.

`lilkitchen.wantdeg.com` keeps serving `/img/*` for cards already made and redirects everything else to `/b/lilkitchen/`.

## wantd (old landing, for reference)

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

