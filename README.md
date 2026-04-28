# FreshFeed — Launch Playbook

You are at v0.9.0. The extension works. The website is built. This guide takes you from "I have a folder" to "people can install FreshFeed."

---

## Project structure

```
freshfeed/
├── extension/             # The browser extension (load this folder unpacked, or zip it for stores)
├── website/               # The landing page (deploy this folder to Netlify)
│   ├── index.html
│   ├── privacy.html
│   └── terms.html
├── store-assets/          # Promo tiles, screenshots, store icons (upload these to store dashboards)
└── README.md              # This file
```

The current packaged extension zip is `freshfeed-extension-v0.9.0.zip` in your downloads — that's the file you upload to the Chrome Web Store, Firefox Add-ons, and Edge Add-ons.

---

## Step 1: Deploy the website to Netlify (~10 minutes, free)

Netlify gives you free hosting + a free `.netlify.app` URL instantly, and lets you connect your custom `freshfeed.app` domain afterward.

1. Go to **netlify.com** and sign up (free, can use Google/GitHub login)
2. On the Netlify dashboard, click **Add new site → Deploy manually**
3. **Drag and drop the entire `website/` folder** onto the upload area
4. Netlify will deploy it within ~30 seconds. You'll get a URL like `silly-fox-12345.netlify.app`
5. Click that URL — your site is live.

### Connect freshfeed.app

1. In Netlify, click your new site → **Site settings → Domain management → Add custom domain**
2. Enter `freshfeed.app` → it'll tell you to verify ownership
3. Netlify gives you DNS records (typically 4 nameservers OR an A record + CNAME)
4. Go to your domain registrar (wherever you bought freshfeed.app — GoDaddy, Namecheap, Porkbun, etc.)
5. In your registrar's DNS settings, paste the values Netlify gave you
6. Wait 10 min — 24 hours for DNS to propagate. Most often it's <1 hour.
7. Netlify auto-provisions an HTTPS certificate. Done.

### Set up the early-access form (optional but nice)

The landing page has an early-access email form already wired for Netlify Forms.

1. Netlify dashboard → your site → **Forms**
2. You'll see a form named `early-access` once someone submits the first time
3. Click **Form notifications → Add notification → Email notification**
4. Enter your email. Done — every signup will email you.

---

## Step 2: Push to GitHub

If you want a public repo to link from the Chrome Web Store listing (improves trust score with reviewers):

```bash
cd /path/to/freshfeed
git init
git add .
git commit -m "Initial commit: FreshFeed v0.9.0"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/freshfeed.git
git push -u origin main
```

Add a one-line `.gitignore`:
```
.DS_Store
```

---

## Step 3: Submit to Firefox Add-ons (free, fastest review — ~1-3 days)

Firefox is your fastest path to a real install link.

1. Go to **addons.mozilla.org/developers** and create a free account
2. Click **Submit a New Add-on**
3. Choose **On this site** (means hosted on AMO, gets reviewed)
4. **Upload `freshfeed-extension-v0.9.0.zip`**
5. Mozilla's automated checker will flag any issues (none expected with our code)
6. Fill out the listing:
   - **Name:** FreshFeed — Reset your YouTube feed
   - **Summary** (250 chars max): Hide YouTube's algorithm. Pick your topics, get a custom feed of fresh videos with no watch-history influence. Free, private, one-click toggle.
   - **Description:** Use the long copy from `STORE-LISTING-COPY.md`
   - **Categories:** Productivity, Search Tools
   - **Tags:** youtube, algorithm, focus, productivity, privacy
   - **Source code link:** Your GitHub repo (optional)
   - **Privacy policy URL:** `https://freshfeed.app/privacy.html`
7. **Upload screenshots:** the 3 files in `store-assets/screenshot-*-1280x800.png`
8. **Upload icon:** `store-assets/store-icon-128.png`
9. Submit for review

Mozilla reviews most extensions within 24-72 hours. You'll get an email when approved with the install link.

---

## Step 4: Submit to Chrome Web Store ($5 one-time fee, review in 1-7 days)

Covers Chrome, Brave, Opera, Vivaldi, and many other Chromium browsers.

1. Go to **chrome.google.com/webstore/devconsole**
2. Sign in with a Google account
3. Pay the **$5 one-time developer registration fee**
4. Click **New item**
5. **Upload `freshfeed-extension-v0.9.0.zip`**
6. Fill out the listing:
   - **Title:** FreshFeed — Reset your YouTube feed
   - **Short description** (132 chars): Hide YouTube's algorithm. Pick your topics, get a custom feed of fresh videos with no watch-history influence.
   - **Detailed description:** Long copy from `STORE-LISTING-COPY.md`
   - **Category:** Productivity
   - **Language:** English
7. **Privacy practices** tab:
   - Single purpose: "Replace YouTube's algorithmic home feed with a topic-based feed selected by the user"
   - Permission justifications:
     - `storage`: "Save the user's selected topics and Fresh Mode toggle state locally"
     - `tabs`: "Reload YouTube tabs so changes take effect immediately"
     - `host_permissions` for youtube.com: "Inject the topic-based feed UI on YouTube and fetch search results without the user's session cookies"
   - Data usage: declare you do NOT collect or transmit any user data
   - Privacy policy URL: `https://freshfeed.app/privacy.html`
8. **Store listing** tab: upload all promo tiles + screenshots from `store-assets/`
9. Submit for review

Reviews typically take 3-7 days. First-time submissions sometimes get extra scrutiny.

---

## Step 5: Submit to Microsoft Edge Add-ons (free, ~1 week review)

1. Go to **partner.microsoft.com/dashboard/microsoftedge**
2. Sign up as a developer (free)
3. Create a new extension submission
4. Upload `freshfeed-extension-v0.9.0.zip`
5. Fill out same metadata as Chrome submission (most fields can be copy-pasted)
6. Submit. Edge typically takes ~7 days.

---

## Step 6: Once approvals come in — update the website

The landing page has 6 download cards (Chrome, Firefox, Edge, Brave, Opera, Safari). Right now their `href` attributes are placeholders. Once you have store URLs, update them:

1. Open `website/index.html` in any text editor
2. Search for `href="#"` inside the download grid (around line 1100-1170)
3. Replace each placeholder with the real store URL:
   - Chrome: `https://chromewebstore.google.com/detail/YOUR-ID`
   - Firefox: `https://addons.mozilla.org/firefox/addon/freshfeed/`
   - Edge: `https://microsoftedge.microsoft.com/addons/detail/YOUR-ID`
   - Brave/Opera/Vivaldi: same Chrome URL works for all of them
4. Re-deploy: drag-and-drop the updated `website/` folder onto the same Netlify site (it overwrites)

---

## Things to know

**Updates after the first submit.** When you push a new version (say v0.9.1), you upload the new zip to each store and re-submit. Reviews are usually faster on updates.

**Auto-update.** Once published, all three stores auto-deliver updates to existing users. Users don't have to do anything.

**Data the extension stores.** All of it is local in `chrome.storage.local`:
- `freshMode` (boolean): is Fresh Mode toggled on
- `userTopics` (array): which topic IDs the user picked
- `dateFilter` (string): which date filter is active

Nothing leaves the user's machine. The privacy policy at `website/privacy.html` reflects this accurately.

**If you want to grow.** Once it's live, post on r/youtube, r/InternetIsBeautiful, r/chromeextensions, Hacker News, ProductHunt. The pitch writes itself: "I built a thing because I was tired of my YouTube feed."

---

## Honest summary

You built a real product. v0.9.0 is genuinely shippable. The submit process feels bureaucratic but it's straightforward — fill out forms, upload files, wait. The work was the building.

Ship it.
