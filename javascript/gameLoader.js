document.addEventListener('DOMContentLoaded', () => {

    // Helper function to create a loading screen and footer.
    // Assuming these are defined elsewhere or are placeholders.
    // createLoadingScreen();
    // generateFooter();

    const gameContainer = document.getElementById('game-container');

    if (gameContainer) {
        // Generate the game elements on the page once the container is ready
        generateGameElements();

        const searchInput = document.getElementById('query');
        const resultsContainer = document.getElementById('search-results');
        const categoryButtons = document.querySelectorAll('#category-buttons button');
        let currentCategory = 'all';

        // Helper function to check if an element is in the viewport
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

        // Function to add a CSS class to games that are in view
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
        // Using a timeout to ensure all images and content are loaded before checking
        window.addEventListener('load', () => setTimeout(checkPosition, 500));

        // Main function to filter and search games
        function filterAndSearchGames() {
            const searchText = searchInput ? searchInput.value.toLowerCase().trim() : '';
            const games = document.querySelectorAll('.content');
            let hasResults = false;

            if (resultsContainer) {
                resultsContainer.innerHTML = '';
            }

            games.forEach(game => {
                // Support multiple categories
                const gameCategories = game.dataset.categories ? game.dataset.categories.toLowerCase().split(',') : ['all'];
                const gameTitle = game.querySelector('h3').textContent.toLowerCase();
                
                // Check if the game's categories include the current category
                const matchesCategory = currentCategory === 'all' || gameCategories.includes(currentCategory);
                
                // Check if the game's title matches the search text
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

            // After filtering, check positions again for any newly visible elements
            checkPosition();
        }

        if (searchInput) {
            searchInput.addEventListener('input', filterAndSearchGames);
        }

        categoryButtons.forEach(button => {
            button.addEventListener('click', function () {
                // Remove active class from all buttons
                categoryButtons.forEach(btn => btn.classList.remove('active'));
                // Add active class to the clicked button
                this.classList.add('active');
                
                currentCategory = this.dataset.category.toLowerCase();
                filterAndSearchGames();
            });
        });

        // Initial filter to show all games on page load
        filterAndSearchGames();
    }
});

// Function to generate the game elements from the `games` data object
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
            
            // Handle both single 'category' string and a 'categories' array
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