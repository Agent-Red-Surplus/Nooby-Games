document.addEventListener('DOMContentLoaded', () => {
    const urlParams = new URLSearchParams(window.location.search);
    const appId = urlParams.get('id');

    if (appId && apps[appId]) {
        const app = apps[appId];
        document.title = app.title;
        document.getElementById('appTitle').textContent = app.title;
        document.getElementById('appLink').href = app.originalUrl;

        const iframe = document.getElementById('appFrame');
        const loadingScreen = document.getElementById('loadingScreen');

        loadingScreen.style.display = 'block';

        const minLoadTime = 3500; // 3.5 seconds in milliseconds
        const loadStartTime = Date.now();

        iframe.src = app.originalUrl;

        iframe.onload = function() {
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
                const link = document.createElement('link');
                link.href = 'styles.css';
                link.rel = 'stylesheet';
                link.type = 'text/css';
                iframe.contentDocument.head.appendChild(link);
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
                    loadingScreen.style.opacity = opacity;
                } else {
                    clearInterval(fadeEffect);
                    loadingScreen.style.display = 'none';
                }
            }, 50);
        }

        const fullscreenButton = document.getElementById('fullscreenButton');
        if (fullscreenButton) {
            fullscreenButton.addEventListener('click', function() {
                if (iframe.requestFullscreen) {
                    iframe.requestFullscreen();
                } else if (iframe.mozRequestFullScreen) {
                    iframe.mozRequestFullScreen();
                } else if (iframe.webkitRequestFullscreen) {
                    iframe.webkitRequestFullscreen();
                } else if (iframe.msRequestFullscreen) {
                    iframe.msRequestFullscreen();
                }
            });
        }

        // Add controls and credits information to the appInfo div
        const appInfoContainer = document.getElementById('appInfo');
        let appInfoHTML = '';

        if (app.controls) {
            appInfoHTML += `<div class="controls"><h3>Controls:</h3>${app.controls}</div>`;
        }

        if (app.credits) {
            appInfoHTML += `<div class="credits"><h3>Credits:</h3>${app.credits}</div>`;
        }

        if (appInfoHTML) {
            appInfoContainer.innerHTML = appInfoHTML;
        } else {
            appInfoContainer.style.display = 'none';
        }

        iframe.addEventListener('error', function() {
            console.error('Failed to load app');
            this.style.display = 'none';
            document.getElementById('appTitle').textContent = 'Failed to load app';
            loadingScreen.style.display = 'none';
        });

        function adjustIframeHeight() {
            const windowHeight = window.innerHeight;
            const offset = 200;
            iframe.style.height = (windowHeight - offset) + 'px';
        }

        adjustIframeHeight();
        window.addEventListener('resize', adjustIframeHeight);
    } else {
        console.error('App not found');
        const appTitleElement = document.getElementById('appTitle');
        const appFrameElement = document.getElementById('appFrame');
        const appLinkElement = document.getElementById('appLink');
        if (appTitleElement) appTitleElement.textContent = 'App Not Found';
        if (appFrameElement) appFrameElement.style.display = 'none';
        if (appLinkElement) appLinkElement.style.display = 'none';
    }
});
