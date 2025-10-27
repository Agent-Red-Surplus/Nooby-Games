/**
 * Initializes the Save Management section based on the game type.
 * @param {object} game - The game object from gameData.js
 */
function initializeSaveManager(game) {
    const saveContainer = document.getElementById('save-manager-container');
    const exportButton = document.getElementById('exportSaveButton');
    const importButton = document.getElementById('importSaveButton');
    const fileInput = document.getElementById('importFileInput');
    const saveInfo = document.getElementById('save-manager-info');

    // Hide the save manager by default
    saveContainer.style.display = 'none';

    // Show save manager ONLY for EmulatorJS games
    if (game.gameType === 'emulatorjs') {
        saveContainer.style.display = 'block';
        saveInfo.textContent = 'Use these buttons to manually back up or restore your game. This saves your exact position (a "save state").';

        // --- EXPORT LOGIC ---
        exportButton.addEventListener('click', async () => {
            if (typeof window.EJS_game === 'undefined') {
                alert("Error: Emulator is not running.");
                return;
            }
            try {
                console.log("Saving state...");
                const saveData = await window.EJS_game.saveState();
                const blob = new Blob([saveData], { type: 'application/octet-stream' });
                const url = URL.createObjectURL(blob);
                
                const a = document.createElement('a');
                a.href = url;
                a.download = getRomName(game.originalUrl) + ".state"; // e.g., "super-metroid.state"
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
                console.log("Save successful.");

            } catch (error) {
                console.error("Error exporting save state:", error);
                alert("Error exporting save. See console for details.");
            }
        });

        // --- IMPORT LOGIC ---
        importButton.addEventListener('click', () => {
            fileInput.click(); // Open file dialog
        });

        fileInput.addEventListener('change', (event) => {
            const file = event.target.files[0];
            if (!file) return;

            if (typeof window.EJS_game === 'undefined') {
                alert("Error: Emulator is not running. Start the game first.");
                return;
            }

            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    console.log("Loading state...");
                    const data = new Uint8Array(e.target.result);
                    window.EJS_game.loadState(data);
                    console.log("Load successful.");
                    alert("Save state loaded!");
                } catch (error) {
                    console.error("Error importing save state:", error);
                    alert("Error importing save. The file might be corrupt or for a different game. See console for details.");
                }
            };
            reader.readAsArrayBuffer(file);
            
            // Reset file input so the user can load the same file again
            event.target.value = null;
        });

    } else if (game.gameType === 'html5') {
        // For HTML5 games, show a helpful message
        saveContainer.style.display = 'block';
        saveInfo.innerHTML = 'This game saves automatically in your browser (using <code>localStorage</code>). There is no manual import/export for this game type.';
        exportButton.style.display = 'none';
        importButton.style.display = 'none';

    } else if (game.gameType === 'ruffle') {
        // For Ruffle, show a helpful message
        saveContainer.style.display = 'block';
        saveInfo.textContent = 'This game saves automatically. You can right-click the game to manage Ruffle\'s save data manually.';
        exportButton.style.display = 'none';
        importButton.style.display = 'none';
    }
}

/**
 * Helper function to get a clean ROM name from its URL.
 * e.g., "../Games/roms/super-metroid.sfc" -> "super-metroid"
 */
function getRomName(url) {
    const parts = url.split('/');
    const filename = parts[parts.length - 1]; // "super-metroid.sfc"
    const nameParts = filename.split('.');
    nameParts.pop(); // Remove extension
    return nameParts.join('.'); // "super-metroid"
}