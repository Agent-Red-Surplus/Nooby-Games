/*
function createLoadingScreen(intro = "Welcome to Nooby Games!", info = "Preparing your experience...") {
    // Create the main overlay element
    const loadingOverlay = document.createElement('div');
    loadingOverlay.id = 'loadingOverlay';
    loadingOverlay.style.position = 'fixed';
    loadingOverlay.style.top = '0';
    loadingOverlay.style.left = '0';
    loadingOverlay.style.width = '100vw';
    loadingOverlay.style.height = '100vh';
    loadingOverlay.style.background = 'linear-gradient(135deg, rgb(244,204,67) 60%, rgb(23,107,170) 100%)';
    loadingOverlay.style.zIndex = '9999';
    loadingOverlay.style.display = 'flex';
    loadingOverlay.style.flexDirection = 'column';
    loadingOverlay.style.justifyContent = 'flex-start';
    loadingOverlay.style.alignItems = 'center';
    loadingOverlay.style.transition = 'opacity 0.5s';

    // Top text container
    const topTextContainer = document.createElement('div');
    topTextContainer.style.width = '100%';
    topTextContainer.style.textAlign = 'center';
    topTextContainer.style.marginTop = '40px';
    topTextContainer.style.marginBottom = '30px';

    // Intro text
    const introText = document.createElement('div');
    introText.id = 'introText';
    introText.style.fontSize = '2em';
    introText.style.fontWeight = 'bold';
    introText.style.color = 'rgb(23,107,170)';
    introText.textContent = intro;

    // Info text
    const infoText = document.createElement('div');
    infoText.id = 'infoText';
    infoText.style.fontSize = '1.2em';
    infoText.style.color = 'rgb(86, 72, 72)';
    infoText.style.marginTop = '8px';
    infoText.textContent = info;

    topTextContainer.appendChild(introText);
    topTextContainer.appendChild(infoText);

    // Spinner
    const spinner = document.createElement('div');
    spinner.id = 'loadingSpinner';
    spinner.style.width = '70px';
    spinner.style.height = '70px';
    spinner.style.border = '8px solid #fff';
    spinner.style.borderTop = '8px solid rgb(23,107,170)';
    spinner.style.borderRadius = '50%';
    spinner.style.animation = 'spin 1s linear infinite';

    // Progress bar container
    const progressContainer = document.createElement('div');
    progressContainer.style.width = '320px';
    progressContainer.style.height = '32px';
    progressContainer.style.background = 'rgba(255,255,255,0.3)';
    progressContainer.style.borderRadius = '16px';
    progressContainer.style.margin = '30px 0 10px 0';
    progressContainer.style.overflow = 'hidden';
    progressContainer.style.boxShadow = '0 2px 8px rgba(0,0,0,0.15)';

    // Progress bar
    const progressBar = document.createElement('div');
    progressBar.id = 'loadingProgressBar';
    progressBar.style.height = '100%';
    progressBar.style.width = '0%';
    progressBar.style.background = 'linear-gradient(90deg, rgb(23,107,170), rgb(244,204,67))';
    progressBar.style.borderRadius = '16px 0 0 16px';
    progressBar.style.transition = 'width 0.2s';

    // Percentage text
    const percentText = document.createElement('div');
    percentText.id = 'loadingPercentText';
    percentText.style.fontSize = '1.3em';
    percentText.style.fontWeight = 'bold';
    percentText.style.color = 'rgb(86, 72, 72)';
    percentText.style.marginBottom = '10px';
    percentText.textContent = '0%';

    // Skip button
    const skipButton = document.createElement('button');
    skipButton.id = 'skipLoadingButton';
    skipButton.textContent = 'Skip';
    skipButton.style.marginTop = '20px';
    skipButton.style.padding = '10px 24px';
    skipButton.style.fontSize = '1em';
    skipButton.style.background = 'rgb(23,107,170)';
    skipButton.style.color = '#fff';
    skipButton.style.border = 'none';
    skipButton.style.borderRadius = '8px';
    skipButton.style.cursor = 'pointer';
    skipButton.style.boxShadow = '0 2px 8px rgba(0,0,0,0.10)';
    skipButton.onclick = () => {
        loadingOverlay.style.opacity = '0';
        setTimeout(() => loadingOverlay.remove(), 500);
    };

    // Append all created elements to the overlay, then the overlay to the body.
    progressContainer.appendChild(progressBar);
    loadingOverlay.appendChild(topTextContainer);
    loadingOverlay.appendChild(spinner);
    loadingOverlay.appendChild(percentText);
    loadingOverlay.appendChild(progressContainer);
    loadingOverlay.appendChild(skipButton);
    document.body.appendChild(loadingOverlay);

    // Create and append spinner animation keyframes
    const style = document.createElement('style');
    style.innerHTML = `
        @keyframes spin {
            0% { transform: rotate(0deg);}
            100% { transform: rotate(360deg);}
        }
    `;
    document.head.appendChild(style);

    // Simulate loading progress with a fake interval
    let progress = 0;
    let fakeInterval = setInterval(() => {
        progress += Math.random() * 10;
        if (progress > 90) progress = 90;
        // The fix: pass the actual elements to the update function to ensure they are found.
        updateLoadingScreen(progress, progressBar, percentText);
    }, 100);

    // Stop fake loading and complete the progress once the page and all resources are loaded.
    window.addEventListener('load', () => {
        clearInterval(fakeInterval);
        let finishProgress = progress;
        let finishInterval = setInterval(() => {
            finishProgress += 2;
            if (finishProgress >= 100) {
                finishProgress = 100;
                updateLoadingScreen(finishProgress, progressBar, percentText);
                setTimeout(() => {
                    loadingOverlay.style.opacity = '0';
                    setTimeout(() => {
                        loadingOverlay.remove();
                    }, 500);
                }, 400);
                clearInterval(finishInterval);
            } else {
                updateLoadingScreen(finishProgress, progressBar, percentText);
            }
        }, 20);
    });
}

// Function to update the visual progress of the loading screen
// It now receives the progress bar elements as direct arguments.
function updateLoadingScreen(progress, progressBar, percentText) {
    // Check if the elements exist before trying to update them.
    if (progressBar && percentText) {
        progressBar.style.width = `${progress}%`;
        percentText.textContent = `${Math.floor(progress)}%`;
    }
}

// To set custom intro or info text from anywhere, use:
window.setLoadingIntro = function(text) {
    const introText = document.getElementById('introText');
    if (introText) introText.textContent = text;
};
window.setLoadingInfo = function(text) {
    const infoText = document.getElementById('infoText');
    if (infoText) infoText.textContent = text;
};

// The fix for the initial "TypeError" - ensures the script runs after the body is loaded.
document.addEventListener('DOMContentLoaded', () => {
    createLoadingScreen();
    // This is a good place to also call other functions that interact with the DOM
    // For example: generateFooter();
});

// Kill key: Ctrl+, closes site and opens Google Docs
document.addEventListener('keydown', function(e) {
    if (e.ctrlKey && e.key.toLowerCase() === ',') {
        window.location.href = "https://docs.google.com/document/u/0/";
    }
});
*/