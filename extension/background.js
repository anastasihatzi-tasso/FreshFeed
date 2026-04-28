// ─── FreshFeed background service worker ───
// Fetches YouTube search results (cookie-less) with continuation token support
// for infinite scroll. Each search returns videos + a continuation token that
// can be used to fetch the next batch.

const CACHE_TTL_MS = 10 * 60 * 1000;
const initialCache = new Map(); // term → { at, videos, continuation, apiKey, clientVersion }

chrome.runtime.onInstalled.addListener(async () => {
  const data = await chrome.storage.local.get("freshMode");
  const initial = data.freshMode === undefined ? false : data.freshMode;
  await chrome.storage.local.set({ freshMode: initial });
  updateBadge(initial);
});

chrome.runtime.onStartup.addListener(async () => {
  const data = await chrome.storage.local.get("freshMode");
  updateBadge(!!data.freshMode);
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== "local") return;
  if (changes.freshMode) updateBadge(!!changes.freshMode.newValue);
});

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg && msg.type === "FETCH_CATEGORIES") {
    fetchCategories(msg.terms || [], msg.dateFilter)
      .then((data) => sendResponse({ ok: true, ...data }))
      .catch((err) => {
        console.error("[FreshFeed BG] fetchCategories failed:", err);
        sendResponse({ ok: false, error: String(err && err.message || err) });
      });
    return true;
  }
  if (msg && msg.type === "FETCH_MORE") {
    fetchMoreForTerm(msg.term, msg.dateFilter)
      .then((data) => sendResponse({ ok: true, ...data }))
      .catch((err) => {
        console.error("[FreshFeed BG] fetchMore failed:", err);
        sendResponse({ ok: false, error: String(err && err.message || err) });
      });
    return true;
  }
  if (msg && msg.type === "RELOAD_YT_TABS") {
    chrome.tabs.query({ url: "*://*.youtube.com/*" }, (tabs) => {
      tabs.forEach((t) => chrome.tabs.reload(t.id));
    });
    sendResponse({ ok: true });
    return true;
  }
});

async function fetchCategories(terms, dateFilter) {
  if (!terms || terms.length === 0) return { categories: [] };

  const results = [];
  for (let i = 0; i < terms.length; i++) {
    const term = terms[i];
    // Cache key includes the filter so switching filters re-fetches correctly
    const cacheKey = `${term}::${dateFilter || "all"}`;
    const cached = initialCache.get(cacheKey);
    if (cached && Date.now() - cached.at < CACHE_TTL_MS) {
      results.push({ term, videos: cached.videos, hasMore: !!cached.continuation });
      continue;
    }
    try {
      const result = await fetchInitialSearch(term, dateFilter);
      initialCache.set(cacheKey, {
        at: Date.now(),
        videos: result.videos,
        continuation: result.continuation,
        apiKey: result.apiKey,
        clientVersion: result.clientVersion,
        dateFilter: dateFilter || "all"
      });
      results.push({ term, videos: result.videos, hasMore: !!result.continuation });
      console.log(`[FreshFeed BG] "${term}" [${dateFilter || "all"}]: ${result.videos.length} videos, hasMore=${!!result.continuation}`);
    } catch (err) {
      console.error(`[FreshFeed BG] search "${term}" failed:`, err);
      results.push({ term, videos: [], hasMore: false, error: String(err.message || err) });
    }
    if (i < terms.length - 1) {
      await new Promise((r) => setTimeout(r, 220));
    }
  }

  return { categories: results };
}

async function fetchMoreForTerm(term, dateFilter) {
  const cacheKey = `${term}::${dateFilter || "all"}`;
  const cached = initialCache.get(cacheKey);
  if (!cached || !cached.continuation) {
    console.log(`[FreshFeed BG] fetchMore "${term}" [${dateFilter || "all"}]: no continuation token`);
    return { term, videos: [], hasMore: false };
  }

  console.log(`[FreshFeed BG] fetchMore "${term}" [${dateFilter || "all"}]: fetching next page…`);
  const result = await fetchContinuation(
    cached.continuation,
    cached.apiKey,
    cached.clientVersion
  );
  console.log(`[FreshFeed BG] fetchMore "${term}" [${dateFilter || "all"}]: got ${result.videos.length} more, hasMore=${!!result.continuation}`);

  initialCache.set(cacheKey, {
    ...cached,
    at: Date.now(),
    continuation: result.continuation
  });

  return { term, videos: result.videos, hasMore: !!result.continuation };
}

async function fetchInitialSearch(term, dateFilter, retryCount = 0) {
  let url = `https://www.youtube.com/results?search_query=${encodeURIComponent(term)}`;
  // YouTube's date filter uses an "sp" param. Values are stable encoded strings.
  const sp = dateFilterSp(dateFilter);
  if (sp) url += `&sp=${sp}`;

  const res = await fetch(url, {
    credentials: "omit",
    cache: "no-cache",
    headers: { "Accept-Language": "en-US,en;q=0.9" }
  });
  if (!res.ok) throw new Error("HTTP " + res.status);
  const html = await res.text();

  const dataStr = extractYtInitialData(html);
  if (!dataStr) throw new Error("Could not find ytInitialData");
  const data = JSON.parse(dataStr);

  const apiKey = (html.match(/"INNERTUBE_API_KEY":"([^"]+)"/) || [])[1];
  const clientVersion = (html.match(/"INNERTUBE_CONTEXT_CLIENT_VERSION":"([^"]+)"/) || [])[1];

  const videos = walkForVideos(data);
  const continuation = findContinuationToken(data);

  if (videos.length === 0 && retryCount < 1) {
    console.log(`[FreshFeed BG] "${term}" returned 0 videos, retrying in 600ms…`);
    await new Promise((r) => setTimeout(r, 600));
    return fetchInitialSearch(term, dateFilter, retryCount + 1);
  }

  return { videos, continuation, apiKey, clientVersion };
}

function dateFilterSp(filter) {
  // YouTube's stable URL encoding for date filters. Verified against the live site.
  switch (filter) {
    case "hour":  return "EgIIAQ%253D%253D";
    case "today": return "EgIIAg%253D%253D";
    case "week":  return "EgIIAw%253D%253D";
    case "month": return "EgIIBA%253D%253D";
    case "year":  return "EgIIBQ%253D%253D";
    default:      return ""; // "all" or unset = no filter
  }
}

async function fetchContinuation(continuationToken, apiKey, clientVersion) {
  if (!apiKey || !clientVersion) {
    throw new Error("Missing apiKey or clientVersion");
  }

  const url = `https://www.youtube.com/youtubei/v1/search?key=${apiKey}&prettyPrint=false`;
  const body = {
    context: {
      client: {
        clientName: "WEB",
        clientVersion: clientVersion,
        hl: "en",
        gl: "US"
      }
    },
    continuation: continuationToken
  };

  const res = await fetch(url, {
    method: "POST",
    credentials: "omit",
    cache: "no-cache",
    headers: {
      "Content-Type": "application/json",
      "Accept-Language": "en-US,en;q=0.9"
    },
    body: JSON.stringify(body)
  });
  if (!res.ok) throw new Error("Continuation HTTP " + res.status);
  const data = await res.json();

  const videos = walkForVideos(data);
  const continuation = findContinuationToken(data);

  return { videos, continuation };
}

// ─── Helpers ───
function extractYtInitialData(html) {
  const patterns = [
    /var ytInitialData = (\{.+?\});<\/script>/s,
    /window\["ytInitialData"\] = (\{.+?\});/s,
    /ytInitialData\s*=\s*(\{.+?\})\s*;\s*<\/script>/s
  ];
  for (const re of patterns) {
    const m = html.match(re);
    if (m && m[1]) return m[1];
  }
  return null;
}

function walkForVideos(node, depth = 0, videos = [], seen = new Set()) {
  if (!node || depth > 22) return videos;
  if (Array.isArray(node)) {
    for (const item of node) walkForVideos(item, depth + 1, videos, seen);
    return videos;
  }
  if (typeof node !== "object") return videos;

  if (
    typeof node.videoId === "string" &&
    node.videoId.length === 11 &&
    !seen.has(node.videoId)
  ) {
    const v = parseGenericVideo(node);
    if (v && v.title) {
      seen.add(node.videoId);
      videos.push(v);
    }
  }

  for (const key of Object.keys(node)) {
    walkForVideos(node[key], depth + 1, videos, seen);
  }
  return videos;
}

function findContinuationToken(node, depth = 0) {
  if (!node || depth > 22) return null;
  if (Array.isArray(node)) {
    for (const item of node) {
      const found = findContinuationToken(item, depth + 1);
      if (found) return found;
    }
    return null;
  }
  if (typeof node !== "object") return null;

  // YouTube wraps the continuation token in continuationCommand.token
  if (node.continuationCommand?.token) {
    return node.continuationCommand.token;
  }
  // Older shape
  if (node.continuation && typeof node.continuation === "string" && node.continuation.length > 20) {
    return node.continuation;
  }

  for (const key of Object.keys(node)) {
    const found = findContinuationToken(node[key], depth + 1);
    if (found) return found;
  }
  return null;
}

function parseGenericVideo(node) {
  const thumbnails =
    node.thumbnail?.thumbnails ||
    node.thumbnails?.[0]?.thumbnails ||
    [];
  const thumb = thumbnails[thumbnails.length - 1]?.url || thumbnails[0]?.url || "";

  const title =
    node.title?.runs?.[0]?.text ||
    node.title?.simpleText ||
    node.title?.accessibility?.accessibilityData?.label ||
    node.headline?.runs?.[0]?.text ||
    node.headline?.simpleText ||
    "";

  const channel =
    node.ownerText?.runs?.[0]?.text ||
    node.longBylineText?.runs?.[0]?.text ||
    node.shortBylineText?.runs?.[0]?.text ||
    "";

  const duration =
    node.lengthText?.simpleText ||
    node.lengthText?.accessibility?.accessibilityData?.label ||
    "";

  const views =
    node.viewCountText?.simpleText ||
    node.shortViewCountText?.simpleText ||
    node.shortViewCountText?.runs?.[0]?.text ||
    "";

  const published = node.publishedTimeText?.simpleText || "";

  return { id: node.videoId, title, channel, thumb, duration, views, published };
}

function updateBadge(active) {
  if (active) {
    chrome.action.setBadgeText({ text: "ON" });
    chrome.action.setBadgeBackgroundColor({ color: "#ef2b30" });
    chrome.action.setBadgeTextColor?.({ color: "#ffffff" });
  } else {
    chrome.action.setBadgeText({ text: "" });
  }
}
