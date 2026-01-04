// Robust search widget for root and /html/ pages.
// Runs everywhere except on pages that have their own local search/loader
// (games, movies, apps, single game/movie/app pages).

const SEARCH_PAGES = [
  'index.html', 'games.html', 'movies.html', 'proxy.html',
  'hacks.html', 'credits.html', 'update-log.html', 'projects.html', 'apps.html'
];

const RESULT_IDS = ['search-results', 'searchResults'];
const INPUT_IDS = ['query', 'searchInput'];

// Detect basePath depending on current page (pages in /html/ use ../)
const basePath = window.location.pathname.includes('/html/') ? '../' : '';

async function fetchAndParse(url) {
  try {
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) return null;
    const txt = await res.text();
    return new DOMParser().parseFromString(txt, 'text/html');
  } catch (e) {
    console.error('fetch error', url, e);
    return null;
  }
}

async function searchSite(query) {
  const results = [];
  if (!query) return results;
  const q = query.toLowerCase();

  for (const p of SEARCH_PAGES) {
    const doc = await fetchAndParse(basePath + p);
    if (!doc) continue;

    // Search useful textual elements
    const candidates = Array.from(doc.querySelectorAll('h1,h2,h3,h4,p,li,a'));
    for (const el of candidates) {
      const text = (el.textContent || '').trim();
      if (text && text.toLowerCase().includes(q)) {
        results.push({
          url: basePath + p + (el.id ? `#${el.id}` : ''),
          title: p.replace('.html', ''),
          snippet: text.substring(0, 160) + (text.length > 160 ? '...' : '')
        });
      }
    }
  }
  return results;
}

function getElementByAnyId(ids) {
  for (const id of ids) {
    const el = document.getElementById(id);
    if (el) return el;
  }
  return null;
}

function displayResults(results) {
  const container = getElementByAnyId(RESULT_IDS);
  if (!container) return;
  container.innerHTML = '';

  if (!results.length) {
    container.innerHTML = '<div class="no-results">No matching results found.</div>';
    return;
  }

  const ul = document.createElement('ul');
  results.forEach(r => {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = r.url;
    a.textContent = r.title;
    a.style.fontWeight = 'bold';
    li.appendChild(a);
    li.appendChild(document.createTextNode(' — ' + r.snippet));
    ul.appendChild(li);
  });
  container.appendChild(ul);
}

async function performSearch() {
  const input = getElementByAnyId(INPUT_IDS);
  if (!input) return;
  const q = input.value.trim();
  if (!q) {
    displayResults([]);
    return;
  }
  const results = await searchSite(q);
  displayResults(results);
}

document.addEventListener('DOMContentLoaded', () => {
 // If the page has a local app/game/movie UI, skip global search to avoid conflicts.
  const localSearchIndicators = [
    'game-container',         // games list page
    'game-player-container',  // single game page
    'movie-container',        // movies list page
    'movieFrame',             // single movie page
    'app-container',          // apps list page
    'appFrame'                // single app page
  ];

  for (const id of localSearchIndicators) {
    if (document.getElementById(id)) {
      // Skip global site search on this page
      // console.log(`Global search skipped due to presence of #${id}`);
      return;
    }
  }

  const input = getElementByAnyId(INPUT_IDS);
  if (!input) return;
  input.addEventListener('input', () => { performSearch(); });
  input.addEventListener('keypress', (e) => { if (e.key === 'Enter') performSearch(); });
});