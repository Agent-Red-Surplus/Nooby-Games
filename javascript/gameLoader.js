document.addEventListener('DOMContentLoaded', () => {

    const gameListContainer = document.getElementById('game-container');
    const singleGameBox = document.querySelector('body > .box .game-container'); // Selector for game-template.html

    // --- LOGIC FOR THE GAMES.HTML PAGE (LISTING ALL GAMES) ---
    if (gameListContainer) {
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
    else if (singleGameBox) {
        const urlParams = new URLSearchParams(window.location.search);
        const gameId = urlParams.get('id');

        const pageTitleElement = document.getElementById('pageTitle');
        const gameTitleElement = document.getElementById('gameTitle');
        const playerContainer = document.getElementById('game-player-container');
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
        
        // --- Automatically detect game type and core ---
        getGameInfoFromUrl(game);

        if (pageTitleElement) {
            pageTitleElement.textContent = game.title;
        }
        if (gameTitleElement) {
            gameTitleElement.textContent = game.title;
        }
        
        // --- Dynamic Game Loading Logic ---
        if (playerContainer) {
            if (loadingScreen) {
                loadingScreen.style.display = 'block';
            }
            
            playerContainer.innerHTML = ''; // Clear container

            // Load the correct game type based on auto-detection
            switch (game.gameType) {
                case 'html5':
                    loadHtml5Game(game, playerContainer, loadingScreen);
                    break;
                case 'ruffle':
                    loadRuffleGame(game, playerContainer, loadingScreen);
                    break;
                case 'emulatorjs':
                    loadEmulatorJSGame(game, playerContainer, loadingScreen);
                    break;
                default:
                    console.error('Unknown or unsupported game type for:', game.originalUrl);
                    playerContainer.innerHTML = '<p style="color:white;text-align:center;">Error: This file type is not supported.</p>';
                    if (loadingScreen) loadingScreen.style.display = 'none';
            }
        }

        // --- Load Controls/Info ---
        if (game.controls && gameInfoElement) {
            const controlsContainer = document.createElement('div');
            controlsContainer.innerHTML = `<h3>Controls & Info</h3>${game.controls}`;
            gameInfoElement.appendChild(controlsContainer);
        } else if (gameInfoElement) {
            gameInfoElement.innerHTML = `<h2>Controls & Info<h2>
        <p>No controls or info available for this game.</p>`;
        }

        // --- Fullscreen button logic ---
        if (fullscreenButton && playerContainer) {
            fullscreenButton.addEventListener('click', () => {
                const gameElement = playerContainer.firstChild; 
                
                if (!gameElement) {
                    console.error("No game element found to make fullscreen.");
                    return;
                }

                if (gameElement.requestFullscreen) {
                    gameElement.requestFullscreen();
                } else if (gameElement.mozRequestFullScreen) {
                    gameElement.mozRequestFullScreen();
                } else if (gameElement.webkitRequestFullscreen) {
                    gameElement.webkitRequestFullscreen();
                } else if (gameElement.msRequestFullscreen) {
                    gameElement.msRequestFullscreen();
                }
            });
        }

        // --- Initialize Save Manager ---
        if (typeof initializeSaveManager === 'function') {
            initializeSaveManager(game);
        }

        // --- Initialize Rating System ---
        if (typeof initializeRatingSystem === 'function') {
            initializeRatingSystem(gameId);
        }
    }
});

// ===================================================================
// --- HELPER FUNCTIONS ---
// ===================================================================

/**
 * Analyzes a game's originalUrl to automatically add
 * gameType and core properties to the game object.
 * @param {object} game - The game object from gameData.js
 */
function getGameInfoFromUrl(game) {
    if (!game || !game.originalUrl) {
        game.gameType = 'unknown';
        return;
    }
    
    // Use a URL object to safely handle query strings or hashes
    const pathname = new URL(game.originalUrl, window.location.origin).pathname;
    const url = pathname.toLowerCase();
    
    // Helper to check for multiple extensions
    const hasExt = (exts) => exts.some(ext => url.endsWith(ext));

    // 1. Ruffle (Flash)
    if (hasExt(['.swf'])) {
        game.gameType = 'ruffle';
        return;
    }
    
    // 2. HTML5 (index.html or a folder)
    if (hasExt(['.html', '/'])) {
        game.gameType = 'html5';
        return;
    }
    
    // 3. EmulatorJS Cores
    // This object maps cores to their file extensions.
    const coreMap = {
        'snes': ['.sfc', '.smc'],
        'nes': ['.nes'],
        'gba': ['.gba'],
        'gbc': ['.gbc'],
        'gb': ['.gb'],
        'nds': ['.nds'],
        'n64': ['.n64', '.z64'],
        'psx': ['.cue', '.bin', '.chd', '.pbp', '.m3u'],
        'genesis': ['.gen', '.md', '.bin'], // Use 'genesis' for Genesis/Mega Drive
        'segaCD': ['.cue', '.chd'], // Often covered by genesis core, but can be separate
        'gg': ['.gg'], // Game Gear, often covered by genesis core
        'sms': ['.sms'], // Sega Master System
        'sega32x': ['.32x'],
        'segaSaturn': ['.cue', '.bin', '.chd'],
        'a2600': ['.a26'],
        'a7800': ['.a78'],
        'a5200': ['.a52'],
        'lynx': ['.lnx'],
        'jaguar': ['.j64', '.jag'],
        'vb': ['.vb'], // Virtual Boy
        'wswan': ['.ws', '.wsc'], // WonderSwan
        'ngp': ['.ngp', '.ngc'], // Neo Geo Pocket
        'pce': ['.pce'], // PC Engine / TurboGrafx-16
        'psp': ['.iso', '.cso'],
        'dos': ['.zip', '.dosz'] // DOSBox
    };

    // Find the matching core
    for (const core in coreMap) {
        if (hasExt(coreMap[core])) {
            game.gameType = 'emulatorjs';
            game.core = core;
            
            // Special case: GBA/GBC use the 'gba' core (mgba)
            if (core === 'gbc' || core === 'gb') {
                game.core = 'gba';
            }
            
            // Special case: Genesis/MD, GameGear, SegaCD can use 'genesis' core
            if (core === 'gg' || core === 'segaCD' || core === 'sms') {
                game.core = 'genesis';
            }
            
            return;
        }
    }
    
    // Default: If no match, set as unknown
    game.gameType = 'unknown';
}


/**
 * Loads an HTML5 game into an iframe.
 */
function loadHtml5Game(game, container, loadingScreen) {
    const iframe = document.createElement('iframe');
    iframe.src = game.originalUrl;
    iframe.title = game.title;
    iframe.id = "gameFrame"; // Give it an ID
    iframe.setAttribute('allowfullscreen', 'true');
    
    iframe.addEventListener('load', () => {
        if (loadingScreen) {
            loadingScreen.style.display = 'none';
        }
    });
    container.appendChild(iframe);
}

/**
 * Loads a Flash (.swf) game using Ruffle.
 */
function loadRuffleGame(game, container, loadingScreen) {
    const embed = document.createElement('embed');
    embed.src = game.originalUrl;
    embed.type = "application/x-shockwave-flash"; // Required for Ruffle
    
    container.appendChild(embed);

    setTimeout(() => {
        if (loadingScreen) {
            loadingScreen.style.display = 'none';
        }
    }, 1500); // 1.5 second delay
}

/**
 * Loads a ROM using EmulatorJS.
 */
function loadEmulatorJSGame(game, container, loadingScreen) {
    if (typeof EJS_start === 'undefined') {
        console.error("EmulatorJS is not loaded. Make sure the script path in game-template.html is correct.");
        container.innerHTML = '<p style="color:white;text-align:center;">Error: EmulatorJS not found.</p>';
        if (loadingScreen) loadingScreen.style.display = 'none';
        return;
    }

    if (!game.core) {
        console.error("No core specified for EmulatorJS game:", game.title);
        container.innerHTML = '<p style="color:white;text-align:center;">Error: No core specified.</p>';
        if (loadingScreen) loadingScreen.style.display = 'none';
        return;
    }

    const gameDiv = document.createElement('div');
    gameDiv.id = 'game';
    container.appendChild(gameDiv);

    // Set global EmulatorJS config variables
    window.EJS_player = '#game';
    window.EJS_core = game.core;
    window.EJS_gameUrl = game.originalUrl;
    
    // --- IMPORTANT: This path MUST be correct ---
    window.EJS_pathtodata = '../javascript/emulatorjs/data/'; 
    
    // --- BIOS & Settings ---
    // You may need to provide BIOS files for certain cores (e.g., PSX, GBA, NDS)
    window.EJS_biosUrl = ''; 
    
    // Required for some cores like PSP and NDS
    if (game.core === 'psp' || game.core === 'nds') {
        window.EJS_threads = true;
    }

    // This callback hides the loading screen once the game is running
    window.EJS_onGameStart = () => {
        if (loadingScreen) {
            loadingScreen.style.display = 'none';
        }
    };

    // Start the emulator
    EJS_start();
}

/**
 * Generates the game elements for the main games list page.
 * (This is your original function)
 */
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