document.addEventListener('DOMContentLoaded', () => {

    const gameContainer = document.getElementById('game-container');
    const singleGameContainer = document.querySelector('.game-container');

    // --- LOGIC FOR THE GAMES.HTML PAGE (LISTING ALL GAMES) ---
    if (gameContainer) {
        generateGameElements();

        const searchInput = document.getElementById('query');
        const resultsContainer = document.getElementById('search-results');
        const categoryButtons = document.querySelectorAll('#category-buttons button');
        let currentCategory = 'all';

        function isElementInViewport(el) {
            const rect = el.getBoundingClientRect();
            const offset = 400;
            return (
                rect.top >= -offset &&
                rect.left >= -offset &&
                rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) + offset &&
                rect.right <= (window.innerWidth || document.documentElement.clientWidth) + offset
            );
        }

        function checkPosition() {
            const games = document.querySelectorAll('.content');
            for (const game of games) {
                if (isElementInViewport(game)) {
                    game.classList.add('in-view');
                } else {
                    game.classList.remove('in-view');
                }
            }
        }

        window.addEventListener('scroll', checkPosition);
        window.addEventListener('load', () => setTimeout(checkPosition, 500));

        function filterAndSearchGames() {
            const searchText = searchInput ? searchInput.value.toLowerCase().trim() : '';
            const games = document.querySelectorAll('.content');
            let hasResults = false;

            if (resultsContainer) {
                resultsContainer.innerHTML = '';
            }

            games.forEach(game => {
                const gameCategories = game.dataset.categories ? game.dataset.categories.toLowerCase().split(',') : ['all'];
                const gameTitle = game.querySelector('h3').textContent.toLowerCase();

                const matchesCategory = currentCategory === 'all' || gameCategories.includes(currentCategory);
                const matchesSearch = gameTitle.includes(searchText);

                if (matchesCategory && matchesSearch) {
                    game.classList.remove('hidden');
                    hasResults = true;
                } else {
                    game.classList.add('hidden');
                }
            });

            if (resultsContainer && !hasResults) {
                resultsContainer.innerHTML = '<div class="no-results">No results found</div>';
            }

            checkPosition();
        }

        if (searchInput) {
            searchInput.addEventListener('input', filterAndSearchGames);
        }

        categoryButtons.forEach(button => {
            button.addEventListener('click', function () {
                categoryButtons.forEach(btn => btn.classList.remove('active'));
                this.classList.add('active');

                currentCategory = this.dataset.category.toLowerCase();
                filterAndSearchGames();
            });
        });

        filterAndSearchGames();
    }
    // --- LOGIC FOR THE GAME-TEMPLATE.HTML PAGE (SINGLE GAME) ---
    else if (singleGameContainer) {
        const urlParams = new URLSearchParams(window.location.search);
        const gameId = urlParams.get('id');

        const pageTitleElement = document.getElementById('pageTitle');
        const gameTitleElement = document.getElementById('gameTitle');
        const gameFrameElement = document.getElementById('gameFrame');
        const gameLinkElement = document.getElementById('gameLink');
        const gameInfoElement = document.getElementById('gameInfo');
        const fullscreenButton = document.getElementById('fullscreenButton');
        const loadingScreen = document.getElementById('loadingScreen');

        if (!gameId || typeof games === 'undefined' || !games[gameId]) {
            console.error(`Game data for ID '${gameId}' not found.`);
            if (typeof handle404 === 'function') {
                handle404();
            }
            return;
        }

        const game = games[gameId];

        if (pageTitleElement) {
            pageTitleElement.textContent = game.title;
        }
        if (gameTitleElement) {
            gameTitleElement.textContent = game.title;
        }

        if (gameFrameElement) {
            gameFrameElement.src = game.originalUrl;
            gameFrameElement.addEventListener('load', () => {
                if (loadingScreen) {
                    loadingScreen.style.display = 'none';
                }
            });
        }

        if (gameLinkElement) {
            gameLinkElement.href = game.originalUrl;
        }

        if (game.controls && gameInfoElement) {
            const controlsContainer = document.createElement('div');
            controlsContainer.innerHTML = `<h3>Controls & Info</h3>${game.controls}`;
            gameInfoElement.appendChild(controlsContainer);
        } else if (gameInfoElement) {
            gameInfoElement.innerHTML = `<h2>Controls & Info<h2>
        <p>No controls or info available for this game.</p>`;
        }

        if (fullscreenButton && gameFrameElement) {
            fullscreenButton.addEventListener('click', () => {
                if (gameFrameElement.requestFullscreen) {
                    gameFrameElement.requestFullscreen();
                } else if (gameFrameElement.mozRequestFullScreen) {
                    gameFrameElement.mozRequestFullScreen();
                } else if (gameFrameElement.webkitRequestFullscreen) {
                    gameFrameElement.webkitRequestFullscreen();
                } else if (gameFrameElement.msRequestFullscreen) {
                    gameFrameElement.msRequestFullscreen();
                }
            });
        }

        if (typeof initializeRatingSystem === 'function') {
            initializeRatingSystem(gameId);
        }

        if (loadingScreen) {
            loadingScreen.style.display = 'block';
        }
    }
});

// This function is only used by the games.html page.
function generateGameElements() {
    const gameContainer = document.getElementById('game-container');

    if (gameContainer && typeof games !== 'undefined') {
        const sortedGames = Object.entries(games).sort((a, b) => {
            const titleA = a[1].title.toLowerCase();
            const titleB = b[1].title.toLowerCase();
            const [nameA, numA] = titleA.split(/\s+/);
            const [nameB, numB] = titleB.split(/\s+/);

            if (nameA === nameB && numA && numB) {
                return parseInt(numA) - parseInt(numB);
            }
            return titleA.localeCompare(titleB);
        });

        sortedGames.forEach(([id, game]) => {
            const gameElement = document.createElement('div');
            gameElement.className = 'content';

            let categories = [];
            if (Array.isArray(game.categories)) {
                categories = game.categories;
            } else if (game.category) {
                categories = [game.category];
            } else {
                categories = ['all'];
            }
            gameElement.dataset.categories = categories.map(c => c.toLowerCase()).join(',');

            gameElement.innerHTML = `
                <a href="${game.url}">
                    <h3>${game.title}</h3>
                    <img src="${game.image}" class='img' alt="${game.alt || game.title}" />
                    <p>${game.description}</p>
                </a>
            `;
            gameContainer.appendChild(gameElement);
        });
    } else {
        if (gameContainer) {
            console.error('Game container found, but games data not found. Make sure gameData.js is loaded.');
        }
    }
}