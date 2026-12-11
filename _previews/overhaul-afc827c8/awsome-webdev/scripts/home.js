function chat(){
    url = 'https://nooby-games.github.io/Nooby/chatroom/'
    win = window.open('', `Classroom`, 'width=400, height=400, resizable=yes')
    const frame = document.createElement('iframe')
    frame.src = url
    frame.setAttribute('style', 'position: absolute; width: 100vw; height: 100vh; border: none; left: 0px; top: 0px;')
    win.document.body.appendChild(frame)
}


/* Homepage game discovery for the Nooby overhaul. */
document.addEventListener('DOMContentLoaded', () => {
    const featuredContainer = document.getElementById('featured-games');
    const searchInput = document.getElementById('home-game-search');
    const searchResults = document.getElementById('home-search-results');
    if (typeof games === 'undefined') {
        if (featuredContainer) featuredContainer.textContent = 'The game library could not be loaded.';
        return;
    }
    const allGames = Object.entries(games);
    const featuredIds = ['driveMad','runThreeWIthLevelEditor','tetris','vex8','cookieClickerLocal','snowrider'];
    function makeGameCard(id, game) {
        const link = document.createElement('a');
        link.className = 'home-game-card';
        link.href = 'html/' + String(game.url || ('game-template.html?id=' + encodeURIComponent(id))).replace(/^\.\//, '');
        const image = document.createElement('img');
        image.src = String(game.image || '').replace(/^\.\.\//, '');
        image.alt = game.alt || ('Image for ' + game.title);
        image.loading = 'lazy';
        image.onerror = () => { image.style.display = 'none'; };
        const copy = document.createElement('div');
        copy.className = 'home-game-card-copy';
        const title = document.createElement('h3');
        title.textContent = game.title || id;
        const description = document.createElement('p');
        description.textContent = game.description || 'Open this game to play.';
        copy.append(title, description);
        const category = game.category || (Array.isArray(game.categories) ? game.categories[0] : '');
        if (category) {
            const tag = document.createElement('span');
            tag.className = 'home-game-category';
            tag.textContent = category;
            copy.appendChild(tag);
        }
        link.append(image, copy);
        return link;
    }
    if (featuredContainer) {
        featuredContainer.replaceChildren();
        featuredIds.forEach(id => { if (games[id]) featuredContainer.appendChild(makeGameCard(id, games[id])); });
        if (!featuredContainer.children.length) featuredContainer.textContent = 'Featured games will appear here soon.';
    }
    if (searchInput && searchResults) {
        searchInput.addEventListener('input', () => {
            const query = searchInput.value.trim().toLowerCase();
            searchResults.replaceChildren();
            if (!query) {
                const hint = document.createElement('p');
                hint.textContent = 'Start typing to find a game.';
                searchResults.appendChild(hint);
                return;
            }
            const matches = allGames.filter(([id, game]) => {
                const categories = [game.category, ...(Array.isArray(game.categories) ? game.categories : [])].filter(Boolean).join(' ').toLowerCase();
                return (game.title || id).toLowerCase().includes(query) || (game.description || '').toLowerCase().includes(query) || categories.includes(query);
            }).slice(0, 9);
            if (!matches.length) {
                const empty = document.createElement('p');
                empty.textContent = 'No games found. Try another search.';
                searchResults.appendChild(empty);
                return;
            }
            matches.forEach(([id, game]) => searchResults.appendChild(makeGameCard(id, game)));
        });
    }
});
