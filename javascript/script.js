createLoadingScreen();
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
