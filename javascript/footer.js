function generateFooter() {
    const footer = document.createElement('div');
    footer.className = 'box';
    footer.innerHTML = `
        <footer>
            <h3>Chatroom</h3>
            <iframe class="frame" src="../chatroom/index.html" style="width: 100%; height: 500px;"></iframe>
            <h4>Want to suggest an idea? Fill out the Google form!</h4>
            <iframe src="https://docs.google.com/forms/d/e/1FAIpQLSfjkzAiUEbMh634MSOc8yfWsP5_ZHVnF1EDE73dpTDw0Vz7SA/viewform?embedded=true" class='frame'>Loading…</iframe>
            <a href="https://gitlab.com/ekoerp1/nooby" target="_blank"><button id="navBar">The Gitlab</button></a>
            © 2025 Nooby Games
            <a class="copyrighted-badge" title="Copyrighted.com Registered &amp; Protected" target="_blank" href="https://app.copyrighted.com/website/AG8BultQcz0f3UFl/"><img alt="Copyrighted.com Registered &amp; Protected" border="0" width="125" height="25" srcset="https://static.copyrighted.com/badges/125x25/03_1_2x.png 2x" src="https://static.copyrighted.com/badges/125x25/03_1.png"></a>
        </footer>
        <!-- Default Statcounter code for nub
https://nooby-games.site -->
<script type="text/javascript">
var sc_project=13058758; 
var sc_invisible=1; 
var sc_security="7ddedbc6"; 
</script>
<script type="text/javascript"
src="https://www.statcounter.com/counter/counter.js"
async></script>
<noscript><div class="statcounter"><a title="Web Analytics
Made Easy - Statcounter" href="https://statcounter.com/"
target="_blank"><img class="statcounter"
src="https://c.statcounter.com/13058758/0/7ddedbc6/1/"
alt="Web Analytics Made Easy - Statcounter"
referrerPolicy="no-referrer-when-downgrade"></a></div></noscript>
<!-- End of Statcounter Code -->
    `;
    document.body.appendChild(footer);

    /*// Add Google Ads script
    const adsScript = document.createElement('script');
    adsScript.async = true;
    adsScript.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9251270711039721";
    adsScript.crossOrigin = "anonymous";
    document.body.appendChild(adsScript);

    // Add Copyrighted.com badge helper script
    const badgeScript = document.createElement('script');
    badgeScript.src = "https://static.copyrighted.com/badges/helper.js";
    document.body.appendChild(badgeScript);
    */
}

generateFooter();