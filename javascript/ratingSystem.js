  const commentButton = document.getElementById('commentButton');
    const commentArea = document.getElementById('commentArea');

    if (commentButton && commentArea) {
        commentButton.addEventListener('click', () => {
            commentArea.scrollIntoView({ behavior: 'smooth' });
        });
    }
  const favoriteButton = document.getElementById('favoriteButton');

favoriteButton.addEventListener('click', () => {
    favoriteButton.classList.toggle('active');
});
const likeButton = document.getElementById('likeButton');
const dislikeButton = document.getElementById('dislikeButton');

likeButton.addEventListener('click', () => {
  // If the dislike button is active, deactivate it first
  if (dislikeButton.classList.contains('active')) {
    dislikeButton.classList.remove('active');
  }
  // Then, toggle the active class on the like button
  likeButton.classList.toggle('active');
});

dislikeButton.addEventListener('click', () => {
  // If the like button is active, deactivate it first
  if (likeButton.classList.contains('active')) {
    likeButton.classList.remove('active');
  }
  // Then, toggle the active class on the dislike button
  dislikeButton.classList.toggle('active');
});
