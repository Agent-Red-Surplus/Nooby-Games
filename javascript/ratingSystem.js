// ratingSystem.js

const SUPABASE_URL = 'https://qosdfujapnyjkomzzqby.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFvc2RmdWphcG55amtvbXp6cWJ5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTUxMzI0MDgsImV4cCI6MjA3MDcwODQwOH0.SMXIyCu9_pmUnHhbjFb4frh9jmn8_Ukp88Y9JsbMAGQ';

const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const likeButton = document.getElementById('likeButton');
const dislikeButton = document.getElementById('dislikeButton');
const likeCountSpan = document.getElementById('likeCount');
const dislikeCountSpan = document.getElementById('dislikeCount');

// New authentication elements
const authPopup = document.getElementById('auth-popup');
const closePopupButton = document.getElementById('close-popup');
const googleSignInButton = document.getElementById('google-signin-button');
const authButton = document.getElementById('auth-button');

// New email auth elements
const emailAuthForm = document.getElementById('email-auth-form');
const emailInput = document.getElementById('email-input');
const passwordInput = document.getElementById('password-input');
const submitAuthButton = document.getElementById('submit-auth-button');
const popupTitle = document.getElementById('popup-title');
const authMessage = document.getElementById('auth-message');
const authToggle = document.getElementById('auth-toggle');
const toggleLink = document.getElementById('toggle-link');

let isSignUp = false;

// --- Helper Functions ---
function getCookie(name) {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop().split(';').shift();
    return null;
}

function setCookie(name, value) {
    const COOKIE_EXPIRATION_DAYS = 365 * 100;
    const d = new Date();
    d.setTime(d.getTime() + (COOKIE_EXPIRATION_DAYS * 24 * 60 * 60 * 1000));
    const expires = "expires=" + d.toUTCString();
    document.cookie = `${name}=${value};${expires};path=/`;
}

function deleteCookie(name) {
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
}

/**
 * Shows the authentication pop-up.
 */
function showAuthPopup() {
    if (authPopup) {
        authPopup.style.display = 'flex';
    }
}

/**
 * Hides the authentication pop-up.
 */
function hideAuthPopup() {
    if (authPopup) {
        authPopup.style.display = 'none';
        authMessage.textContent = ''; // Clear message on close
    }
}

/**
 * Handles the state of the authentication UI elements.
 * @param {object} user The user object from Supabase session.
 */
async function updateAuthUI(user) {
    if (user) {
        authButton.textContent = 'Signed in!';
        authButton.disabled = true;
    } else {
        authButton.textContent = 'Sign in to rate';
        authButton.disabled = false;
    }
}

// Listen for auth state changes to update the UI
supabase.auth.onAuthStateChange((event, session) => {
    updateAuthUI(session?.user);
    if (session?.user) {
        hideAuthPopup();
    }
});

// --- Main Rating System Functions ---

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

    // Fetch the initial ratings and update every 5 seconds
    fetchAndDisplayRatings();
    setInterval(fetchAndDisplayRatings, 5000); 

    const userVote = getCookie(`game-vote-${gameId}`);
    if (userVote === 'likes') {
        likeButton.classList.add('active');
    } else if (userVote === 'dislikes') {
        dislikeButton.classList.add('active');
    }
    
    // Check initial auth state on page load
    supabase.auth.getUser().then(({ data: { user } }) => {
        updateAuthUI(user);
    });

    // Add click listeners
    likeButton.addEventListener('click', () => handleVote('likes', gameId));
    dislikeButton.addEventListener('click', () => handleVote('dislikes', gameId));
    
    authButton.addEventListener('click', showAuthPopup);
    closePopupButton.addEventListener('click', hideAuthPopup);

    // Social sign-in
    googleSignInButton.addEventListener('click', async () => {
        const { error } = await supabase.auth.signInWithOAuth({ provider: 'google' });
        if (error) {
            console.error('Error during sign-in:', error.message);
        }
    });

    // Email/Password sign-up and sign-in
    emailAuthForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = emailInput.value;
        const password = passwordInput.value;

        if (isSignUp) {
            const { error } = await supabase.auth.signUp({ email, password });
            if (error) {
                authMessage.textContent = `Error signing up: ${error.message}`;
            } else {
                authMessage.textContent = 'Please check your email to confirm your account!';
                emailAuthForm.reset();
            }
        } else {
            const { error } = await supabase.auth.signInWithPassword({ email, password });
            if (error) {
                authMessage.textContent = `Error signing in: ${error.message}`;
            }
        }
    });

    // Toggle between sign-in and sign-up
    toggleLink.addEventListener('click', (e) => {
        e.preventDefault();
        isSignUp = !isSignUp;
        if (isSignUp) {
            popupTitle.textContent = 'Sign up to rate';
            submitAuthButton.textContent = 'Sign Up';
            authToggle.innerHTML = `Already have an account? <a href="#" id="toggle-link">Sign In</a>`;
        } else {
            popupTitle.textContent = 'Sign in to rate';
            submitAuthButton.textContent = 'Sign In';
            authToggle.innerHTML = `Don't have an account? <a href="#" id="toggle-link">Sign Up</a>`;
        }
        // Re-attach the event listener to the new toggle link
        document.getElementById('toggle-link').addEventListener('click', (e) => {
            e.preventDefault();
            isSignUp = !isSignUp;
            updateAuthForm();
        });
        authMessage.textContent = ''; // Clear message on toggle
    });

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
 * Handles a user's vote, checking for authentication first.
 * @param {string} voteType 'likes' or 'dislikes'.
 * @param {string} gameId The unique ID of the game.
 */
async function handleVote(voteType, gameId) {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        showAuthPopup(); // Show pop-up if user is not logged in
        return;
    }

    const currentVote = getCookie(`game-vote-${gameId}`);
    const originalLikes = parseInt(likeCountSpan.textContent);
    const originalDislikes = parseInt(dislikeCountSpan.textContent);

    let newLikes = originalLikes;
    let newDislikes = originalDislikes;
    
    if (currentVote === voteType) {
        if (voteType === 'likes') {
            newLikes = Math.max(0, originalLikes - 1);
        } else {
            newDislikes = Math.max(0, originalDislikes - 1);
        }
        likeButton.classList.remove('active');
        dislikeButton.classList.remove('active');
        deleteCookie(`game-vote-${gameId}`);
    } else {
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
    
    likeCountSpan.textContent = newLikes;
    dislikeCountSpan.textContent = newDislikes;
    
    const { error } = await supabase
        .from('game_ratings')
        .update({ likes: newLikes, dislikes: newDislikes })
        .eq('game_id', gameId);

    if (error) {
        console.error(`Error updating rating:`, error);
        alert('Failed to update rating. Please try again.');
        
        likeCountSpan.textContent = originalLikes;
        dislikeCountSpan.textContent = originalDislikes;
        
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

window.initializeRatingSystem = initializeRatingSystem;