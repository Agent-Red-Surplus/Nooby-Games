document.addEventListener('DOMContentLoaded', () => {
    const gameListContainer = document.getElementById('game-container');
    const singleGameBox = document.querySelector('body > .box .game-container');
  
    if (gameListContainer) {
      generateGameElements();
      return;
    }
  
    if (!singleGameBox) return;
  
    const urlParams = new URLSearchParams(window.location.search);
    const gameId = urlParams.get('id');
  
    const pageTitle = document.getElementById('pageTitle');
    const gameTitle = document.getElementById('gameTitle');
    const container = document.getElementById('game-player-container');
    const gameInfo = document.getElementById('gameInfo');
    const fullscreenButton = document.getElementById('fullscreenButton');
    const loadingScreen = document.getElementById('loadingScreen');
  
    if (!gameId || typeof games === 'undefined' || !games[gameId]) {
      console.error(`Game ID '${gameId}' not found`);
      if (typeof handle404 === 'function') handle404();
      return;
    }
  
    const game = games[gameId];
    getGameInfoFromUrl(game);
  
    pageTitle.textContent = game.title;
    gameTitle.textContent = game.title;
  
    if (loadingScreen) loadingScreen.style.display = 'block';
  
    switch (game.gameType) {
      case 'html5':
        loadHtml5Game(game, container, loadingScreen);
        break;
      case 'ruffle':
        loadRuffleGame(game, container, loadingScreen);
        break;
      case 'emulatorjs':
        loadEmulatorJSGame(game, container, loadingScreen);
        break;
      default:
        container.innerHTML = `<p style="color:white;text-align:center;">Unsupported file type.</p>`;
        if (loadingScreen) loadingScreen.style.display = 'none';
    }
  
    if (gameInfo) {
      gameInfo.innerHTML = `<h2>Controls & Info</h2>${
        game.controls ? `<p>${game.controls}</p>` : `<p>No info available.</p>`
      }`;
    }
  
    fullscreenButton?.addEventListener('click', () => {
      const gameElement = container.querySelector('iframe, embed, #game');
      if (gameElement?.requestFullscreen) {
        gameElement.requestFullscreen();
      } else {
        console.error('Fullscreen not supported.');
      }
    });
  
    if (typeof initializeSaveManager === 'function') initializeSaveManager(game);
  });
  
  function getGameInfoFromUrl(game) {
    const url = game.originalUrl.toLowerCase();
    if (url.endsWith('.swf')) return (game.gameType = 'ruffle');
  
    if (url.endsWith('.html') || url.endsWith('/')) return (game.gameType = 'html5');
  
    const cores = {
      snes: ['.sfc', '.smc'],
      nes: ['.nes'],
      gba: ['.gba'],
      gbc: ['.gbc'],
      gb: ['.gb'],
      n64: ['.n64', '.z64'],
      psx: ['.cue', '.bin', '.pbp'],
      genesis: ['.gen', '.md', '.smd'],
    };
  
    for (const [core, exts] of Object.entries(cores)) {
      if (exts.some(e => url.endsWith(e))) {
        game.gameType = 'emulatorjs';
        game.core = core === 'gbc' || core === 'gb' ? 'gba' : core;
        return;
      }
    }
    game.gameType = 'unknown';
  }
  
  function loadHtml5Game(game, container, loadingScreen) {
    const iframe = document.createElement('iframe');
    iframe.src = game.originalUrl;
    iframe.allowFullscreen = true;
    iframe.style = 'width:100%;height:100%;border:0;';
    container.innerHTML = '';
    container.appendChild(iframe);
  
    iframe.onload = () => loadingScreen && (loadingScreen.style.display = 'none');
    setTimeout(() => (loadingScreen.style.display = 'none'), 5000);
  }
  
  function loadRuffleGame(game, container, loadingScreen) {
    container.innerHTML = '';
    const embed = document.createElement('embed');
    embed.src = game.originalUrl;
    embed.type = 'application/x-shockwave-flash';
    embed.style = 'width:100%;height:100%;';
    container.appendChild(embed);
    setTimeout(() => (loadingScreen.style.display = 'none'), 1500);
  }
  
  function loadEmulatorJSGame(game, container, loadingScreen) {
    console.log('Launching EmulatorJS:', game.title, game.core);
  
    if (typeof EJS_start === 'undefined') {
      container.innerHTML = `<p style="color:red;text-align:center;">Error: EmulatorJS loader not found.</p>`;
      if (loadingScreen) loadingScreen.style.display = 'none';
      return;
    }
  
    const gameDiv = document.createElement('div');
    gameDiv.id = 'game';
    container.appendChild(gameDiv);
  
    window.EJS_player = '#game';
    window.EJS_core = game.core;
    window.EJS_gameUrl = game.originalUrl;
    window.EJS_pathtodata = '../javascript/emulatorjs/data/';
    window.EJS_biosUrl = '';
  
    window.EJS_onGameStart = () => {
      console.log('EmulatorJS started successfully.');
      if (loadingScreen) loadingScreen.style.display = 'none';
    };
  
    try {
      EJS_start();
    } catch (err) {
      console.error('EJS_start() failed:', err);
      container.innerHTML = `<p style="color:red;text-align:center;">Error starting emulator.</p>`;
      if (loadingScreen) loadingScreen.style.display = 'none';
    }
  }
  
  function generateGameElements() {
    const container = document.getElementById('game-container');
    if (!container || typeof games === 'undefined') return;
  
    Object.entries(games).forEach(([id, g]) => {
      const div = document.createElement('div');
      div.className = 'content';
      div.innerHTML = `<a href="${g.url}">
        <h3>${g.title}</h3>
        <img src="${g.image}" class="img">
        <p>${g.description}</p>
      </a>`;
      container.appendChild(div);
    });
  }
  