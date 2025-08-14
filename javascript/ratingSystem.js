// This is the corrected version of your ratingSystem.js file.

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

/**
 * Gets a cookie by name. This is a helper function to read user votes.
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
    // Set a very long expiration date (100 years) to make the cookie permanent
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

    // A new function to handle fetching and displaying ratings
    async function fetchAndDisplayRatings() {
        // Fetch the initial rating data, and create it if it doesn't exist
        let { data, error } = await supabase
            .from('game_ratings')
            .select('likes, dislikes')
            .eq('game_id', gameId)
            .single();

        if (error && error.code === 'PGRST116') { // PGRST116 means no row was found.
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

    // Fetch the initial ratings on page load
    fetchAndDisplayRatings();

    // Set up a timer to fetch the ratings every 5 minutes (300000 milliseconds)
    setInterval(fetchAndDisplayRatings, 1000);
    
    // Check for a saved user vote and update the UI accordingly
    const userVote = getCookie(`game-vote-${gameId}`);
    if (userVote === 'likes') {
        likeButton.classList.add('active');
    } else if (userVote === 'dislikes') {
        dislikeButton.classList.add('active');
    }

    // Add click listeners to the buttons
    likeButton.addEventListener('click', () => handleVote('likes', gameId));
    dislikeButton.addEventListener('click', () => handleVote('dislikes', gameId));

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
 * Handles a user's vote (like or dislike), including changing their vote.
 * This version first gets the latest data from the database.
 * @param {string} voteType 'likes' or 'dislikes'.
 * @param {string} gameId The unique ID of the game.
 */
async function handleVote(voteType, gameId) {
    // Get the user's current vote from the cookie
    const currentVote = getCookie(`game-vote-${gameId}`);

    // Fetch the most recent data from the database to avoid race conditions
    const { data, error: fetchError } = await supabase
        .from('game_ratings')
        .select('likes, dislikes')
        .eq('game_id', gameId)
        .single();

    if (fetchError) {
        console.error('Error fetching latest ratings:', fetchError);
        return;
    }

    const currentLikes = data.likes;
    const currentDislikes = data.dislikes;

    let newLikes = currentLikes;
    let newDislikes = currentDislikes;
    
    if (currentVote === voteType) {
        // User is un-voting (clicking the same button again)
        if (voteType === 'likes') {
            newLikes = Math.max(0, currentLikes - 1);
        } else {
            newDislikes = Math.max(0, currentDislikes - 1);
        }
        likeButton.classList.remove('active');
        dislikeButton.classList.remove('active');
        deleteCookie(`game-vote-${gameId}`);
    } else {
        // User is voting for the first time or changing their vote
        if (currentVote === 'likes') {
            // Change from like to dislike: decrement likes
            newLikes = Math.max(0, currentLikes - 1);
        } else if (currentVote === 'dislikes') {
            // Change from dislike to like: decrement dislikes
            newDislikes = Math.max(0, currentDislikes - 1);
        }
        
        // Increment the new vote count
        if (voteType === 'likes') {
            newLikes += 1;
            likeButton.classList.add('active');
            dislikeButton.classList.remove('active');
        } else {
            newDislikes += 1;
            dislikeButton.classList.add('active');
            likeButton.classList.remove('active');
        }
        
        // Set the new vote in the cookie
        setCookie(`game-vote-${gameId}`, voteType);
    }
    
    // Update the UI immediately to make the app feel responsive
    likeCountSpan.textContent = newLikes;
    dislikeCountSpan.textContent = newDislikes;
    
    // Update the database with the new counts
    const { error } = await supabase
        .from('game_ratings')
        .update({ likes: newLikes, dislikes: newDislikes })
        .eq('game_id', gameId);

    if (error) {
        console.error(`Error updating rating:`, error);
        // Revert UI changes if the database update fails
        likeCountSpan.textContent = currentLikes;
        dislikeCountSpan.textContent = currentDislikes;
    }
}

// Make the function available globally so gameLoader.js can call it
window.initializeRatingSystem = initializeRatingSystem;