document.addEventListener('DOMContentLoaded', () => {
    const appContainer = document.getElementById('app-container');
    const appFrame = document.getElementById('appFrame');
    const appTitle = document.getElementById('appTitle');
    const fullscreenButton = document.getElementById('fullscreenButton');
    const appInfo = document.getElementById('appInfo');
    const loadingScreen = document.getElementById('loadingScreen');
    const appLinkButton = document.getElementById('appLink'); // Get the link button

    if (appContainer) {
        generateAppElements(appContainer);
        setupSearch();
    } else if (appFrame) {
        loadAppInIframe(); // Call a different function for loading in iframe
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
            console.error('App data not found');
        }
    }

    function setupSearch() {
        const searchInput = document.getElementById('query');
        const resultsContainer = document.getElementById('search-results');

        if (searchInput) {
            searchInput.addEventListener('input', () => {
                const searchText = searchInput.value.toLowerCase();
                const appElements = document.querySelectorAll('.content');
                let hasResults = false;

                appElements.forEach(appElement => {
                    const appTitleText = appElement.querySelector('h3').textContent.toLowerCase();
                    if (appTitleText.includes(searchText)) {
                        appElement.style.display = '';
                        hasResults = true;
                    } else {
                        appElement.style.display = 'none';
                    }
                });

                if (resultsContainer) {
                    resultsContainer.innerHTML = hasResults ? '' : '<div class="no-results">No results found</div>';
                }
            });
        }
    }

    function loadAppInIframe() {
        const urlParams = new URLSearchParams(window.location.search);
        const appId = urlParams.get('id');

        if (appId && apps[appId]) {
            const app = apps[appId];
            document.title = app.title;

            if (appTitle) {
                appTitle.textContent = app.title;
            } else {
                console.error('Element with ID "appTitle" not found');
            }

            // Set the iframe source to the 'url' property
            loadingScreen.style.display = 'block';
            appFrame.src = app.url;

            // Set the 'href' of the link button to the 'originalUrl'
            appLinkButton.href = app.originalUrl;

            const minLoadTime = 1500; // Shortened for testing, adjust as needed
            const loadStartTime = Date.now();

            appFrame.onload = function() {
                const loadEndTime = Date.now();
                const loadDuration = loadEndTime - loadStartTime;

                if (loadDuration < minLoadTime) {
                    setTimeout(() => {
                        fadeOutLoadingScreen();
                    }, minLoadTime - loadDuration);
                } else {
                    fadeOutLoadingScreen();
                }
                appFrame.style.display = 'block';
            };

            function fadeOutLoadingScreen() {
                let opacity = 1;
                const fadeEffect = setInterval(() => {
                    if (opacity > 0) {
                        opacity -= 0.1;
                        loadingScreen.style.opacity = opacity;
                    } else {
                        clearInterval(fadeEffect);
                        loadingScreen.style.display = 'none';
                    }
                }, 50);
            }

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
        } else {
            console.error('App not found');
            appTitle.textContent = 'App Not Found';
            appFrame.style.display = 'none';
            appLinkButton.style.display = 'none'; // Hide the link button if app not found
        }
    }
});
