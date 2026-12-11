(() => {
  "use strict";

  const STORAGE_KEY = "nooby.dismissedAnnouncements";
  // Keep a local fallback so the announcement remains visible even if the JSON
  // request is blocked by a preview path, cache, or hosting configuration.
  const fallbackAnnouncements = [{
    id: "site-update-2026-01",
    title: "Update",
    date: "Site update",
    priority: 10,
    message: "I have started working on the site again! :):",
    paragraphs: [
      { link: { label: "PulsarHub", href: "https://docs.google.com/document/d/1_B7cojjKCls7cxq9qPFYBIQM2Wg0-PD0AgbJW-ptzBM/edit?tab=t.t3sl12s00kno" } },
      { text: "Email me for any questions/developer things:", link: { label: "apet2804@mpsedu.org", href: "mailto:apet2804@mpsedu.org" } },
      "I would like to thank y'all for such a good year, and I hope to continue later into 2026."
    ]
  }];

  function readDismissed() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      return new Set(Array.isArray(saved) ? saved : []);
    } catch (_) {
      return new Set();
    }
  }

  function saveDismissed(dismissed) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify([...dismissed])); }
    catch (_) { /* Storage can be unavailable in private browsing. */ }
  }

  function isActive(item, now) {
    if (!item || !item.id || !item.title) return false;
    const starts = item.startsAt ? new Date(item.startsAt) : null;
    const ends = item.endsAt ? new Date(item.endsAt) : null;
    return (!starts || (!Number.isNaN(starts.getTime()) && starts <= now)) &&
      (!ends || (!Number.isNaN(ends.getTime()) && ends >= now));
  }

  function addText(parent, value) {
    const p = document.createElement("p");
    p.textContent = String(value ?? "");
    parent.appendChild(p);
  }

  function render(item, dismissed) {
    const card = document.createElement("section");
    card.className = "announcement-card";
    card.dataset.announcementId = item.id;

    const header = document.createElement("div");
    header.className = "announcement-header";
    const title = document.createElement("h2");
    title.textContent = item.title;
    header.appendChild(title);

    if (item.date) {
      const date = document.createElement("time");
      date.className = "announcement-date";
      date.textContent = item.date;
      header.appendChild(date);
    }
    card.appendChild(header);

    if (item.message) addText(card, item.message);
    if (Array.isArray(item.paragraphs)) {
      for (const entry of item.paragraphs) {
        if (typeof entry === "string") {
          addText(card, entry);
          continue;
        }
        if (!entry || typeof entry !== "object") continue;
        const p = document.createElement("p");
        if (entry.text) p.appendChild(document.createTextNode(entry.text + " "));
        if (entry.link && entry.link.href && entry.link.label) {
          const link = document.createElement("a");
          link.href = entry.link.href;
          link.textContent = entry.link.label;
          link.target = "_blank";
          link.rel = "noopener noreferrer";
          p.appendChild(link);
        }
        if (p.textContent.trim()) card.appendChild(p);
      }
    }

    const close = document.createElement("button");
    close.type = "button";
    close.className = "announcement-dismiss";
    close.textContent = "Dismiss";
    close.addEventListener("click", () => {
      dismissed.add(item.id);
      saveDismissed(dismissed);
      card.remove();
      const region = document.getElementById("announcements");
      if (region && !region.querySelector(".announcement-card")) region.remove();
    });
    card.appendChild(close);
    return card;
  }

  function showAnnouncements(items) {
    const dismissed = readDismissed();
    const now = new Date();
    const active = items
      .filter(item => isActive(item, now) && !dismissed.has(item.id))
      .sort((a, b) => (Number(b.priority) || 0) - (Number(a.priority) || 0));
    if (!active.length) return;

    // Avoid duplicate banners if this script is evaluated more than once.
    document.getElementById("announcements")?.remove();
    const region = document.createElement("aside");
    region.id = "announcements";
    region.className = "announcements-region";
    region.setAttribute("aria-label", "Site announcements");
    region.setAttribute("aria-live", "polite");
    active.forEach(item => region.appendChild(render(item, dismissed)));

    const clock = document.createElement("p");
    clock.className = "announcement-clock";
    clock.textContent = "Here's today's date! " + new Date().toLocaleString();
    region.prepend(clock);
    document.body.insertBefore(region, document.body.firstChild);
  }

  async function loadAnnouncements() {
    // Render immediately; network failure must never make the announcement vanish.
    showAnnouncements(fallbackAnnouncements);
    try {
      const script = document.querySelector('script[src$="javascript/announcement.js"]');
      const scriptUrl = script ? script.src : new URL("javascript/announcement.js", document.baseURI).href;
      const dataUrl = new URL("../announcements.json", scriptUrl);
      dataUrl.searchParams.set("_", String(Date.now()));
      const response = await fetch(dataUrl.href, { cache: "no-store" });
      if (!response.ok) throw new Error("HTTP " + response.status);
      const data = await response.json();
      const items = Array.isArray(data) ? data : data.announcements;
      if (!Array.isArray(items)) throw new Error("Missing announcements array");
      showAnnouncements(items);
    } catch (error) {
      console.warn("Using built-in announcement because announcements.json could not be loaded.", error);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", loadAnnouncements, { once: true });
  } else {
    loadAnnouncements();
  }
})();
