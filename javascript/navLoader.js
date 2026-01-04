const navContainer = document.getElementById('nav-container');

function detectBasePath() {
    // 1) If a meta tag is present, use it (allows explicit overrides)
    const meta = document.querySelector('meta[name="site-base"]');
    if (meta && meta.content) {
        return meta.content.endsWith('/') ? meta.content : meta.content + '/';
    }

    // 2) If path contains /html/ we assume pages are in a subfolder and need ../
    if (window.location.pathname.includes('/html/')) {
        return '../';
    }

    // 3) Common GitHub Pages subpath pattern (example: /Nooby/)
    const parts = window.location.pathname.split('/');
    // If the first non-empty segment looks like a repo name (heuristic), use that prefix
    if (parts.length > 1 && parts[1] && parts[1] !== 'index.html') {
        // If you're hosted at /<repo>/..., use `/${repo}/`
        // Only use this if the path contains no file extension in the last segment
        if (!window.location.pathname.endsWith('.html')) {
            return `/${parts[1]}/`;
        }
    }

    // Fallback to root
    return '';
}

function generateNavBar() {
    const basePath = detectBasePath();

    const navBar = document.createElement('div');
    navBar.className = 'nav-container';
    const nav = document.createElement('nav');

    const pages = ['Home', 'Games', 'Apps', 'Movies', 'Proxy', 'Hacks', 'Credits', 'Update-log'];

    pages.forEach(pageName => {
        const btn = createNavElements(pageName, basePath);
        nav.appendChild(btn);
    });

    navBar.appendChild(nav);

    if (navContainer) {
        navContainer.appendChild(navBar);
    }
}

function createNavElements(pageName, basePath) {
    const button = document.createElement('button');
    button.className = 'navBar';
    button.textContent = pageName;
    button.addEventListener('click', () => {
        let url;
        const lower = pageName.toLowerCase();
        if (lower === 'home') {
            url = `${basePath}index.html`;
        } else {
            url = `${basePath}html/${lower}.html`;
        }
        window.location.href = url;
    });
    return button;
}

if (navContainer) {
    generateNavBar();
}