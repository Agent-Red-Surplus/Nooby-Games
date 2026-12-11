document.addEventListener('DOMContentLoaded', () => {
    const timeElement = document.getElementById('time');
    const dateElement = document.getElementById('date');
    const dayElement = document.getElementById('day');

    if (timeElement || dateElement || dayElement) {
        updateTime();
        setInterval(updateTime, 1000);
    }

    // No gameContainer/game logic here!
});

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
// Noobly Proxy Search
const searchInput = document.getElementById('proxy-search');
const proxyFrame = document.getElementById('proxy-frame');

// Encode URL for Ultraviolet
function encodeUrl(url) {
    return __uv$config.prefix + __uv$config.encodeUrl(url);
}

// Handle Enter key in search bar
searchInput.addEventListener('keydown', function (event) {
    if (event.key === 'Enter') {
        let value = searchInput.value.trim();

        if (!value) return;

        // If not a URL, make it a search query
        if (!/^https?:\/\//i.test(value)) {
            value = 'https://www.google.com/search?q=' + encodeURIComponent(value);
        }

        proxyFrame.src = encodeUrl(value);
    }
});
 