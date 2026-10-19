# wantd landing page

Early-access page for wantd, in English and Arabic. One form with two tabs, **I'm hiring** and **I want to work**, and the whole page follows the selected tab. Everyone who signs up gets a personal invite link. When 5 people join through it, they unlock **3 months of wantd Pro free**. Sign-ups, CVs and referrals are stored in Supabase, and branded emails are sent with Resend.

```
index.html                         page + English copy
styles.css                         brand styles, Pro look (RTL-aware)
app.js                             Arabic copy, tabs, validation, invite link + progress
config.js                          Supabase URL + publishable key
supabase.sql                       table, referral counting, CV bucket, security
supabase/functions/signup/index.ts the server: saves sign-ups, CVs, sends emails
assets/                            favicon, share image, email logo
```

## How it works

```
form ──POST──▶ Edge Function "signup" ──▶ signups table (+ CV to private "cvs" bucket)
                      │                         
                      ├──▶ Resend: welcome email with invite link + Pro progress
                      └──▶ Resend: referrer gets "3 of 5 joined" / "Pro unlocked" email
page  ──GET ?code=──▶ Edge Function ──▶ { count, goal, unlocked }   (live progress)
```

- Invite links look like `https://yourdomain.com/?ref=K7QX2MP`. Visiting one shows "A friend invited you" on the form.
- The emails include a "Track your progress" link (`/?me=K7QX2MP`) that opens the progress view on any device.
- A referral counts once per person (by phone number), and Pro unlocks at 5.
- The public key can't touch the table directly. All reads and writes go through the function.

## 1. Database (Supabase → SQL Editor)

Paste all of `supabase.sql` and **Run**. It's safe to re-run, and it upgrades the existing table without losing sign-ups.

## 2. Emails (Resend)

1. Sign up at https://resend.com → **Domains → Add domain** → your domain. Add the DNS records it shows at your registrar and wait for **Verified**.
   Until it's verified, Resend can only send to your own Resend login email, from `onboarding@resend.dev`.
2. **API Keys → Create** → copy the `re_…` key.

## 3. The signup function (Supabase dashboard)

1. **Edge Functions → Deploy a new function → Via Editor**.
2. Name it exactly `signup`, paste all of `supabase/functions/signup/index.ts`, and click **Deploy**.
3. Open the function → **Details / Settings** → turn **OFF "Enforce JWT verification"** (visitors aren't logged in) → Save.
4. **Edge Functions → Secrets** → add:

   | Name | Value |
   |---|---|
   | `RESEND_API_KEY` | `re_…` |
   | `EMAIL_FROM` | `wantd <hello@yourdomain.com>` (a verified Resend domain) |
   | `SITE_URL` | `https://yourdomain.com` (or the Railway URL until the domain is ready) |

`SITE_URL` is used for the invite links and the logo in emails, so set it to the live address.

(CLI alternative: `supabase functions deploy signup --project-ref kbdvwmitedbxyijqyzxi`. `supabase/config.toml` already turns JWT verification off.)

## 4. See sign-ups

Supabase → **Table Editor**:
- `candidate_signups` / `employer_signups`: tidy views, newest first, with each person's `referrals` count and `pro_unlocked_at`
- `referral_leaderboard`: who's bringing in the most people
- CVs: **Storage → cvs → {ref_code}/…** (private). The path is in the `cv_path` column.

Use **Export → CSV** to pull any of these into Google Sheets.

## 5. Hosting (Railway)

Railway builds the `Dockerfile` (a small Caddy web server) on every push to `main`. Add your domain under **Settings → Networking → Custom Domain**, then add the CNAME/TXT records it shows at your registrar.

After the domain is live, set `og:image` in `index.html` to the full URL (`https://yourdomain.com/assets/og.png`) so WhatsApp and Instagram previews show the logo.

## Links for Instagram

```
https://yourdomain.com/?utm_source=instagram&utm_campaign=claw_machine
https://yourdomain.com/?for=hire&utm_source=instagram&utm_campaign=funnel   ← opens on "I'm hiring"
https://yourdomain.com/?lang=ar                                             ← opens in Arabic
```

## Test locally

```
cd "Landing Page"
python3 -m http.server 8000
```

Open http://localhost:8000. Sign-ups go to the real Supabase function, so delete any test rows afterwards.

## Notes

- Phone numbers must be Egyptian mobiles (`010/011/012/015` + 8 digits). `+20…`, spaces and Arabic digits are cleaned up automatically.
- Each phone number signs up once per tab. Signing up again shows the same invite link and doesn't send another email.
- CVs: PDF or Word, up to 5 MB, optional. They're checked in the browser and again on the server.
- A hidden "honeypot" field quietly drops most spam bots.
