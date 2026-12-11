document.addEventListener('DOMContentLoaded', () => {
    const appContainer = document.getElementById('app-container');
    const appFrame = document.getElementById('appFrame');
    const appTitleDisplay = document.getElementById('appTitle');
    const fullscreenButton = document.getElementById('fullscreenButton');
    const appInfoArea = document.getElementById('appInfo');
    const appLinkButton = document.getElementById('appLink'); // Get the link button

    // Helper to check if element is in viewport
    function isElementInViewport(el) {
        const rect = el.getBoundingClientRect();
        return (
            rect.top < window.innerHeight &&
            rect.bottom > 0
        );
    }

    // Animation trigger for app cards
    function checkPosition() {
        const appElements = document.querySelectorAll('.content');
        for (let appEl of appElements) {
            if (isElementInViewport(appEl)) {
                appEl.classList.add('in-view');
            } else {
                appEl.classList.remove('in-view');
            }
        }
    }

    if (appContainer) {
        // This is the apps list page
        generateAppElements(appContainer);
        setupAppSearch();
        checkPosition();
        window.addEventListener('scroll', checkPosition);
        window.addEventListener('resize', checkPosition);
        window.addEventListener('load', checkPosition);
    } else if (appFrame) {
        // This is the individual app page
        loadApp();
    }

    function generateAppElements(container) {
        if (typeof apps !== 'undefined') {
            const sortedApps = Object.entries(apps).sort((a, b) =>
                a[1].title.toLowerCase().localeCompare(b[1].title.toLowerCase())
            );

            sortedApps.forEach(([id, app]) => {
                const appElement = document.createElement('div');
                appElement.className = 'content';
                appElement.innerHTML = `
                    <a href="app-template.html?id=${id}">
                        <h3>${app.title}</h3>
                        <img src="${app.image}" class='img' alt="${app.title}" />
                        <p>${app.description}</p>
                    </a>
                `;
                container.appendChild(appElement);
            });
        } else {
            console.error('Apps data not found');
        }
    }

    function setupAppSearch() {
        const searchInput = document.getElementById('query');
        const resultsContainer = document.getElementById('search-results');

        if (searchInput) {
            searchInput.addEventListener('input', () => {
                const searchText = searchInput.value.toLowerCase();
                const appsElements = document.querySelectorAll('.content');
                let hasResults = false;

                appsElements.forEach(appElement => {
                    const appTitle = appElement.querySelector('h3').textContent.toLowerCase();
                    if (appTitle.includes(searchText)) {
                        appElement.style.display = '';
                        hasResults = true;
                    } else {
                        appElement.style.display = 'none';
                    }
                });

                if (resultsContainer) {
                    resultsContainer.innerHTML = hasResults ? '' : '<div class="no-results">No results found</div>';
                }
                checkPosition(); // Update animation after search
            });
        }
    }

    function loadApp() {
        const urlParams = new URLSearchParams(window.location.search);
        const appId = urlParams.get('id');

        if (appId && apps[appId]) {
            const app = apps[appId];
            document.title = app.title;
            appTitleDisplay.textContent = app.title;

            appFrame.src = app.originalUrl;
            appFrame.style.display = 'block';

            // Set the link for the "Link to the app" button
            if (appLinkButton) {
                appLinkButton.href = app.originalUrl; // Use the actual app URL
            }

            // Adjust frame size (you can tweak these values)
            appFrame.style.width = '100%';
            appFrame.style.height = '80vh';

            if (fullscreenButton) {
                fullscreenButton.addEventListener('click', () => {
                    if (appFrame.requestFullscreen) {
                        appFrame.requestFullscreen();
                    } else if (appFrame.mozRequestFullScreen) {
                        appFrame.mozRequestFullScreen();
                    } else if (appFrame.webkitRequestFullscreen) {
                        appFrame.webkitRequestFullscreen();
                    } else if (appFrame.msRequestFullscreen) {
                        appFrame.msRequestFullscreen();
                    }
                });
            }

            let appInfoHTML = '';
            if (app.controls) {
                appInfoHTML += `<div class="controls"><h3>Controls:</h3>${app.controls}</div>`;
            }
            if (app.credits) {
                appInfoHTML += `<div class="credits"><h3>Credits:</h3>${app.credits}</div>`;
            }
            appInfoArea.innerHTML = appInfoHTML || '';
            appInfoArea.style.display = appInfoHTML ? 'block' : 'none';

        } else {
            console.error('App not found');
            appTitleDisplay.textContent = 'App Not Found';
            appFrame.style.display = 'none';
        }
    }
});