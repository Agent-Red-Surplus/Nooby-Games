function generateFooter() {
    const basePath = window.location.pathname.includes('/html/') ? '../' : '';
  
    const footerWrap = document.createElement('div');
    footerWrap.className = 'box';
  
    footerWrap.innerHTML = `
      <footer>
        <h3>Chatroom</h3>
        <iframe class="frame" src="${basePath}chatroom/index.html" style="width: 100%; height: 500px; border: none;"></iframe>
  
        <h4>Want to suggest an idea? Fill out the Google form!</h4>
        <iframe src="https://docs.google.com/forms/d/e/1FAIpQLSfjkzAiUEbMh634MSOc8yfWsP5_ZHVnF1EDE73dpTDw0Vz7SA/viewform?embedded=true"
                class="frame" style="width:100%;height:600px;border:none;" title="Suggestion Form">Loading…</iframe>
  
        <a href="https://gitlab.com/ekoerp1/nooby" target="_blank" rel="noopener noreferrer">
          <button class="navBar">The Gitlab</button>
        </a>
  
        <div style="margin-top:8px;">© 2025 Nooby Games</div>
  
        <a class="copyrighted-badge" title="Copyrighted.com Registered &amp; Protected" target="_blank"
           rel="noopener noreferrer"
           href="https://app.copyrighted.com/website/AG8BultQcz0f3UFl/">
          <img alt="Copyrighted.com Registered &amp; Protected" border="0" width="125" height="25"
               srcset="https://static.copyrighted.com/badges/125x25/03_1_2x.png 2x"
               src="https://static.copyrighted.com/badges/125x25/03_1.png">
        </a>
      </footer>
    `;
  
    document.body.appendChild(footerWrap);
  
    const varScript = document.createElement('script');
    varScript.type = 'text/javascript';
    varScript.textContent = 'var sc_project=13058758; var sc_invisible=1; var sc_security="7ddedbc6";';
    document.body.appendChild(varScript);
  
    const statScript = document.createElement('script');
    statScript.type = 'text/javascript';
    statScript.async = true;
    statScript.src = 'https://www.statcounter.com/counter/counter.js';
    document.body.appendChild(statScript);
  
    const noScript = document.createElement('noscript');
    noScript.innerHTML = `<div class="statcounter">
      <a title="real time web analytics" href="https://statcounter.com/" target="_blank" rel="noopener noreferrer">
        <img class="statcounter"
             src="https://c.statcounter.com/13058758/0/7ddedbc6/1/"
             alt="real time web analytics" referrerpolicy="no-referrer-when-downgrade">
      </a>
    </div>`;
    document.body.appendChild(noScript);
  }
  
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', generateFooter);
  } else {
    generateFooter();
  }