// ─── FreshFeed popup ───
const mainSwitch = document.getElementById("mainSwitch");
const status = document.getElementById("status");
const statusText = document.getElementById("statusText");
const openYTBtn = document.getElementById("openYT");
const editTopicsBtn = document.getElementById("editTopics");
const verEl = document.getElementById("ver");

if (verEl && chrome.runtime.getManifest) {
  verEl.textContent = "v" + chrome.runtime.getManifest().version;
}

function render(active) {
  mainSwitch.classList.toggle("on", active);
  mainSwitch.setAttribute("aria-checked", String(active));
  status.classList.toggle("active", active);
  statusText.textContent = active ? "Fresh Mode active" : "Standard YouTube";
}

chrome.storage.local.get("freshMode", (data) => {
  render(!!data.freshMode);
});

function toggle() {
  chrome.storage.local.get("freshMode", (data) => {
    const next = !data.freshMode;
    chrome.storage.local.set({ freshMode: next }, () => {
      render(next);
      chrome.runtime.sendMessage({ type: "RELOAD_YT_TABS" });
    });
  });
}

mainSwitch.addEventListener("click", toggle);
mainSwitch.addEventListener("keydown", (e) => {
  if (e.key === " " || e.key === "Enter") {
    e.preventDefault();
    toggle();
  }
});

openYTBtn.addEventListener("click", () => {
  chrome.tabs.create({ url: "https://www.youtube.com" });
  window.close();
});

editTopicsBtn.addEventListener("click", () => {
  // Clear topics — content script will show onboarding next time
  chrome.storage.local.set({ userTopics: [] }, () => {
    // Make sure Fresh Mode is on so onboarding shows
    chrome.storage.local.set({ freshMode: true }, () => {
      // Open YouTube home — onboarding will appear
      chrome.tabs.create({ url: "https://www.youtube.com" });
      window.close();
    });
  });
});
