document.addEventListener('DOMContentLoaded', () => {
    generateGameElements();
    // generateFooter(); // This function call should be in footer.js
    const searchInput = document.getElementById('query');
    const resultsContainer = document.getElementById('search-results');
    const categoryButtons = document.querySelectorAll('#category-buttons button');
    let currentCategory = 'all'; // Changed from 'All' to 'all' to match data-category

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

    if (searchInput) {
        searchInput.addEventListener('input', () => {
            filterGames(currentCategory, searchInput.value.toLowerCase());
        });
    }

    function filterGames(category, searchText = '') {
        const games = document.querySelectorAll('.content');
        let hasResults = false;

        games.forEach(game => {
            const gameCategory = game.dataset.category;
            const gameTitle = game.querySelector('h3').textContent.toLowerCase();
            const matchesCategory = category === 'all' || gameCategory === category;
            const matchesSearch = gameTitle.includes(searchText);
    
            if (matchesCategory && matchesSearch) {
                game.classList.remove('hidden');
                hasResults = true;
            } else {
                game.classList.add('hidden');
            }
        });
    
        if (resultsContainer) {
            if (!hasResults && searchText) {
                resultsContainer.innerHTML = '<div class="no-results">No results found</div>';
            } else {
                resultsContainer.innerHTML = '';
            }
        }
    
        checkPosition();
    }

    categoryButtons.forEach(button => {
        button.addEventListener('click', function() {
            currentCategory = this.dataset.category;
            filterGames(currentCategory, searchInput.value.toLowerCase());
        });
    });
    
    // Initial filter and visibility check on page load
    filterGames(currentCategory, searchInput ? searchInput.value.toLowerCase() : '');
    checkPosition();
});

function generateGameElements() {
    const gameContainer = document.getElementById('game-container');

    if (gameContainer && typeof games !== 'undefined') {
        // Sort games array
        const sortedGames = Object.entries(games).sort((a, b) => {
            const titleA = a[1].title.toLowerCase();
            const titleB = b[1].title.toLowerCase();

            // Extract the name and number parts
            const [nameA, numA] = titleA.split(/\s+/);
            const [nameB, numB] = titleB.split(/\s+/);

            // If the names are the same and both have numbers, sort numerically
            if (nameA === nameB && numA && numB) {
                return parseInt(numA) - parseInt(numB);
            }

            // Otherwise, sort alphabetically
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