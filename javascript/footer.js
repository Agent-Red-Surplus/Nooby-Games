function generateFooter() {
    const footer = document.createElement('div');
    footer.className = 'box';
    footer.innerHTML = `
        <footer>
            <h3>Chatroom</h3>
            <iframe class="frame" src="https://nooby-games.site/chatroom/index.html" style="width: 100%; height: 500px;"></iframe>
            <h4>Want to suggest an idea? Fill out the Google form!</h4>
            <iframe src="https://docs.google.com/forms/d/e/1FAIpQLSfjkzAiUEbMh634MSOc8yfWsP5_ZHVnF1EDE73dpTDw0Vz7SA/viewform?embedded=true" class='frame'>Loading…</iframe>
            <a href="https://gitlab.com/ekoerp1/nooby" target="_blank"><button id="navBar">The Gitlab</button></a>
            © 2025 Nooby Games
            <a class="copyrighted-badge" title="Copyrighted.com Registered &amp; Protected" target="_blank" href="https://app.copyrighted.com/website/AG8BultQcz0f3UFl/"><img alt="Copyrighted.com Registered &amp; Protected" border="0" width="125" height="25" srcset="https://static.copyrighted.com/badges/125x25/03_1_2x.png 2x" src="https://static.copyrighted.com/badges/125x25/03_1.png"></a>
        </footer>
    `;
    document.body.appendChild(footer);

    const adsScript = document.createElement('script');
    adsScript.async = true;
    adsScript.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9251270711039721";
    adsScript.crossOrigin = "anonymous";
    document.body.appendChild(adsScript);

    const badgeScript = document.createElement('script');
    badgeScript.src = "https://static.copyrighted.com/badges/helper.js";
    document.body.appendChild(badgeScript);

    const preloadLink = document.createElement('link');
    preloadLink.rel = 'preload';
    preloadLink.href = 'https://nooby-games.site/chatroom/main.js';
    preloadLink.as = 'script';
    preloadLink.crossOrigin = 'anonymous';
    document.head.appendChild(preloadLink);

    const chatScript = document.createElement('script');
    chatScript.src = 'https://nooby-games.site/chatroom/main.js';
    chatScript.crossOrigin = 'anonymous';
    chatScript.async = true;
    chatScript.setAttribute('data-cfasync', 'false');

    document.body.appendChild(chatScript);
}
generateFooter();