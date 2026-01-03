document.addEventListener('DOMContentLoaded', function() {
  var bookmarkletLinks = document.querySelectorAll('a[data-file-paths]');

  bookmarkletLinks.forEach(function(link) {
    var filePath = link.getAttribute('data-file-paths');

    fetch(filePath)
      .then(function(response) {
        if (!response.ok) throw new Error('Fetch failed: ' + response.status);
        return response.text();
      })
      .then(function(data) {
        const trimmed = data.trim();
        // Find the hidden <p> element within the link
        var hiddenCodeElement = link.querySelector('p.hiddenCode');
        if (hiddenCodeElement) {
          hiddenCodeElement.textContent = trimmed;
        } else {
          // If missing, optionally append one (non-breaking fallback)
          const p = document.createElement('p');
          p.className = 'hiddenCode';
          p.style.display = 'none';
          p.textContent = trimmed;
          link.appendChild(p);
        }

        // Update the link's href with the bookmarklet code
        try {
          link.href = trimmed;
        } catch (e) {
          console.warn('Could not set href for bookmarklet link:', e);
        }
      })
      .catch(function(error) {
        console.error('Error reading file:', error);
      });
  });
});