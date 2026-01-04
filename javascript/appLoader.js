document.addEventListener('DOMContentLoaded', () => {
  const appListContainer = document.getElementById('app-container');
  const appFrame = document.getElementById('appFrame'); // present in app-template.html
  const appTitleEl = document.getElementById('appTitle');
  const pageTitleEl = document.getElementById('pageTitle');
  const appInfoEl = document.getElementById('appInfo');
  const fullscreenButton = document.getElementById('fullscreenButton');
  const loadingScreen = document.getElementById('loadingScreen');
  const appLink = document.getElementById('appLink');

  // --- APPS LIST PAGE ---
  if (appListContainer) {
    generateAppElements();
    return;
  }

  // --- SINGLE APP PAGE (app-template.html) ---
  if (appFrame) {
    const urlParams = new URLSearchParams(window.location.search);
    const appId = urlParams.get('id');

    if (!appId) {
      console.error("No app id provided in URL (expected ?id=<appId>)");
      if (pageTitleEl) pageTitleEl.textContent = 'App Not Found';
      return;
    }

    if (typeof apps === 'undefined' || !apps[appId]) {
      console.error(`App data for ID '${appId}' not found.`);
      if (pageTitleEl) pageTitleEl.textContent = 'App Not Found';
      return;
    }

    const app = apps[appId];

    if (pageTitleEl) pageTitleEl.textContent = app.title || 'App';
    if (appTitleEl) appTitleEl.textContent = app.title || 'App';

    // Show loadingScreen if present
    if (loadingScreen) loadingScreen.style.display = 'block';

    // Load iframe
    appFrame.src = app.originalUrl || app.url || '';
    appFrame.style.width = '100%';
    appFrame.style.height = '80vh';
    appFrame.style.border = '0';
    appFrame.title = app.title || 'App Frame';
    appFrame.onload = () => {
      if (loadingScreen) loadingScreen.style.display = 'none';
    };
    // Fallback to hide loader after timeout (in case load doesn't fire due to cross-origin)
    setTimeout(() => { if (loadingScreen) loadingScreen.style.display = 'none'; }, 5000);

    // app link
    if (appLink) {
      const target = app.originalUrl || app.url || '#';
      appLink.href = target;
      appLink.setAttribute('target', '_blank');
      appLink.setAttribute('rel', 'noopener noreferrer');
    }

    // fullscreen button
    if (fullscreenButton) {
      fullscreenButton.addEventListener('click', () => {
        const targetEl = appFrame;
        if (!targetEl) {
          console.error('No app iframe found to fullscreen.');
          return;
        }
        if (targetEl.requestFullscreen) targetEl.requestFullscreen().catch(e => console.error(e));
        else if (targetEl.webkitRequestFullscreen) targetEl.webkitRequestFullscreen();
        else if (targetEl.msRequestFullscreen) targetEl.msRequestFullscreen();
        else console.warn('Fullscreen API not supported in this browser.');
      });
    }

    // Optional: display app metadata if available
    if (appInfoEl) {
      let infoHtml = '';
      if (app.description) infoHtml += `<p>${app.description}</p>`;
      if (app.controls) infoHtml += `<p><strong>Controls:</strong> ${app.controls}</p>`;
      if (app.credits) infoHtml += `<p><strong>Credits:</strong> ${app.credits}</p>`;
      appInfoEl.innerHTML = infoHtml || '';
    }

    return;
  }

  // If we reach here, page didn't match either apps list or app template
  // Nothing to do.
});

/**
 * Generates the list of apps inside #app-container using the `apps` object from appData.js
 */
function generateAppElements() {
  const container = document.getElementById('app-container');
  if (!container) {
    console.error('generateAppElements: #app-container not found');
    return;
  }
  if (typeof apps === 'undefined') {
    console.error('generateAppElements: apps data (appData.js) is not loaded or "apps" is undefined');
    return;
  }

  Object.entries(apps).forEach(([id, a]) => {
    const div = document.createElement('div');
    div.className = 'content';
    // allow optional categories in app data
    const title = a.title || id;
    const image = a.image || '../images/app-images/default.png';
    const desc = a.description || '';
    const url = a.url || `app-template.html?id=${id}`;

    div.innerHTML = `<a href="${url}">
        <h3>${escapeHtml(title)}</h3>
        <img src="${image}" class="img" alt="${escapeHtml(title)}" onerror="this.style.display='none'">
        <p>${escapeHtml(desc)}</p>
      </a>`;
    container.appendChild(div);
  });
}

/** Small helper to escape text inserted as HTML to avoid accidental markup. */
function escapeHtml(str) {
  if (typeof str !== 'string') return '';
  return str.replace(/[&<>"']/g, (m) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
}