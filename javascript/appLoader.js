document.addEventListener('DOMContentLoaded', () => {
    const urlParams = new URLSearchParams(window.location.search);
    const appId = urlParams.get('id');

    if (appId && apps[appId]) {
        const app = apps[appId];
        document.title = app.title;
        document.getElementById('appTitle').textContent = app.title;
        document.getElementById('appLink').href = app.originalUrl;

        const iframeElement = document.getElementById('appFrame');
        const loadingScreenElement = document.getElementById('loadingScreen');

        loadingScreenElement.style.display = 'block';

        const minLoadTime = 3500; // 3.5 seconds in milliseconds
        const loadStartTime = Date.now();

        iframeElement.src = app.originalUrl;

        iframeElement.onload = function() {
            const loadEndTime = Date.now();
            const loadDuration = loadEndTime - loadStartTime;

            if (loadDuration < minLoadTime) {
                setTimeout(() => {
                    fadeOutLoadingScreen();
                }, minLoadTime - loadDuration);
            } else {
                fadeOutLoadingScreen();
            }

            try {
                const linkElement = document.createElement('link');
                linkElement.href = '../styles.css';
                linkElement.rel = 'stylesheet';
                linkElement.type = 'text/css';
                iframeElement.contentDocument.head.appendChild(linkElement);
            } catch (e) {
                console.error('Error loading CSS into iframe:', e);
            }
            this.style.display = 'block';
        };

        function fadeOutLoadingScreen() {
            let opacity = 1;
            const fadeEffect = setInterval(() => {
                if (opacity > 0) {
                    opacity -= 0.1;
                    loadingScreenElement.style.opacity = opacity;
                } else {
                    clearInterval(fadeEffect);
                    loadingScreenElement.style.display = 'none';
                }
            }, 50);
        }

        const fullscreenButtonElement = document.getElementById('fullscreenButton');
        if (fullscreenButtonElement) {
            fullscreenButtonElement.addEventListener('click', function() {
                if (iframeElement.requestFullscreen) {
                    iframeElement.requestFullscreen();
                } else if (iframeElement.mozRequestFullScreen) {
                    iframeElement.mozRequestFullScreen();
                } else if (iframeElement.webkitRequestFullscreen) {
                    iframeElement.webkitRequestFullscreen();
                } else if (iframeElement.msRequestFullscreen) {
                    iframeElement.msRequestFullscreen();
                }
            });
        }

        // Add controls and credits information to the appInfo div
        const appInfoContainerElement = document.getElementById('appInfo');
        let appInfoHTML = '';

        if (app.controls) {
            appInfoHTML += `<div class="controls"><h3>Controls:</h3>${app.controls}</div>`;
        }

        if (app.credits) {
            appInfoHTML += `<div class="credits"><h3>Credits:</h3>${app.credits}</div>`;
        }

        if (appInfoHTML) {
            appInfoContainerElement.innerHTML = appInfoHTML;
        } else {
            appInfoContainerElement.style.display = 'none';
        }

        iframeElement.addEventListener('error', function() {
            console.error('Failed to load app');
            this.style.display = 'none';
            document.getElementById('appTitle').textContent = 'Failed to load app';
            loadingScreenElement.style.display = 'none';
        });

        function adjustIframeHeight() {
            const windowHeight = window.innerHeight;
            const offset = 200;
            iframeElement.style.height = (windowHeight - offset) + 'px';
        }

        adjustIframeHeight();
        window.addEventListener('resize', adjustIframeHeight);
    } else {
        console.error('App not found');
        document.getElementById('appTitle').textContent = 'App Not Found';
        document.getElementById('appFrame').style.display = 'none';
        document.getElementById('appLink').style.display = 'none';
    }
});
