let announcementContainer;
let lastAnnouncementDate;

function getBasePath() {
  return window.location.pathname.includes('/html/') ? '../' : '';
}

function loadAnnouncement() {
  lastAnnouncementDate = localStorage.getItem('lastAnnouncementDate');
  const isAnnouncementClosed = localStorage.getItem('isAnnouncementClosed') === 'true';
  const path = getBasePath() + 'announcement.html';

  fetch(path, { cache: 'no-store' })
    .then(r => {
      if (!r.ok) throw new Error(`Fetch failed: ${r.status}`);
      return r.text();
    })
    .then(data => {
      const temp = document.createElement('div');
      temp.innerHTML = data;
      const dateElem = temp.querySelector('.announcementDate');
      if (!dateElem) {
        console.error('announcement: .announcementDate not found');
        return;
      }
      const currentAnnouncementDate = dateElem.textContent.trim();

      const isDateChanged = currentAnnouncementDate !== lastAnnouncementDate;
      if (isDateChanged || !isAnnouncementClosed) {
        announcementContainer = document.createElement('div');
        announcementContainer.className = 'announcement-box';
        announcementContainer.innerHTML = data;
        document.body.insertBefore(announcementContainer, document.body.firstChild);
        localStorage.setItem('lastAnnouncementDate', currentAnnouncementDate);
        localStorage.setItem('isAnnouncementClosed', 'false');

        const closeButton = announcementContainer.querySelector('#close');
        if (closeButton) {
          closeButton.addEventListener('click', () => {
            announcementContainer.remove();
            localStorage.setItem('isAnnouncementClosed', 'true');
          });
        }

        updateClock();
        setInterval(updateClock, 1000);
      }
    })
    .catch(err => console.error('Error fetching announcement:', err));
}

function updateClock() {
  if (!announcementContainer) return;
  const now = new Date();
  const timeElement = announcementContainer.querySelector('#time');
  const dateElement = announcementContainer.querySelector('#date');
  const dayElement = announcementContainer.querySelector('#day');
  if (timeElement) timeElement.textContent = now.toLocaleTimeString();
  if (dateElement) dateElement.textContent = now.toLocaleDateString();
  if (dayElement) dayElement.textContent = now.toLocaleString('default', { weekday: 'long' });
}

document.addEventListener('DOMContentLoaded', loadAnnouncement);