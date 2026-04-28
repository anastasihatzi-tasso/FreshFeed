# FreshFeed — Store Listing Copy

Paste-ready copy for Chrome Web Store, Firefox Add-ons, and Edge Add-ons submissions.

---

## Name (all stores)

```
FreshFeed — Reset your YouTube feed
```

---

## Short description / Summary

**Chrome (132 char limit):**
```
Hide YouTube's algorithm. Pick your topics, get a custom feed of fresh videos with no watch-history influence.
```

**Firefox (250 char limit):**
```
Tired of your YouTube feed? FreshFeed hides YouTube's algorithm and replaces your home with a custom feed built from topics YOU pick. No watch-history influence. No tracking. Free, one-click toggle, change topics any time.
```

**Edge (used in search results):**
```
Hide YouTube's algorithm. Pick your topics, get a custom feed of fresh videos with no watch-history influence. Free.
```

---

## Detailed description (long copy — adapt as needed)

```
Tired of your YouTube feed?

FreshFeed gives you back control. With one click, it hides YouTube's algorithmic home page and replaces it with a feed built from topics YOU pick — fetched without your watch history influencing what you see.

──────────────

WHAT IT DOES

• Hides your personalized YouTube home, "Watch it again", "Mixes for you", and the algorithmic recommendation grid
• Onboarding lets you pick 5+ topics from 50 categories — Cooking, History, Comedy, Music, Science, Tech, Gaming, Sports, and more
• Builds you a multi-row feed of videos in those topics, fetched without your YouTube cookies
• Infinite scroll — videos keep loading as you go
• Filter by upload date: Today, This week, This month, This year, or All time
• Edit your topics any time from the toolbar icon
• Slim banner at the top of YouTube so you always know Fresh Mode is on
• Toggle off any time — your normal YouTube returns instantly. Nothing was deleted.

──────────────

HOW IT WORKS

1. Install the extension. Click the FreshFeed icon in your browser toolbar.
2. Toggle "Fresh Mode" on.
3. Visit youtube.com. The first time, you'll be asked to pick 5+ topics from 50 categories.
4. Your custom Fresh Feed loads — rows of videos from your topics. Click anything to watch.

When you want your normal feed back, click the icon and toggle off. That's it.

──────────────

WHY IT EXISTS

YouTube's algorithm is good at one thing: keeping you on YouTube. That's not always what you want. Sometimes you want to discover new creators. Sometimes you're tired of seeing the same channels again and again. Sometimes you just want a fresh start without deleting your account.

FreshFeed gives you that without breaking anything. Your subscriptions, history, playlists, and likes stay exactly where they are. The algorithm just isn't running the show anymore.

──────────────

PRIVACY

We don't collect data. We don't track. We don't run analytics.

Everything happens locally in your browser. The only thing FreshFeed stores is your toggle state, your selected topics, and your date-filter choice — all in your browser's local storage. None of it ever leaves your device.

When fetching videos for your topics, we send requests to YouTube WITHOUT your login cookies. YouTube treats those requests as from a logged-out visitor, so what comes back isn't influenced by your watch history.

──────────────

PERMISSIONS EXPLAINED

• "Read and change data on youtube.com" — we inject the topic feed UI and fetch search results, all on YouTube only. We don't touch any other site.
• "Storage" — saves your topic preferences and toggle state locally.

──────────────

This extension is free, open-source, and built by one person who got tired of their own YouTube feed.

Website: https://freshfeed.app
Privacy policy: https://freshfeed.app/privacy.html

Questions, feedback, or bugs? Email hello@freshfeed.app
```

---

## Categories / Tags

**Chrome category:** Productivity
**Firefox categories:** Productivity, Search Tools
**Edge category:** Productivity

**Tags (Firefox supports them):**
youtube, algorithm, productivity, privacy, focus, doomscrolling, attention, distraction, watch-history, recommendations

---

## Single purpose statement (Chrome requires this)

```
FreshFeed replaces YouTube's algorithmic home feed with a custom feed of videos from topics the user picks. The extension hides personalization elements on YouTube and fetches search results for chosen topics without the user's session cookies, then renders them as a multi-row feed on the YouTube home page.
```

---

## Permission justifications (Chrome requires these)

**storage**:
```
Used to save the user's Fresh Mode toggle state, their selected topic preferences, and their date-filter choice. All data stays in chrome.storage.local on the user's device and is never transmitted.
```

**host_permissions for *://*.youtube.com/*** :
```
Required to (1) inject the topic-based feed UI into the YouTube home page, (2) hide YouTube's personalized recommendation elements via CSS, and (3) fetch YouTube search results without the user's session cookies so we can show truly non-personalized topic results. All data flow stays between the user's browser and YouTube.com.
```

**tabs** (if used):
```
Used only to reload existing YouTube tabs when the user toggles Fresh Mode on or off, so the change takes effect immediately without a manual refresh.
```

---

## Data usage declaration (Chrome submission form)

For each category, the answer is **No**:
- Personally identifiable information: No
- Health information: No
- Financial information: No
- Authentication information: No
- Personal communications: No
- Location: No
- Web history: No
- User activity: No
- Website content: No

**I certify that:**
- I do not sell user data to third parties: ☑
- I do not use data for purposes unrelated to my single purpose: ☑
- I do not use data to determine creditworthiness or for lending: ☑

---

## Privacy policy URL (all stores)

```
https://freshfeed.app/privacy.html
```

---

## Screenshots needed (all 1280x800 PNG)

The 3 already in `store-assets/`:
- `screenshot-1-1280x800.png` — Onboarding ("Pick your topics")
- `screenshot-2-1280x800.png` — Fresh Feed loaded with multiple rows
- `screenshot-3-1280x800.png` — Date filter / toggle interaction

If you want to regenerate these to match v0.9.0 exactly, take new screenshots from your real Chrome with the extension running and crop to 1280x800.

---

## Promo tiles (Chrome)

Already in `store-assets/`:
- `promo-tile-small-440x280.png` (required)
- `promo-tile-large-920x680.png` (optional but recommended)
- `promo-tile-marquee-1400x560.png` (optional, for the featured spot)

---

## Support email

```
hello@freshfeed.app
```

(Set up email forwarding for this address through your domain registrar — most provide free forwarding to your real email.)
