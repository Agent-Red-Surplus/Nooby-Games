(() => {
  "use strict";

  const scriptUrl = document.currentScript ? document.currentScript.src : new URL("javascript/announcement.js", window.location.href).href;
  // Keep dismissal state separate for production and each preview deployment.
  // GitHub Pages previews share an origin with production, so a global key can
  // otherwise hide announcements in a fresh preview after they were dismissed on master.
  const deploymentPath = new URL("../", scriptUrl).pathname;
  const STORAGE_KEY = `nooby.dismissedAnnouncements:${deploymentPath}`;
  const dataUrl = new URL("../announcements.json", scriptUrl);

  function readDismissed() {
    try {
      const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      return new Set(Array.isArray(value) ? value : []);
    } catch (error) {
      console.warn("Announcements: could not read dismissed items.", error);
      return new Set();
    }
  }

  function saveDismissed(dismissed) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...dismissed]));
    } catch (error) {
      console.warn("Announcements: dismissal could not be saved.", error);
    }
  }

  function isActive(item, now) {
    if (!item || !item.id || !item.title) return false;
    const starts = item.startsAt ? new Date(item.startsAt) : null;
    const ends = item.endsAt ? new Date(item.endsAt) : null;
    return (!starts || (!Number.isNaN(starts.getTime()) && starts <= now)) &&
      (!ends || (!Number.isNaN(ends.getTime()) && ends >= now));
  }

  function addText(parent, text, tag = "p") {
    const element = document.createElement(tag);
    element.textContent = String(text ?? "");
    parent.appendChild(element);
    return element;
  }

  function renderAnnouncement(item, dismissed) {
    const card = document.createElement("section");
    card.className = "announcement-card";
    card.dataset.announcementId = item.id;
    card.setAttribute("aria-labelledby", `announcement-title-${item.id}`);

    const header = document.createElement("div");
    header.className = "announcement-header";

    const heading = document.createElement("h2");
    heading.id = `announcement-title-${item.id}`;
    heading.textContent = item.title;
    header.appendChild(heading);

    if (item.date) {
      const date = document.createElement("time");
      date.className = "announcement-date";
      date.textContent = item.date;
      header.appendChild(date);
    }
    card.appendChild(header);

    if (item.message) addText(card, item.message, "p");

    if (Array.isArray(item.paragraphs)) {
      item.paragraphs.forEach((paragraph) => {
        if (typeof paragraph === "string") {
          addText(card, paragraph);
          return;
        }
        const row = document.createElement("p");
        if (paragraph && paragraph.text) row.appendChild(document.createTextNode(paragraph.text + " "));
        if (paragraph && paragraph.link && paragraph.link.href && paragraph.link.label) {
          const link = document.createElement("a");
          link.href = paragraph.link.href;
          link.textContent = paragraph.link.label;
          link.target = "_blank";
          link.rel = "noopener noreferrer";
          row.appendChild(link);
        }
        if (row.textContent.trim()) card.appendChild(row);
      });
    }

    const close = document.createElement("button");
    close.type = "button";
    close.className = "announcement-dismiss";
    close.textContent = "Dismiss";
    close.setAttribute("aria-label", `Dismiss announcement: ${item.title}`);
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

  async function loadAnnouncements() {
    try {
      const response = await fetch(dataUrl, { cache: "no-store" });
      if (!response.ok) throw new Error(`Request failed: ${response.status}`);
      const data = await response.json();
      const items = Array.isArray(data) ? data : data.announcements;
      if (!Array.isArray(items)) throw new Error("announcements.json must contain an announcements array.");

      const dismissed = readDismissed();
      const now = new Date();
      const active = items
        .filter((item) => isActive(item, now) && !dismissed.has(item.id))
        .sort((a, b) => (Number(b.priority) || 0) - (Number(a.priority) || 0));

      if (!active.length) return;

      const region = document.createElement("aside");
      region.id = "announcements";
      region.className = "announcements-region";
      region.setAttribute("aria-label", "Site announcements");
      region.setAttribute("aria-live", "polite");
      active.forEach((item) => region.appendChild(renderAnnouncement(item, dismissed)));

      // Keep the date/time information that appeared in the previous announcement popup.
      const clock = document.createElement("p");
      clock.className = "announcement-clock";
      clock.setAttribute("aria-label", "Current local date and time");
      const dateLine = document.createElement("span");
      dateLine.textContent = "Here's today's date! ";
      const time = document.createElement("time");
      const date = document.createElement("span");
      const day = document.createElement("span");
      clock.append(dateLine, time, document.createTextNode(" · "), date, document.createTextNode(" · "), day);
      region.prepend(clock);
      const updateClock = () => {
        const now = new Date();
        time.textContent = now.toLocaleTimeString();
        date.textContent = now.toLocaleDateString();
        day.textContent = now.toLocaleString("default", { weekday: "long" });
      };
      updateClock();
      window.setInterval(updateClock, 1000);

      document.body.prepend(region);
    } catch (error) {
      console.error("Announcements could not be loaded:", error);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", loadAnnouncements, { once: true });
  } else {
    loadAnnouncements();
  }
})();
