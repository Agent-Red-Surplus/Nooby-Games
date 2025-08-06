function generateFooter() {
    const footer = document.createElement('div');
    footer.className = 'box';
    footer.innerHTML = `
        <footer>
        <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9251270711039721"
     crossorigin="anonymous"></script>
            <h3>Chatroom</h3>
            <iframe class="frame" src="../chatroom/index.html" style="width: 100%; height: 500px;"></iframe>
            <h3>Vistors (again)</h3>
            <div align='center'><a href='https://www.free-website-hit-counter.com'><img src='https://www.free-website-hit-counter.com/zc.php?d=9&id=1109&s=2' border='0' alt=''></a><br /><small><a href='https://www.free-website-hit-counter.com' title="Free Website Hit Counter"></a></small></div>
            <h4>Want to suggest an idea? Fill out the Google form!</h4>
            <iframe src="https://docs.google.com/forms/d/e/1FAIpQLSfjkzAiUEbMh634MSOc8yfWsP5_ZHVnF1EDE73dpTDw0Vz7SA/viewform?embedded=true" class='frame'>Loading…</iframe>
            <a href="https://gitlab.com/ekoerp1/nooby" target="_blank"><button id="navBar">The Gitlab</button></a>
            © 2025 Nooby Games
            <a class="copyrighted-badge" title="Copyrighted.com Registered &amp; Protected" target="_blank" href="https://app.copyrighted.com/website/AG8BultQcz0f3UFl/"><img alt="Copyrighted.com Registered &amp; Protected" border="0" width="125" height="25" srcset="https://static.copyrighted.com/badges/125x25/03_1_2x.png 2x" src="https://static.copyrighted.com/badges/125x25/03_1.png"></a><script src="https://static.copyrighted.com/badges/helper.js"></script>
        </footer>
    `;
    document.body.appendChild(footer);
}
