document.addEventListener('DOMContentLoaded', () => {
    generateGameElements();
    generateFooter();
    const searchInput = document.getElementById('query');
    const resultsContainer = document.getElementById('search-results');
    const categoryButtons = document.querySelectorAll('#category-buttons button');
    let currentCategory = 'All';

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

    // This is the single, unified function that handles all filtering.
    // It's the only place where game elements are hidden or shown.
    function filterAndSearchGames() {
        const searchText = searchInput ? searchInput.value.toLowerCase() : '';
        const games = document.querySelectorAll('.content');
        let hasResults = false;
        resultsContainer.innerHTML = '';

        games.forEach(game => {
            const gameTitle = game.querySelector('h3').textContent.toLowerCase();
            const gameCategory = game.dataset.category;

            // This is the core logic. It correctly checks both the category and the search text.
            const matchesCategory = currentCategory === 'All' || gameCategory === currentCategory;
            const matchesSearch = gameTitle.includes(searchText);

            if (matchesCategory && matchesSearch) {
                game.classList.remove('hidden');
                hasResults = true;
            } else {
                game.classList.add('hidden');
            }
        });

        if (!hasResults) {
            resultsContainer.innerHTML = '<div class="no-results">No results found</div>';
        } else {
            resultsContainer.innerHTML = '';
        }

        checkPosition();
    }

    // Event listeners for the search input and category buttons now only call the unified function.
    if (searchInput) {
        searchInput.addEventListener('input', filterAndSearchGames);
    }

    categoryButtons.forEach(button => {
        button.addEventListener('click', function() {
            currentCategory = this.dataset.category;
            filterAndSearchGames();
        });
    });

    // An initial call to set up the game list on page load.
    filterAndSearchGames();
});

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
            gameElement.dataset.category = game.category;
            gameElement.innerHTML = `
                <a href="${game.url}">
                    <h3>${game.title}</h3>
                    <img src="${game.image}" class='img' />
                    <p>${game.description}</p>
                </a>
            `;
            gameContainer.appendChild(gameElement);
        });
    } else {
        console.error('Game container or games data not found');
    }
}

const timeElement = document.getElementById('time');
const dateElement = document.getElementById('date');
const dayElement = document.getElementById('day');

function updateTime() {
    const now = new Date();
    const hours = now.getHours().toString().padStart(2, '0');
    const minutes = now.getMinutes().toString().padStart(2, '0');
    const seconds = now.getSeconds().toString().padStart(2, '0');
    const timeString = `${hours}:${minutes}:${seconds}`;
    if (timeElement) timeElement.textContent = timeString;

    const dateString = now.toDateString();
    if (dateElement) dateElement.textContent = dateString;

    const dayString = now.toLocaleString('default', { weekday: 'long' });
    if (dayElement) dayElement.textContent = dayString;
}

if (timeElement || dateElement || dayElement) {
    updateTime();
    setInterval(updateTime, 1000);
}