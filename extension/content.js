// ─── FreshFeed content script ───
// Onboarding questionnaire + topic-based fresh feed with infinite scroll.

(function () {
  const BANNER_ID = "freshfeed-banner";
  const FEED_ID = "freshfeed-feed";
  const ONBOARD_ID = "freshfeed-onboard";
  const ROOT_CLASS = "freshfeed-active";

  const TOPICS = [
    { id: "cooking",       label: "Cooking",       emoji: "🍳", query: "cooking recipes" },
    { id: "comedy",        label: "Comedy",        emoji: "😂", query: "stand up comedy" },
    { id: "music",         label: "Music",         emoji: "🎵", query: "new music videos" },
    { id: "history",       label: "History",       emoji: "📜", query: "history documentary" },
    { id: "science",       label: "Science",       emoji: "🔬", query: "science explained" },
    { id: "tech",          label: "Tech",          emoji: "💻", query: "tech reviews" },
    { id: "gaming",        label: "Gaming",        emoji: "🎮", query: "gaming highlights" },
    { id: "sports",        label: "Sports",        emoji: "⚽", query: "sports highlights" },
    { id: "travel",        label: "Travel",        emoji: "✈️", query: "travel vlog" },
    { id: "fitness",       label: "Fitness",       emoji: "💪", query: "fitness workout" },
    { id: "art",           label: "Art",           emoji: "🎨", query: "art process timelapse" },
    { id: "music_perf",    label: "Live Music",    emoji: "🎸", query: "live music performance" },
    { id: "documentaries", label: "Documentaries", emoji: "🎬", query: "full documentary" },
    { id: "podcasts",      label: "Podcasts",      emoji: "🎙️", query: "podcast clips" },
    { id: "fashion",       label: "Fashion",       emoji: "👗", query: "fashion lookbook" },
    { id: "cars",          label: "Cars",          emoji: "🚗", query: "car review" },
    { id: "diy",           label: "DIY",           emoji: "🔨", query: "diy project" },
    { id: "nature",        label: "Nature",        emoji: "🌿", query: "nature documentary" },
    { id: "space",         label: "Space",         emoji: "🚀", query: "space exploration" },
    { id: "philosophy",    label: "Philosophy",    emoji: "🧠", query: "philosophy explained" },
    { id: "psychology",    label: "Psychology",    emoji: "🧩", query: "psychology insights" },
    { id: "finance",       label: "Finance",       emoji: "💰", query: "personal finance tips" },
    { id: "design",        label: "Design",        emoji: "✏️", query: "design tutorial" },
    { id: "animation",     label: "Animation",     emoji: "🎞️", query: "short animated film" },
    { id: "language",      label: "Languages",     emoji: "🗣️", query: "language learning" },
    { id: "books",         label: "Books",         emoji: "📚", query: "book reviews" },
    { id: "film",          label: "Film & TV",     emoji: "🎥", query: "film analysis" },
    { id: "magic",         label: "Magic",         emoji: "🪄", query: "magic tricks" },
    { id: "animals",       label: "Animals",       emoji: "🐾", query: "wildlife videos" },
    { id: "true_crime",    label: "True Crime",    emoji: "🔍", query: "true crime documentary" },
    // ─── Added in v0.8 ───
    { id: "anime",         label: "Anime",         emoji: "🌸", query: "anime reviews" },
    { id: "kpop",          label: "K-Pop",         emoji: "💜", query: "kpop music video" },
    { id: "hiphop",        label: "Hip-Hop",       emoji: "🎤", query: "hip hop music" },
    { id: "jazz",          label: "Jazz",          emoji: "🎺", query: "jazz music live" },
    { id: "basketball",    label: "Basketball",    emoji: "🏀", query: "nba highlights" },
    { id: "soccer",        label: "Soccer",        emoji: "⚽", query: "soccer highlights" },
    { id: "f1",            label: "Formula 1",     emoji: "🏎️", query: "formula 1 highlights" },
    { id: "chess",         label: "Chess",         emoji: "♟️", query: "chess analysis" },
    { id: "ai",            label: "AI",            emoji: "🤖", query: "ai explained" },
    { id: "programming",   label: "Programming",   emoji: "⌨️", query: "programming tutorial" },
    { id: "engineering",   label: "Engineering",   emoji: "⚙️", query: "engineering explained" },
    { id: "mystery",       label: "Mysteries",     emoji: "🔮", query: "unsolved mysteries" },
    { id: "horror",        label: "Horror",        emoji: "😱", query: "horror movie analysis" },
    { id: "asmr",          label: "ASMR",          emoji: "🌙", query: "asmr relaxing" },
    { id: "meditation",    label: "Meditation",    emoji: "🧘", query: "guided meditation" },
    { id: "lofi",          label: "Lofi",          emoji: "☕", query: "lofi study music" },
    { id: "selfimprov",    label: "Self-Improvement", emoji: "🌱", query: "self improvement" },
    { id: "biz",           label: "Business",      emoji: "💼", query: "business case study" },
    { id: "ted",           label: "TED Talks",     emoji: "💡", query: "ted talks inspiring" },
    { id: "physics",       label: "Physics",       emoji: "⚛️", query: "physics explained" },
  ];

  let freshMode = false;
  let userTopics = [];
  let dateFilter = "all"; // "all" | "today" | "week" | "month" | "year"

  // Per-row state for infinite scroll
  const rowState = new Map();

  const DATE_OPTIONS = [
    { id: "all",   label: "All time" },
    { id: "today", label: "Today" },
    { id: "week",  label: "This week" },
    { id: "month", label: "This month" },
    { id: "year",  label: "This year" },
  ];

  function isYouTubeHome() {
    return location.pathname === "/" || location.pathname === "";
  }

  function apply() {
    document.documentElement.classList.toggle(ROOT_CLASS, freshMode);
    if (!freshMode) {
      removeBanner();
      removeOnboard();
      removeFeed();
      return;
    }
    injectBanner();
    if (isYouTubeHome()) {
      if (!userTopics || userTopics.length === 0) {
        removeFeed();
        injectOnboard();
      } else {
        removeOnboard();
        injectFeed();
      }
    } else {
      removeOnboard();
      removeFeed();
    }
  }

  chrome.storage.local.get(["freshMode", "userTopics", "dateFilter"], (data) => {
    freshMode = !!data.freshMode;
    userTopics = data.userTopics || [];
    dateFilter = data.dateFilter || "all";
    apply();
  });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local") return;
    if (changes.freshMode) {
      freshMode = !!changes.freshMode.newValue;
      apply();
    }
    if (changes.userTopics) {
      userTopics = changes.userTopics.newValue || [];
      removeFeed();
      apply();
    }
    if (changes.dateFilter) {
      dateFilter = changes.dateFilter.newValue || "all";
      // Re-render feed with new filter
      removeFeed();
      apply();
    }
  });

  let lastSeenPath = location.pathname;
  setInterval(() => {
    if (location.pathname !== lastSeenPath) {
      lastSeenPath = location.pathname;
      apply();
      return;
    }
    if (freshMode) {
      if (!document.getElementById(BANNER_ID)) injectBanner();
      if (isYouTubeHome()) {
        if (userTopics.length === 0 && !document.getElementById(ONBOARD_ID)) injectOnboard();
        if (userTopics.length > 0 && !document.getElementById(FEED_ID)) injectFeed();
      }
    }
  }, 800);

  // ─── Banner ───
  function injectBanner() {
    if (document.getElementById(BANNER_ID)) return;
    if (!document.body) return setTimeout(injectBanner, 30);
    const logoURL = chrome.runtime.getURL("logo.png");
    const banner = document.createElement("div");
    banner.id = BANNER_ID;
    banner.innerHTML = `
      <div class="ff-banner-inner">
        <img src="${logoURL}" alt="" class="ff-banner-logo">
        <span class="ff-text">
          <strong>Fresh Mode is active</strong>
          — your YouTube algorithm is hidden
        </span>
        <button class="ff-banner-btn" type="button" data-ff-action="edit-topics">Edit topics</button>
        <button class="ff-toggle" type="button" data-ff-action="off">Turn off</button>
      </div>
    `;
    document.body.insertBefore(banner, document.body.firstChild);
  }

  function removeBanner() {
    const b = document.getElementById(BANNER_ID);
    if (b) b.remove();
  }

  // ─── Onboarding ───
  function injectOnboard() {
    if (document.getElementById(ONBOARD_ID)) return;
    if (!document.body) return setTimeout(injectOnboard, 50);

    const tryFind = (attempts = 0) => {
      const container =
        document.querySelector("ytd-browse[page-subtype='home'] #primary") ||
        document.querySelector("ytd-browse[page-subtype='home']");
      if (!container && attempts < 60) return setTimeout(() => tryFind(attempts + 1), 100);
      if (!container) return;
      if (document.getElementById(ONBOARD_ID)) return;

      const logoURL = chrome.runtime.getURL("logo.png");
      const wrap = document.createElement("div");
      wrap.id = ONBOARD_ID;
      const selected = new Set();

      wrap.innerHTML = `
        <div class="ff-onboard-hero">
          <img src="${logoURL}" alt="" class="ff-onboard-logo">
          <h1 class="ff-onboard-title">What are you in the mood for?</h1>
          <p class="ff-onboard-sub">
            Pick <strong>5 or more</strong> topics. We'll build you an endless feed of fresh videos in those areas — no algorithm, no watch history influence. Change them any time.
          </p>
        </div>

        <div class="ff-onboard-grid" id="ff-onboard-grid">
          ${TOPICS.map((t) => `
            <button type="button" class="ff-topic" data-id="${t.id}">
              <span class="ff-topic-emoji">${t.emoji}</span>
              <span class="ff-topic-label">${t.label}</span>
            </button>
          `).join("")}
        </div>

        <div class="ff-onboard-footer">
          <div class="ff-onboard-count" id="ff-onboard-count">
            <span id="ff-count-num">0</span> selected — pick at least 5
          </div>
          <button class="ff-onboard-cta" id="ff-onboard-cta" disabled>Build my feed →</button>
        </div>
      `;
      container.insertBefore(wrap, container.firstChild);

      const grid = wrap.querySelector("#ff-onboard-grid");
      const countNum = wrap.querySelector("#ff-count-num");
      const cta = wrap.querySelector("#ff-onboard-cta");
      const countLabel = wrap.querySelector("#ff-onboard-count");

      grid.addEventListener("click", (e) => {
        const btn = e.target.closest(".ff-topic");
        if (!btn) return;
        const id = btn.dataset.id;
        if (selected.has(id)) {
          selected.delete(id);
          btn.classList.remove("selected");
        } else {
          selected.add(id);
          btn.classList.add("selected");
        }
        countNum.textContent = selected.size;
        if (selected.size >= 5) {
          cta.disabled = false;
          countLabel.classList.add("ready");
          countLabel.innerHTML = `<span id="ff-count-num">${selected.size}</span> selected — ready to go`;
        } else {
          cta.disabled = true;
          countLabel.classList.remove("ready");
          countLabel.innerHTML = `<span id="ff-count-num">${selected.size}</span> selected — pick at least 5`;
        }
      });

      cta.addEventListener("click", () => {
        if (selected.size < 5) return;
        chrome.storage.local.set({ userTopics: Array.from(selected) });
      });
    };
    tryFind();
  }

  function removeOnboard() {
    const o = document.getElementById(ONBOARD_ID);
    if (o) o.remove();
  }

  // ─── Feed with infinite scroll ───
  function injectFeed() {
    if (document.getElementById(FEED_ID)) return;
    if (!document.body) return setTimeout(injectFeed, 50);

    const tryFind = (attempts = 0) => {
      const container =
        document.querySelector("ytd-browse[page-subtype='home'] #primary") ||
        document.querySelector("ytd-browse[page-subtype='home']");
      if (!container && attempts < 60) return setTimeout(() => tryFind(attempts + 1), 100);
      if (!container) return;
      if (document.getElementById(FEED_ID)) return;

      const wrap = document.createElement("div");
      wrap.id = FEED_ID;
      wrap.innerHTML = `
        <div class="ff-feed-header">
          <div class="ff-feed-header-main">
            <div class="ff-feed-title">
              <span class="ff-feed-dot"></span>
              Your Fresh Feed
            </div>
            <div class="ff-feed-sub">
              Curated from your topics — fetched without your watch history. Scroll for more.
            </div>
          </div>
          <div class="ff-feed-filter">
            <label class="ff-filter-label">Posted in:</label>
            <div class="ff-filter-pills" id="ff-filter-pills">
              ${DATE_OPTIONS.map((opt) => `
                <button type="button" class="ff-filter-pill ${opt.id === dateFilter ? "active" : ""}" data-ff-filter="${opt.id}">
                  ${opt.label}
                </button>
              `).join("")}
            </div>
          </div>
        </div>
        <div class="ff-feed-rows" id="ff-feed-rows">
          <div class="ff-loading">Loading your fresh feed…</div>
        </div>
      `;
      container.insertBefore(wrap, container.firstChild);

      // Reset row state
      rowState.clear();

      const queries = userTopics.map((id) => {
        const t = TOPICS.find((x) => x.id === id);
        return t ? { id: t.id, label: t.label, emoji: t.emoji, query: t.query } : null;
      }).filter(Boolean);

      chrome.runtime.sendMessage(
        { type: "FETCH_CATEGORIES", terms: queries.map((q) => q.query), dateFilter: dateFilter },
        (response) => {
          if (chrome.runtime.lastError || !response || !response.ok) {
            renderError(response?.error || "Could not reach the FreshFeed background.");
            return;
          }
          // Merge meta back in
          const labelled = response.categories.map((cat) => {
            const meta = queries.find((q) => q.query === cat.term);
            return {
              ...cat,
              id: meta?.id || cat.term,
              label: meta?.label || cat.term,
              emoji: meta?.emoji || ""
            };
          });
          renderFeed(labelled);
        }
      );
    };
    tryFind();
  }

  function renderError(msg) {
    const rows = document.getElementById("ff-feed-rows");
    if (!rows) return;
    rows.innerHTML = `
      <div class="ff-error">
        <div class="ff-error-title">Couldn't load fresh feed</div>
        <div class="ff-error-sub">${escapeHtml(msg)}</div>
      </div>
    `;
  }

  function renderFeed(categories) {
    const rows = document.getElementById("ff-feed-rows");
    if (!rows) return;

    if (!categories || categories.length === 0) {
      renderError("No topics found. Try editing your topics from the banner.");
      return;
    }

    const rowsHtml = categories.map((cat) => {
      if (!cat.videos || cat.videos.length === 0) {
        return `
          <section class="ff-row" data-topic-id="${escapeAttr(cat.id)}" data-query="${escapeAttr(cat.term)}">
            <h2 class="ff-row-title">${cat.emoji ? `<span class="ff-row-emoji">${cat.emoji}</span>` : ""}${escapeHtml(cat.label)}</h2>
            <div class="ff-row-empty">
              No videos loaded yet.
              <button class="ff-row-retry" data-ff-action="retry-row" data-topic-id="${escapeAttr(cat.id)}" data-query="${escapeAttr(cat.term)}">Reload</button>
            </div>
          </section>
        `;
      }
      return `
        <section class="ff-row" data-topic-id="${escapeAttr(cat.id)}" data-query="${escapeAttr(cat.term)}">
          <h2 class="ff-row-title">${cat.emoji ? `<span class="ff-row-emoji">${cat.emoji}</span>` : ""}${escapeHtml(cat.label)}</h2>
          <div class="ff-row-grid">
            ${cat.videos.map(videoCardHTML).join("")}
          </div>
          ${cat.hasMore ? `<div class="ff-row-sentinel" data-topic-id="${escapeAttr(cat.id)}" data-query="${escapeAttr(cat.term)}"></div>` : ""}
        </section>
      `;
    }).join("");

    rows.innerHTML = rowsHtml;

    // Save state and set up observers
    categories.forEach((cat) => {
      rowState.set(cat.id, {
        query: cat.term,
        hasMore: !!cat.hasMore,
        loading: false
      });
    });
    setupSentinels();
  }

  // IntersectionObserver — fires when a sentinel scrolls into view, triggering more loads
  let observer = null;
  function setupSentinels() {
    if (observer) observer.disconnect();
    observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          const sentinel = entry.target;
          const topicId = sentinel.dataset.topicId;
          const query = sentinel.dataset.query;
          loadMoreForTopic(topicId, query, sentinel);
        }
      }
    }, {
      // Trigger when sentinel is within 1500px of viewport — load early so user never hits the bottom
      rootMargin: "1500px 0px 1500px 0px"
    });

    document.querySelectorAll(".ff-row-sentinel").forEach((el) => observer.observe(el));
  }

  function loadMoreForTopic(topicId, query, sentinel) {
    const state = rowState.get(topicId);
    if (!state || state.loading || !state.hasMore) return;
    state.loading = true;

    // Show a subtle loader
    sentinel.classList.add("loading");

    chrome.runtime.sendMessage(
      { type: "FETCH_MORE", term: query, dateFilter: dateFilter },
      (response) => {
        state.loading = false;
        sentinel.classList.remove("loading");

        if (chrome.runtime.lastError || !response || !response.ok) {
          // Quietly stop — no point breaking the feed
          state.hasMore = false;
          if (sentinel) sentinel.remove();
          return;
        }

        const newVideos = response.videos || [];
        const grid = sentinel.parentElement.querySelector(".ff-row-grid");
        if (grid && newVideos.length > 0) {
          const fragment = document.createDocumentFragment();
          const tmp = document.createElement("div");
          tmp.innerHTML = newVideos.map(videoCardHTML).join("");
          while (tmp.firstChild) fragment.appendChild(tmp.firstChild);
          grid.appendChild(fragment);
        }

        state.hasMore = !!response.hasMore;
        if (!state.hasMore && sentinel) {
          // No more pages — remove the sentinel so we stop trying
          sentinel.remove();
        } else {
          // Re-observe (the same sentinel; IntersectionObserver auto-resumes)
          // The observer will fire again when the user scrolls past the new content
        }
      }
    );
  }

  function videoCardHTML(v) {
    return `
      <a class="ff-card" href="https://www.youtube.com/watch?v=${v.id}" target="_blank" rel="noopener">
        <div class="ff-thumb">
          <img src="${escapeAttr(v.thumb)}" alt="" loading="lazy">
          ${v.duration ? `<span class="ff-duration">${escapeHtml(v.duration)}</span>` : ""}
        </div>
        <div class="ff-meta">
          <div class="ff-card-title">${escapeHtml(v.title)}</div>
          <div class="ff-card-channel">${escapeHtml(v.channel)}</div>
          <div class="ff-card-stats">
            ${v.views ? `<span>${escapeHtml(v.views)}</span>` : ""}
            ${v.published ? `<span>· ${escapeHtml(v.published)}</span>` : ""}
          </div>
        </div>
      </a>
    `;
  }

  function removeFeed() {
    const f = document.getElementById(FEED_ID);
    if (f) f.remove();
    if (observer) {
      observer.disconnect();
      observer = null;
    }
    rowState.clear();
  }

  function escapeHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }
  function escapeAttr(s) { return escapeHtml(s); }

  document.addEventListener("click", (e) => {
    let el = e.target;
    while (el && el !== document.body) {
      if (el.dataset && el.dataset.ffFilter) {
        const newFilter = el.dataset.ffFilter;
        e.preventDefault();
        e.stopPropagation();
        if (newFilter !== dateFilter) {
          chrome.storage.local.set({ dateFilter: newFilter });
        }
        return;
      }
      if (el.dataset && el.dataset.ffAction) {
        const action = el.dataset.ffAction;
        e.preventDefault();
        e.stopPropagation();
        if (action === "off") {
          chrome.storage.local.set({ freshMode: false });
        } else if (action === "edit-topics") {
          chrome.storage.local.set({ userTopics: [] });
        } else if (action === "retry-row") {
          retryRow(el.dataset.topicId, el.dataset.query, el);
        }
        return;
      }
      el = el.parentElement;
    }
  }, true);

  function retryRow(topicId, query, button) {
    const meta = TOPICS.find((t) => t.id === topicId);
    if (!meta) return;
    const row = button.closest(".ff-row");
    if (!row) return;
    const empty = row.querySelector(".ff-row-empty");
    if (empty) empty.innerHTML = "Loading…";

    chrome.runtime.sendMessage(
      { type: "FETCH_CATEGORIES", terms: [query], dateFilter: dateFilter },
      (response) => {
        if (chrome.runtime.lastError || !response || !response.ok) {
          if (empty) empty.innerHTML = `Couldn't load. <button class="ff-row-retry" data-ff-action="retry-row" data-topic-id="${escapeAttr(topicId)}" data-query="${escapeAttr(query)}">Try again</button>`;
          return;
        }
        const cat = (response.categories || [])[0];
        if (!cat || !cat.videos || cat.videos.length === 0) {
          if (empty) empty.innerHTML = `No videos found. <button class="ff-row-retry" data-ff-action="retry-row" data-topic-id="${escapeAttr(topicId)}" data-query="${escapeAttr(query)}">Try again</button>`;
          return;
        }
        // Replace row content with the loaded videos
        row.innerHTML = `
          <h2 class="ff-row-title">${meta.emoji ? `<span class="ff-row-emoji">${meta.emoji}</span>` : ""}${escapeHtml(meta.label)}</h2>
          <div class="ff-row-grid">
            ${cat.videos.map(videoCardHTML).join("")}
          </div>
          ${cat.hasMore ? `<div class="ff-row-sentinel" data-topic-id="${escapeAttr(topicId)}" data-query="${escapeAttr(query)}"></div>` : ""}
        `;
        rowState.set(topicId, { query, hasMore: !!cat.hasMore, loading: false });
        // Re-attach the observer for this row's new sentinel
        const sentinel = row.querySelector(".ff-row-sentinel");
        if (sentinel && observer) observer.observe(sentinel);
      }
    );
  }
})();
