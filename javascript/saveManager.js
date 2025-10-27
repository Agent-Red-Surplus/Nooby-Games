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
            // Check if the emulator instance exists
            if (typeof window.EJS_game === 'undefined' || !window.EJS_game) {
                alert("Error: Emulator is not running or hasn't fully loaded yet.");
                console.error("EJS_game object not found for export.");
                return;
            }
            // Check if the saveState function exists
             if (typeof window.EJS_game.saveState !== 'function') {
                alert("Error: The saveState function is not available on the emulator object.");
                console.error("EJS_game.saveState is not a function:", window.EJS_game);
                return;
            }

            try {
                console.log("Attempting to save state...");
                const saveData = await window.EJS_game.saveState(); // Calls the EmulatorJS save function

                if (!saveData || saveData.byteLength === 0) {
                     alert("Error: Failed to generate save data. The emulator might not support it or an internal error occurred.");
                     console.error("saveState() returned empty or invalid data.");
                     return;
                }

                console.log(`Save data size: ${saveData.byteLength} bytes`);
                const blob = new Blob([saveData], { type: 'application/octet-stream' });
                const url = URL.createObjectURL(blob);
                
                const a = document.createElement('a');
                a.style.display = 'none'; // Hide the link
                a.href = url;
                a.download = getRomName(game.originalUrl) + ".state"; // e.g., "super-metroid.state"
                document.body.appendChild(a);
                a.click(); // Trigger the download
                
                // Clean up the temporary link and URL object
                window.URL.revokeObjectURL(url);
                document.body.removeChild(a);
                
                console.log("Save state exported successfully.");

            } catch (error) {
                console.error("Error exporting save state:", error);
                alert("Error exporting save state. Check the browser console for more details.");
            }
        });

        // --- IMPORT LOGIC ---
        importButton.addEventListener('click', () => {
            fileInput.click(); // Open file dialog
        });

        fileInput.addEventListener('change', (event) => {
            const file = event.target.files[0];
            if (!file) return;

            // Check if the emulator instance exists
             if (typeof window.EJS_game === 'undefined' || !window.EJS_game) {
                alert("Error: Emulator is not running. Start the game before importing.");
                console.error("EJS_game object not found for import.");
                event.target.value = null; // Reset file input
                return;
            }
             // Check if the loadState function exists
            if (typeof window.EJS_game.loadState !== 'function') {
                 alert("Error: The loadState function is not available on the emulator object.");
                 console.error("EJS_game.loadState is not a function:", window.EJS_game);
                 event.target.value = null; // Reset file input
                 return;
            }

            const reader = new FileReader();
            reader.onload = async (e) => {
                try {
                    console.log("Attempting to load state...");
                    const data = new Uint8Array(e.target.result);

                    if (data.byteLength === 0) {
                         alert("Error: The selected file is empty or invalid.");
                         console.error("Import file data is empty.");
                         return;
                    }
                    
                    await window.EJS_game.loadState(data); // Calls the EmulatorJS load function
                    console.log("Load state successful.");
                    alert("Save state loaded successfully!");

                } catch (error) {
                    console.error("Error importing save state:", error);
                    alert("Error importing save state. The file might be corrupt, for a different game/emulator, or an internal error occurred. Check console for details.");
                }
            };
            reader.onerror = (e) => {
                console.error("Error reading file:", e);
                alert("Error reading the selected save file.");
            };
            reader.readAsArrayBuffer(file);
            
            // Reset file input so the user can load the same file again if needed
            event.target.value = null;
        });

    } else if (game.gameType === 'html5') {
        // For HTML5 games, show a helpful message
        saveContainer.style.display = 'block';
        saveInfo.innerHTML = 'This game saves automatically in your browser (using <code>localStorage</code> or <code>indexedDB</code>). There is no manual import/export for this type.';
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
    if (!url) return 'emulator_save'; // Default filename
    try {
        // Use URL constructor for more robust parsing
        const pathname = new URL(url, window.location.origin).pathname;
        const parts = pathname.split('/');
        const filename = parts[parts.length - 1]; // "super-metroid.sfc"
        const nameParts = filename.split('.');
        if (nameParts.length > 1) {
             nameParts.pop(); // Remove extension only if one exists
        }
        // Replace spaces or special characters that might cause issues in filenames
        return nameParts.join('.').replace(/[^a-zA-Z0-9_-]/g, '_') || 'emulator_save';
    } catch (e) {
        console.warn("Could not parse ROM name from URL:", url, e);
        return 'emulator_save'; // Fallback filename
    }
}