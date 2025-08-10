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

    // This is the new, centralized function for filtering and searching.
    // It's the only function that should ever modify the game visibility.
    function filterAndSearchGames() {
        const searchText = searchInput ? searchInput.value.toLowerCase() : '';
        const games = document.querySelectorAll('.content');
        let hasResults = false;
        resultsContainer.innerHTML = '';

        games.forEach(game => {
            const gameTitle = game.querySelector('h3').textContent.toLowerCase();
            const gameCategory = game.dataset.category;
            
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

    // This block is no longer needed since its logic is now in filterAndSearchGames
    // if (searchInput) {
    //     searchInput.addEventListener('input', () => {
    //         const searchText = searchInput.value.toLowerCase();
    //         const games = document.querySelectorAll('.content');
    //         let hasResults = false;
    //         resultsContainer.innerHTML = '';

    //         games.forEach(game => {
    //             const gameTitle = game.querySelector('h3').textContent.toLowerCase();
    //             if (gameTitle.includes(searchText)) {
    //                 game.classList.remove('hidden');
    //                 hasResults = true;
    //             } else {
    //                 game.classList.add('hidden');
    //             }
    //         });

    //         if (!hasResults) {
    //             resultsContainer.innerHTML = '<div class="no-results">No results found</div>';
    //         } else {
    //             resultsContainer.innerHTML = '';
    //         }

    //         checkPosition();
    //     });
    // }

    // Removed the separate filterGamesByCategory function
    // function filterGamesByCategory(category) {
    //     currentCategory = category; 
    //     const games = document.querySelectorAll('.content');
    //     games.forEach(game => {
    //         const gameCategory = game.dataset.category;
    //         const searchText = searchInput ? searchInput.value.toLowerCase() : '';
    //         const gameTitle = game.querySelector('h3').textContent.toLowerCase();
    //         const matchesCategory = category === 'All' || gameCategory === category;
    //         const matchesSearch = gameTitle.includes(searchText);
    
    //         if (matchesCategory && matchesSearch) {
    //             game.classList.remove('hidden');
    //         } else {
    //             game.classList.add('hidden');
    //         }
    //     });
    //     checkPosition();
    // }

    // Now both the search and category buttons call the same function
    if (searchInput) {
        searchInput.addEventListener('input', filterAndSearchGames);
    }

    categoryButtons.forEach(button => {
        button.addEventListener('click', function() {
            currentCategory = this.dataset.category;
            filterAndSearchGames(); // Call the unified function
        });
    });

    filterAndSearchGames(); // Initial call to display all games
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