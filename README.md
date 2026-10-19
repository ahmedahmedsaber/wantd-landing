# wantd landing page

A static, two-sided early-access page (candidates + companies), English/Arabic, that saves sign-ups to a Supabase database. No build step: it's plain HTML/CSS/JS.

```
index.html     page + English copy
styles.css     brand styles (RTL-aware)
app.js         Arabic copy, language toggle, validation, saving to Supabase
config.js      your Supabase URL + public key  ← the only file you must edit
supabase.sql   creates the sign-ups table and locks it down
assets/        favicon + share image
```

## 1. Set up the database (≈5 min, free)

1. Create a project at https://supabase.com (pick the **Frankfurt / eu-central** region, the closest to Egypt).
2. Open **SQL Editor → New query**, paste everything from `supabase.sql`, and click **Run**.
3. Open **Project Settings → API** (or **API Keys**) and copy:
   - the **Project URL**
   - the **anon** / **publishable** key (NOT the `service_role` / secret key)
4. Paste both into `config.js`.

The public key is safe to ship in the page. The table's security rules let visitors **add** a sign-up and nothing else: they can't read, edit or delete anyone's data.

## 2. See your sign-ups

Supabase → **Table Editor**:
- `signups`: everything
- `candidate_signups` / `employer_signups`: tidy views, newest first

Use **Export → CSV** to pull them into Google Sheets. Each row also records `lang` and the `utm_source` / `utm_campaign` from the link the person came in on.

## 3. Put it online (Railway)

The repo includes a `Dockerfile` + `Caddyfile`: Railway builds a tiny Caddy web server that serves the page on Railway's `$PORT`.

1. Railway → **New Project → Deploy from GitHub repo** → pick this repo. It detects the Dockerfile automatically; no settings needed.
2. When it's deployed: service → **Settings → Networking → Generate Domain** to get a test URL. Check the page loads.
3. **Custom domain:** same screen → **+ Custom Domain** → enter your domain (e.g. `wantd.app`, and/or `www.wantd.app`). Railway shows a DNS record:
   - for `www`: a **CNAME** pointing to the `…up.railway.app` target it gives you
   - for the bare domain: a **CNAME/ALIAS** at the root (supported by Cloudflare, Namecheap "ALIAS", etc.). If your registrar can't do that, use `www` and forward the bare domain to it.
   - also add the **TXT** verification record if Railway shows one.
   Add the records at your domain registrar. HTTPS is issued automatically once DNS resolves (minutes to a couple of hours).

Every `git push` to `main` redeploys automatically.

To run the production server locally: `docker build -t wantd . && docker run -p 8080:8080 wantd`.

After it's live, change `og:image` in `index.html` to the full URL (e.g. `https://wantd.app/assets/og.png`) so link previews on WhatsApp and Instagram show the logo.

## Tracking Instagram

Add UTM tags to every link you post, e.g.

```
https://yourdomain.com/?utm_source=instagram&utm_campaign=claw_machine
https://yourdomain.com/?lang=ar&utm_source=instagram&utm_campaign=funnel_employers
```

`?lang=ar` opens the page in Arabic. Without it, the page follows the visitor's phone language and remembers their choice.

## Test locally

```
cd "Landing Page"
python3 -m http.server 8000
```
Open http://localhost:8000. Until `config.js` is filled in, submitting a form shows "Sign-ups aren't connected yet". That's expected.

## Notes

- Phone numbers must be Egyptian mobiles (`010/011/012/015` + 8 digits). `+20…`, spaces and Arabic digits are cleaned up automatically. The database enforces the same rule.
- Each phone number can sign up once per side. A repeat sign-up just shows the success screen again.
- A hidden "honeypot" field quietly drops most spam bots.
- To use a different database later, replace the `submitSignup()` function in `app.js`. Nothing else needs to change.
