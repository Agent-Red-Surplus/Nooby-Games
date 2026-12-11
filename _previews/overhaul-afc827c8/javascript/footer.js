function generateFooter() {
    const footer = document.createElement('div');
    footer.className = 'box';

    // Build static footer content (without inline scripts)
    footer.innerHTML = `
        <footer>
            <h3>Chatroom</h3>
            <iframe class="frame" src="../chatroom/index.html" style="width: 100%; height: 500px; border: none;"></iframe>
            <h4>Want to suggest an idea? Fill out the Google form!</h4>
            <iframe src="https://docs.google.com/forms/d/e/1FAIpQLSfjkzAiUEbMh634MSOc8yfWsP5_ZHVnF1EDE73dpTDw0Vz7SA/viewform?embedded=true" class='frame' style="width:100%;height:600px;border:none;">Loading…</iframe>
            <a href="https://github.com/Agent-Red-Surplus/Nooby-Games" target="_blank" rel="noopener noreferrer"><button id="navBar">Link to GitHub</button></a>
            © 2025 Nooby Games
            <a class="copyrighted-badge" title="Copyrighted.com Registered &amp; Protected" target="_blank" href="https://app.copyrighted.com/website/AG8BultQcz0f3UFl/">
                <img alt="Copyrighted.com Registered &amp; Protected" border="0" width="125" height="25"
                    srcset="https://static.copyrighted.com/badges/125x25/03_1_2x.png 2x"
                    src="https://static.copyrighted.com/badges/125x25/03_1.png">
            </a>
        </footer>
    `;
    document.body.appendChild(footer);

    // Now add Statcounter variables via an inline script element
    const inline = document.createElement('script');
    inline.type = 'text/javascript';
    inline.text = 'var sc_project=13058758; var sc_invisible=1; var sc_security="7ddedbc6";';
    // Some browsers ignore .text for script elements created this way; use textContent as fallback
    inline.textContent = inline.text;
    document.body.appendChild(inline);

    // Add statcounter script tag programmatically so it executes
    const statScript = document.createElement('script');
    statScript.type = 'text/javascript';
    statScript.async = true;
    statScript.src = 'https://www.statcounter.com/counter/counter.js';
    document.body.appendChild(statScript);
}

generateFooter();