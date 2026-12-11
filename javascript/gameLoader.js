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
            // Ensure loading screen exists before trying to display it
            if (loadingScreen) {
                loadingScreen.style.display = 'block';
            } else {
                 console.warn("Loading screen element not found.");
            }
            
            playerContainer.innerHTML = ''; // Clear container ONLY IF NOT adding loading screen inside
             // If loadingScreen is moved inside playerContainer in HTML, don't clear here.
             // Instead, clear *before* adding the gameDiv in loadEmulatorJSGame, etc.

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
        } else {
             console.error("Game player container not found!");
        }

        // --- Load Controls/Info ---
        if (gameInfoElement) { // Check if the info element exists first
             if (game.controls) {
                 // Clear previous content if necessary
                 gameInfoElement.innerHTML = `<h2>Controls & Info</h2>`;
                 const controlsContainer = document.createElement('div');
                 controlsContainer.innerHTML = `<h3>Controls</h3>${game.controls}`; // Assuming game.controls is HTML
                 gameInfoElement.appendChild(controlsContainer);
             } else {
                 gameInfoElement.innerHTML = `<h2>Controls & Info</h2>
             <p>No controls or info available for this game.</p>`;
             }
        } else {
             console.warn("Game info element not found.");
        }


        // --- Fullscreen button logic ---
        if (fullscreenButton && playerContainer) {
            fullscreenButton.addEventListener('click', () => {
                // Find the actual game element (iframe, embed, #game div)
                const gameElement = playerContainer.querySelector('iframe') || playerContainer.querySelector('embed') || playerContainer.querySelector('#game');
                
                if (!gameElement) {
                    console.error("No game element (iframe, embed, or #game div) found inside player container to make fullscreen.");
                    // Maybe target the container itself as a fallback?
                    // const targetElement = playerContainer; 
                    return; 
                }
                const targetElement = gameElement; // Use the found game element

                console.log("Attempting fullscreen on:", targetElement);

                if (targetElement.requestFullscreen) {
                    targetElement.requestFullscreen().catch(err => console.error("Fullscreen Error:", err));
                } else if (targetElement.mozRequestFullScreen) { /* Firefox */
                    targetElement.mozRequestFullScreen();
                } else if (targetElement.webkitRequestFullscreen) { /* Chrome, Safari & Opera */
                    targetElement.webkitRequestFullscreen();
                } else if (targetElement.msRequestFullscreen) { /* IE/Edge */
                    targetElement.msRequestFullscreen();
                } else {
                     console.error("Fullscreen API not supported by this browser.");
                }
            });
        }

        // --- Initialize Save Manager ---
        if (typeof initializeSaveManager === 'function') {
            initializeSaveManager(game);
        } else {
             console.warn("initializeSaveManager function not found.");
        }

        // --- Initialize Rating System ---
        if (typeof initializeRatingSystem === 'function') {
            initializeRatingSystem(gameId);
        } else {
            console.warn("Rating system script not found; game ratings are unavailable.");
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
        console.error("Game object or originalUrl missing for type detection.");
        game.gameType = 'unknown';
        return;
    }
    
    let pathname;
    try {
        // Use a URL object to safely handle query strings or hashes
        // Provide a base URL in case originalUrl is relative
        pathname = new URL(game.originalUrl, window.location.origin).pathname;
    } catch(e) {
         console.error("Invalid game.originalUrl:", game.originalUrl, e);
         game.gameType = 'unknown';
         return;
    }
    
    const url = pathname.toLowerCase();
    
    // Helper to check for multiple extensions
    const hasExt = (exts) => exts.some(ext => url.endsWith(ext));

    // 1. Ruffle (Flash)
    if (hasExt(['.swf'])) {
        game.gameType = 'ruffle';
        console.log(`Detected type: ruffle for ${game.originalUrl}`);
        return;
    }
    
    // 2. HTML5 (index.html or a folder ending with /)
    if (hasExt(['.html', '/'])) {
        game.gameType = 'html5';
        console.log(`Detected type: html5 for ${game.originalUrl}`);
        return;
    }
    
    // 3. EmulatorJS Cores
    const coreMap = {
        'snes': ['.sfc', '.smc'], 'nes': ['.nes'], 'gba': ['.gba'], 'gbc': ['.gbc'],
        'gb': ['.gb'], 'nds': ['.nds'], 'n64': ['.n64', '.z64'], 'psx': ['.cue', '.bin', '.chd', '.pbp', '.m3u'],
        'genesis': ['.gen', '.md', '.bin', '.smd'], 'segaCD': ['.cue', '.chd'], 'gg': ['.gg'],
        'sms': ['.sms'], 'sega32x': ['.32x'], 'segaSaturn': ['.cue', '.bin', '.chd'],
        'a2600': ['.a26'], 'a7800': ['.a78'], 'a5200': ['.a52'], 'lynx': ['.lnx'],
        'jaguar': ['.j64', '.jag'], 'vb': ['.vb'], 'wswan': ['.ws', '.wsc'],
        'ngp': ['.ngp', '.ngc'], 'pce': ['.pce'], 'psp': ['.iso', '.cso'], 'dos': ['.zip', '.dosz']
    };

    for (const core in coreMap) {
        if (hasExt(coreMap[core])) {
            game.gameType = 'emulatorjs';
            let assignedCore = core;
            
            // Special cases for cores covering multiple systems
            if (core === 'gbc' || core === 'gb') { assignedCore = 'gba'; }
            if (core === 'gg' || core === 'segaCD' || core === 'sms') { assignedCore = 'genesis'; }
            
            game.core = assignedCore;
            console.log(`Detected type: emulatorjs, core: ${assignedCore} for ${game.originalUrl}`);
            return;
        }
    }
    
    // Default: If no match, set as unknown
    game.gameType = 'unknown';
    console.warn(`Could not detect game type for: ${game.originalUrl}`);
}


/**
 * Loads an HTML5 game into an iframe.
 */
function loadHtml5Game(game, container, loadingScreen) {
    console.log("Loading HTML5 game:", game.originalUrl);
    container.innerHTML = ''; // Clear container before adding iframe
    const iframe = document.createElement('iframe');
    iframe.src = game.originalUrl;
    iframe.title = game.title;
    iframe.id = "gameFrame"; // Assign ID for potential targeting
    iframe.setAttribute('allowfullscreen', 'true');
    iframe.style.display = 'block'; // Ensure iframe takes up space
    iframe.style.width = '100%';    // Ensure iframe fills container width
    iframe.style.height = '100%';   // Ensure iframe fills container height
    iframe.style.border = '0';      // Remove default border
    
    let loaded = false; // Flag to prevent multiple loads
    iframe.addEventListener('load', () => {
        if (!loaded && loadingScreen) {
            console.log("HTML5 game loaded.");
            loadingScreen.style.display = 'none';
            loaded = true;
        }
    });
     // Fallback timeout in case 'load' event doesn't fire (e.g., cross-origin issues)
    setTimeout(() => {
        if (!loaded && loadingScreen) {
             console.warn("HTML5 load event timeout, hiding loading screen anyway.");
             loadingScreen.style.display = 'none';
             loaded = true;
        }
    }, 5000); // 5 seconds timeout

    container.appendChild(iframe);
}

/**
 * Loads a Flash (.swf) game using Ruffle.
 */
function loadRuffleGame(game, container, loadingScreen) {
    console.log("Loading Ruffle game:", game.originalUrl);
    container.innerHTML = ''; // Clear container before adding embed
    const embed = document.createElement('embed');
    embed.src = game.originalUrl;
    embed.type = "application/x-shockwave-flash";
    embed.style.display = 'block'; // Ensure embed takes up space
    embed.style.width = '100%';    // Ensure embed fills container width
    embed.style.height = '100%';   // Ensure embed fills container height

    container.appendChild(embed);

    // Ruffle might take a moment to initialize
    setTimeout(() => {
        if (loadingScreen) {
            console.log("Hiding loading screen for Ruffle game (after delay).");
            loadingScreen.style.display = 'none';
        }
    }, 1500);
}

/**
 * Loads a ROM using EmulatorJS.
 */
function loadEmulatorJSGame(game, container, loadingScreen) {
    console.log("Loading EmulatorJS game:", game.originalUrl, "with core:", game.core);
    container.innerHTML = ''; // Clear container before adding game div

    if (typeof EJS_start === 'undefined') {
        console.error("EJS_start function is not defined. EmulatorJS loader.js likely failed to load or execute.");
        container.innerHTML = '<p style="color:red;text-align:center;">Error: EmulatorJS failed to load.</p>';
        if (loadingScreen) loadingScreen.style.display = 'none';
        return;
    }

    if (!game.core) {
        console.error("No core specified or detected for EmulatorJS game:", game.title);
        container.innerHTML = '<p style="color:red;text-align:center;">Error: Emulator core not specified.</p>';
        if (loadingScreen) loadingScreen.style.display = 'none';
        return;
    }

    // Create the target div for EmulatorJS
    const gameDiv = document.createElement('div');
    gameDiv.id = 'game'; // EmulatorJS requires this ID
    container.appendChild(gameDiv);

    // --- Set global EmulatorJS config variables ---
    // It's crucial these are global (using window.) BEFORE EJS_start()
    window.EJS_player = '#game';        // The CSS selector for the div above
    window.EJS_core = game.core;        // The detected core name (e.g., 'snes')
    window.EJS_gameUrl = game.originalUrl; // The path to the ROM file
    window.EJS_pathtodata = '../javascript/emulatorjs/data/'; // *** MUST BE CORRECT ***
    window.EJS_biosUrl = '';            // Add path to BIOS if needed for PSX/GBA/NDS etc.

    // Optional: Settings for specific cores
    if (game.core === 'psp' || game.core === 'nds') {
        window.EJS_threads = true; // Required for performance
        console.log("Setting EJS_threads = true for core:", game.core);
    } else {
         // Explicitly set to false or delete if not needed for other cores
         delete window.EJS_threads;
    }

    // Callback for when the game actually starts running
    window.EJS_onGameStart = () => {
        console.log("EmulatorJS onGameStart triggered.");
        if (loadingScreen) {
            loadingScreen.style.display = 'none';
        }
        // You could potentially initialize save manager features specific to the running game here
    };

    // Log the configuration just before starting
    console.log("EmulatorJS Config:", {
         player: window.EJS_player,
         core: window.EJS_core,
         gameUrl: window.EJS_gameUrl,
         pathtodata: window.EJS_pathtodata,
         biosUrl: window.EJS_biosUrl,
         threads: window.EJS_threads
    });


    // --- Start the emulator ---
    try {
        console.log("Calling EJS_start()...");
        EJS_start(); // This function should be globally available from loader.js
        console.log("EJS_start() called successfully.");
    } catch(error) {
         console.error("Error calling EJS_start():", error);
         container.innerHTML = '<p style="color:red;text-align:center;">Error starting the emulator. Check console.</p>';
         if (loadingScreen) loadingScreen.style.display = 'none';
    }
}

/**
 * Generates the game elements for the main games list page.
 */
function generateGameElements() {
    // ... (This function remains unchanged from your previous version) ...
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