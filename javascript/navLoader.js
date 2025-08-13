const navContainer = document.getElementById('nav-container');

function generateNavBar() {
    // Create navBar and nav elements
    const navBar = document.createElement('div');
    navBar.className = 'nav-container';
    const nav = document.createElement('nav');

    // List of page names for navigation
    const pages = ['Home', 'Games', 'Apps', 'Movies', 'Proxy', 'Hacks', 'Credits', 'Update-log'];

    // Generate nav elements and append to nav
    pages.forEach(pageName => {
        const button = createNavElements(pageName);
        nav.appendChild(button);
    });

    // Append nav to navBar
    navBar.appendChild(nav);

    // Append navBar to container
    if (navContainer) {
        navContainer.appendChild(navBar);
    }
}

// Helper function to create nav buttons
function createNavElements(pageName) {
    const button = document.createElement('button');
    button.className = 'navBar';
    button.textContent = pageName;
    button.addEventListener('click', () => {
        let url;
        // Handle the special case for the "Home" button
        if (pageName.toLowerCase() === 'home') {
            url = '../index.html'; // Path from inside the 'html' folder to the root
        } else {
            url = `html/${pageName.toLowerCase()}.html`;
        }
        window.location.href = url;
    });
    return button;
}

// Check if navContainer exists before generating the navbar
if (navContainer) {
    generateNavBar();
}