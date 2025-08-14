// ratingSystem.js

// Replace these with your Supabase project's URL and Anon key.
const SUPABASE_URL = 'https://qosdfujapnyjkomzzqby.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFvc2RmdWphcG55amtvbXp6cWJ5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTUxMzI0MDgsImV4cCI6MjA3MDcwODQwOH0.SMXIyCu9_pmUnHhbjFb4frh9jmn8_Ukp88Y9JsbMAGQ';

// Initialize the Supabase client
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Define HTML elements
const likeButton = document.getElementById('likeButton');
const dislikeButton = document.getElementById('dislikeButton');
const likeCountSpan = document.getElementById('likeCount');
const dislikeCountSpan = document.getElementById('dislikeCount');

// A simple sign-in button (you'll need to create this element in your HTML)
const signInButton = document.getElementById('signInButton');

/**
 * Gets a cookie by name.
 * @param {string} name The name of the cookie to retrieve.
 * @returns {string|null} The cookie value, or null if not found.
 */
function getCookie(name) {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop().split(';').shift();
    return null;
}

/**
 * Sets a cookie with a very long expiration date.
 * @param {string} name The name of the cookie.
 * @param {string} value The value to store.
 */
function setCookie(name, value) {
    const COOKIE_EXPIRATION_DAYS = 365 * 100;
    const d = new Date();
    d.setTime(d.getTime() + (COOKIE_EXPIRATION_DAYS * 24 * 60 * 60 * 1000));
    const expires = "expires=" + d.toUTCString();
    document.cookie = `${name}=${value};${expires};path=/`;
}

/**
 * Deletes a cookie by setting its expiration to the past.
 * @param {string} name The name of the cookie to delete.
 */
function deleteCookie(name) {
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
}

/**
 * Initializes the rating system for a specific game.
 * @param {string} gameId The unique ID of the game.
 */
function initializeRatingSystem(gameId) {
    if (!likeButton || !dislikeButton || !likeCountSpan || !dislikeCountSpan) {
        console.error("Rating system HTML elements not found.");
        return;
    }

    async function fetchAndDisplayRatings() {
        let { data, error } = await supabase
            .from('game_ratings')
            .select('likes, dislikes')
            .eq('game_id', gameId)
            .single();

        if (error && error.code === 'PGRST116') {
            console.log(`No ratings found for game ID '${gameId}'. Creating a new entry.`);
            const { error: insertError } = await supabase
                .from('game_ratings')
                .insert([{ game_id: gameId, likes: 0, dislikes: 0 }]);

            if (insertError) {
                console.error('Error creating new game rating entry:', insertError);
                return;
            }
            likeCountSpan.textContent = 0;
            dislikeCountSpan.textContent = 0;
        } else if (error) {
            console.error('Error fetching initial ratings:', error);
            return;
        }

        if (data) {
            likeCountSpan.textContent = data.likes;
            dislikeCountSpan.textContent = data.dislikes;
        }
    }

    // Fetch the initial ratings on page load and every 5 seconds
    fetchAndDisplayRatings();
    setInterval(fetchAndDisplayRatings, 5000); 

    const userVote = getCookie(`game-vote-${gameId}`);
    if (userVote === 'likes') {
        likeButton.classList.add('active');
    } else if (userVote === 'dislikes') {
        dislikeButton.classList.add('active');
    }

    likeButton.addEventListener('click', () => handleVote('likes', gameId));
    dislikeButton.addEventListener('click', () => handleVote('dislikes', gameId));
    
    // Add a listener to the sign-in button
    if (signInButton) {
        signInButton.addEventListener('click', async () => {
            const { error } = await supabase.auth.signInWithOAuth({
                provider: 'github', // You can change this to 'google', 'discord', etc.
            });
            if (error) {
                console.error('Error during sign-in:', error.message);
            }
        });
    }

    // Preserve your existing logic for other buttons
    const commentButton = document.getElementById('commentButton');
    const commentArea = document.getElementById('commentArea');
    const favoriteButton = document.getElementById('favoriteButton');

    if (commentButton && commentArea) {
        commentButton.addEventListener('click', () => {
            commentArea.scrollIntoView({ behavior: 'smooth' });
        });
    }

    if (favoriteButton) {
        favoriteButton.addEventListener('click', () => {
            favoriteButton.classList.toggle('active');
        });
    }
}

/**
 * Handles a user's vote.
 * This version first checks for authentication, then performs optimistic UI updates
 * before sending the database update request.
 * @param {string} voteType 'likes' or 'dislikes'.
 * @param {string} gameId The unique ID of the game.
 */
async function handleVote(voteType, gameId) {
    const { data: { user } } = await supabase.auth.getUser();

    // The key security check: if no user is found, stop and prompt for login.
    if (!user) {
        alert('You must be logged in to rate this game.');
        return;
    }

    // Store current state in case the update fails
    const currentVote = getCookie(`game-vote-${gameId}`);
    const originalLikes = parseInt(likeCountSpan.textContent);
    const originalDislikes = parseInt(dislikeCountSpan.textContent);

    let newLikes = originalLikes;
    let newDislikes = originalDislikes;
    
    // UI changes and cookie update based on vote logic
    if (currentVote === voteType) {
        // User is un-voting
        if (voteType === 'likes') {
            newLikes = Math.max(0, originalLikes - 1);
        } else {
            newDislikes = Math.max(0, originalDislikes - 1);
        }
        likeButton.classList.remove('active');
        dislikeButton.classList.remove('active');
        deleteCookie(`game-vote-${gameId}`);
    } else {
        // User is voting for the first time or changing their vote
        if (currentVote === 'likes') {
            newLikes = Math.max(0, originalLikes - 1);
        } else if (currentVote === 'dislikes') {
            newDislikes = Math.max(0, originalDislikes - 1);
        }
        
        if (voteType === 'likes') {
            newLikes += 1;
            likeButton.classList.add('active');
            dislikeButton.classList.remove('active');
        } else {
            newDislikes += 1;
            dislikeButton.classList.add('active');
            likeButton.classList.remove('active');
        }
        setCookie(`game-vote-${gameId}`, voteType);
    }
    
    // Optimistic UI update
    likeCountSpan.textContent = newLikes;
    dislikeCountSpan.textContent = newDislikes;
    
    // Now, attempt to update the database
    const { error } = await supabase
        .from('game_ratings')
        .update({ likes: newLikes, dislikes: newDislikes })
        .eq('game_id', gameId);

    if (error) {
        console.error(`Error updating rating:`, error);
        alert('Failed to update rating. Please try again.');
        
        // Revert UI changes if the database update fails
        likeCountSpan.textContent = originalLikes;
        dislikeCountSpan.textContent = originalDislikes;
        
        // Revert the cookie and button styles
        if (currentVote === 'likes') {
            setCookie(`game-vote-${gameId}`, 'likes');
            likeButton.classList.add('active');
        } else if (currentVote === 'dislikes') {
            setCookie(`game-vote-${gameId}`, 'dislikes');
            dislikeButton.classList.add('active');
        } else {
            deleteCookie(`game-vote-${gameId}`);
        }
    }
}

// Make the function available globally so gameLoader.js can call it
window.initializeRatingSystem = initializeRatingSystem;