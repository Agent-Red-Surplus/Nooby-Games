document.addEventListener('DOMContentLoaded', () => {

    generateFooter();

    const timeElement = document.getElementById('time');
    const dateElement = document.getElementById('date');
    const dayElement = document.getElementById('day');

    if (timeElement || dateElement || dayElement) {
        updateTime();
        setInterval(updateTime, 1000);
    }

    const gameContainer = document.getElementById('game-container');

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
            for (let game of games) {
                if (isElementInViewport(game)) {
                    game.classList.add('in-view');
                } else {
                    game.classList.remove('in-view');
                }
            }
        }

        window.addEventListener('scroll', checkPosition);
        window.addEventListener('load', checkPosition);

        function filterAndSearchGames() {
            const searchText = searchInput ? searchInput.value.toLowerCase() : '';
            const games = document.querySelectorAll('.content');
            let hasResults = false;
            
            if(resultsContainer) {
                resultsContainer.innerHTML = '';
            }

            games.forEach(game => {
                const gameTitle = game.querySelector('h3').textContent.toLowerCase();
                const gameCategory = game.dataset.category ? game.dataset.category.toLowerCase() : '';
                const matchesCategory = currentCategory === 'all' || gameCategory === currentCategory;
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
            button.addEventListener('click', function() {
                currentCategory = this.dataset.category.toLowerCase();
                filterAndSearchGames();
            });
        });

        filterAndSearchGames();
    }
});

function createGameCard(game) {
    const gameCard = document.createElement('div');
    gameCard.className = 'content game-card';
    gameCard.dataset.category = game.category;

    const gameLink = document.createElement('a');
    gameLink.href = game.url;

    const gameImage = document.createElement('img');
    gameImage.className = 'game-card-image';
    gameImage.src = game.image;
    gameImage.alt = game.alt;

    const gameTitle = document.createElement('h3');
    gameTitle.textContent = game.title;

    const gameDescription = document.createElement('p');
    gameDescription.textContent = game.description;

    gameLink.appendChild(gameImage);
    gameLink.appendChild(gameTitle);
    gameLink.appendChild(gameDescription);
    gameCard.appendChild(gameLink);

    return gameCard;
}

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
            const gameCard = createGameCard(game);
            gameContainer.appendChild(gameCard);
        });
    } else {
        if(gameContainer) {
            console.error('Game container found, but games data not found. Make sure gameData.js is loaded.');
        }
    }
}

function updateTime() {
    const timeElement = document.getElementById('time');
    const dateElement = document.getElementById('date');
    const dayElement = document.getElementById('day');
    const now = new Date();
    const hours = now.getHours().toString().padStart(2, '0');
    const minutes = now.getMinutes().toString().padStart(2, '0');
    const seconds = now.getSeconds().toString().padStart(2, '0');
    const timeString = `${hours}:${minutes}:${seconds}`;

    if (timeElement) timeElement.textContent = timeString;
    if (dateElement) dateElement.textContent = now.toDateString();
    if (dayElement) dayElement.textContent = now.toLocaleString('default', { weekday: 'long' });
}
