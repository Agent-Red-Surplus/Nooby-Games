/**
 * @file ratingSystem.js
 * @description Handles user authentication, game ratings (likes/dislikes), favorites, and comments using Supabase.
 *
 * This script manages all interactive user features on the game page, including
 * signing in, signing up, voting on games, adding to favorites, and posting comments.
 * It also handles the UI state based on the user's authentication and their
 * interactions.
 */

const supabaseConfig = window.NOOBY_SUPABASE_CONFIG || {};
const SUPABASE_URL = supabaseConfig.url;
const SUPABASE_ANON_KEY = supabaseConfig.anonKey;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY || !window.supabase?.createClient) {
    throw new Error('Supabase configuration is missing. Check the site deployment secrets.');
}

// Initialize Supabase client
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Get DOM elements for ratings, favorites, and authentication
const likeButton = document.getElementById('likeButton');
const dislikeButton = document.getElementById('dislikeButton');
const likeCountSpan = document.getElementById('likeCount');
const dislikeCountSpan = document.getElementById('dislikeCount');
const favoriteButton = document.getElementById('favoriteButton');
const commentButton = document.getElementById('commentButton'); // New comment button element

const authPopup = document.getElementById('auth-popup');
const closePopupButton = document.getElementById('close-popup');
const googleSignInButton = document.getElementById('google-signin-button');
const githubSignInButton = document.getElementById('github-signin-button');
const gitlabSignInButton = document.getElementById('gitlab-signin-button');
const authButton = document.getElementById('auth-button');

const emailAuthForm = document.getElementById('email-auth-form');
const emailInput = document.getElementById('email-input');
const passwordInput = document.getElementById('password-input');
const submitAuthButton = document.getElementById('submit-auth-button');
const popupTitle = document.getElementById('popup-title');
const authMessage = document.getElementById('auth-message');
const authToggle = document.getElementById('auth-toggle');

const forgotPasswordLink = document.getElementById('forgot-password-link');
const resendEmailLink = document.getElementById('resend-email-link');

// New DOM elements for the comment section
const commentForm = document.getElementById('comment-form');
const usernameInput = document.getElementById('username-input');
const commentTextInput = document.getElementById('comment-text-input');
const commentsContainer = document.getElementById('comments-container');
const commentArea = document.getElementById('commentArea'); // Comment section container

let isSignUp = false;
let isForgotPassword = false;
let gameId = null;

// --- Helper Functions ---

/** Shows the authentication pop-up modal. */
function showAuthPopup() {
    if (authPopup) {
        authPopup.style.display = 'flex';
        isSignUp = false;
        isForgotPassword = false;
        updateAuthForm();
    }
}

/** Hides the authentication pop-up modal. */
function hideAuthPopup() {
    if (authPopup) {
        authPopup.style.display = 'none';
        authMessage.textContent = '';
    }
}

/** Updates the authentication form to switch between Sign In, Sign Up, and Password Reset. */
function updateAuthForm() {
    emailInput.style.display = 'block';
    passwordInput.style.display = 'block';
    googleSignInButton.style.display = 'block';
    githubSignInButton.style.display = 'block';
    gitlabSignInButton.style.display = 'block';
    forgotPasswordLink.style.display = 'block';
    authToggle.style.display = 'block';
    resendEmailLink.style.display = 'none';

    if (isForgotPassword) {
        popupTitle.textContent = 'Reset Password';
        submitAuthButton.textContent = 'Send Reset Email';
        passwordInput.style.display = 'none';
        googleSignInButton.style.display = 'none';
        githubSignInButton.style.display = 'none';
        gitlabSignInButton.style.display = 'none';
        authToggle.style.display = 'none';
        forgotPasswordLink.style.display = 'none';
    } else if (isSignUp) {
        popupTitle.textContent = 'Sign up to rate';
        submitAuthButton.textContent = 'Sign Up';
        authToggle.innerHTML = `Already have an account? <a href="#" id="toggle-link" style="color: black;">Sign In</a>`;
        forgotPasswordLink.style.display = 'none';
        googleSignInButton.style.display = 'none';
        githubSignInButton.style.display = 'none';
        gitlabSignInButton.style.display = 'none';
        resendEmailLink.style.display = 'block';
    } else {
        popupTitle.textContent = 'Sign in to rate';
        submitAuthButton.textContent = 'Sign In';
        authToggle.innerHTML = `Don't have an account? <a href="#" id="toggle-link" style="color: black;">Sign Up</a>`;
    }
    const toggleLink = document.getElementById('toggle-link');
    if (toggleLink) {
        toggleLink.addEventListener('click', (e) => {
            e.preventDefault();
            isSignUp = !isSignUp;
            updateAuthForm();
        });
    }
    authMessage.textContent = '';
}

/** Updates the main UI button based on the user's authentication status. */
async function updateAuthUI(user) {
    if (user) {
        authButton.textContent = 'Sign Out';
        authButton.onclick = async () => {
            const { error } = await supabase.auth.signOut();
            if (error) {
                console.error('Error signing out:', error.message);
            }
        };
        authButton.disabled = false;
    } else {
        authButton.textContent = 'Sign in to rate';
        authButton.onclick = showAuthPopup;
        authButton.disabled = false;
        likeButton.classList.remove('active');
        dislikeButton.classList.remove('active');
        favoriteButton.classList.remove('active');
    }
}

/** Checks the user's vote and updates the UI to show which button is active. */
async function checkUserVote(user) {
    if (!user) {
        likeButton.classList.remove('active');
        dislikeButton.classList.remove('active');
        return;
    }

    // FIX: Use maybeSingle() to prevent 406 error if no vote exists.
    const { data, error } = await supabase
        .from('user_votes')
        .select('vote_type')
        .eq('user_id', user.id)
        .eq('game_id', gameId)
        .maybeSingle();

    if (error) {
        console.error('Error fetching user vote:', error);
        return;
    }

    likeButton.classList.remove('active');
    dislikeButton.classList.remove('active');

    if (data) {
        if (data.vote_type === 'likes') {
            likeButton.classList.add('active');
        } else if (data.vote_type === 'dislikes') {
            dislikeButton.classList.add('active');
        }
    }
}

/** Checks if a user has favorited the current game and updates the UI. */
async function checkUserFavorite(user) {
    if (!user) {
        favoriteButton.classList.remove('active');
        return;
    }

    // FIX: Use maybeSingle() to prevent 406 error if not favorited.
    const { data, error } = await supabase
        .from('user_favorites')
        .select('id')
        .eq('user_id', user.id)
        .eq('game_id', gameId)
        .maybeSingle();

    if (error) {
        console.error('Error fetching user favorite status:', error);
        return;
    }

    if (data) {
        favoriteButton.classList.add('active');
    } else {
        favoriteButton.classList.remove('active');
    }
}

// Listen for authentication state changes and update the UI accordingly.
supabase.auth.onAuthStateChange((event, session) => {
    updateAuthUI(session?.user);
    if (session?.user) {
        hideAuthPopup();
        checkUserVote(session.user);
        checkUserFavorite(session.user);
    } else {
        checkUserVote(null);
        checkUserFavorite(null);
    }
});

// --- Main Rating, Favorite, and Comment System Functions ---

/** Initializes the rating, favorite, and comment system for a specific game ID. */
function initializeRatingSystem(currentGameId) {
    if (!likeButton || !dislikeButton || !likeCountSpan || !dislikeCountSpan || !favoriteButton || !commentButton) {
        console.error("Rating, favorite, or comment system HTML elements not found.");
        return;
    }

    gameId = currentGameId;

    /** Fetches and displays the current likes and dislikes from the database. */
    async function fetchAndDisplayRatings() {
        const { data, error } = await supabase
            .from('game_ratings')
            .select('likes, dislikes')
            .eq('game_id', gameId)
            .maybeSingle(); // FIX: Use maybeSingle() here as well to prevent the 406 error.

        if (error) {
            console.error('Error fetching initial ratings:', error);
            return;
        }

        if (data) {
            likeCountSpan.textContent = data.likes;
            dislikeCountSpan.textContent = data.dislikes;
        } else {
            // If data is null, it means no entry exists. We can now create it.
            const { error: insertError } = await supabase
                .from('game_ratings')
                .insert([{ game_id: gameId, likes: 0, dislikes: 0 }]);

            if (insertError) {
                console.error('Error creating new game rating entry:', insertError);
            }
        }
    }

    fetchAndDisplayRatings();
    setInterval(fetchAndDisplayRatings, 1000);

    supabase.auth.getSession().then(({ data: { session } }) => {
        updateAuthUI(session?.user);
        checkUserVote(session?.user);
        checkUserFavorite(session?.user);
    });

    likeButton.addEventListener('click', () => handleVote('likes'));
    dislikeButton.addEventListener('click', () => handleVote('dislikes'));
    favoriteButton.addEventListener('click', handleFavorite);
    commentButton.addEventListener('click', () => {
        commentArea.scrollIntoView({ behavior: 'smooth' });
    });

    authButton.addEventListener('click', showAuthPopup);
    closePopupButton.addEventListener('click', hideAuthPopup);

    googleSignInButton.addEventListener('click', async () => {
        const redirectUrl = window.location.href;
        console.log("Redirecting to:", redirectUrl);
        const { error } = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
                redirectTo: redirectUrl
            }
        });
        if (error) {
            console.error('Error during sign-in:', error.message);
            authMessage.textContent = `Error: ${error.message}`;
        }
    });

    githubSignInButton.addEventListener('click', async () => {
        const { error } = await supabase.auth.signInWithOAuth({
            provider: 'github',
            options: {
                redirectTo: window.location.href
            }
        });
        if (error) {
            console.error('Error during sign-in:', error.message);
            authMessage.textContent = `Error: ${error.message}`;
        }
    });

    gitlabSignInButton.addEventListener('click', async () => {
        const { error } = await supabase.auth.signInWithOAuth({
            provider: 'gitlab',
            options: {
                redirectTo: window.location.href
            }
        });
        if (error) {
            console.error('Error during sign-in:', error.message);
            authMessage.textContent = `Error: ${error.message}`;
        }
    });

    forgotPasswordLink.addEventListener('click', (e) => {
        e.preventDefault();
        isForgotPassword = true;
        updateAuthForm();
    });

    resendEmailLink.addEventListener('click', async (e) => {
        e.preventDefault();
        const email = emailInput.value;
        if (!email) {
            authMessage.textContent = 'Please enter your email to resend the confirmation code.';
            return;
        }
        const { data, error } = await supabase.auth.resend({
            type: 'signup',
            email: email
        });

        if (error) {
            authMessage.textContent = `Error resending email: ${error.message}`;
        } else {
            authMessage.textContent = 'Confirmation email resent! Please check your inbox.';
        }
    });

    emailAuthForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        authMessage.textContent = '';
        const email = emailInput.value;
        const password = passwordInput.value;

        if (isForgotPassword) {
            const { error } = await supabase.auth.resetPasswordForEmail(email);
            if (error) {
                authMessage.textContent = `Error sending reset email: ${error.message}`;
            } else {
                authMessage.textContent = 'Password reset email sent! Please check your inbox.';
                isForgotPassword = false;
                updateAuthForm();
            }
        } else if (isSignUp) {
            const { error } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    emailRedirectTo: window.location.href
                }
            });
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
    
    // Initialize comment section
    setupCommentSection();
}

/** Handles a user's vote submission, including adding, removing, or switching votes. */
async function handleVote(voteType) {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        showAuthPopup();
        return;
    }

    const { data: currentRatings, error: ratingsError } = await supabase
        .from('game_ratings')
        .select('likes, dislikes')
        .eq('game_id', gameId)
        .maybeSingle();
    
    if (ratingsError) {
        console.error('Error fetching current ratings:', ratingsError);
        return;
    }
    const currentLikes = currentRatings ? currentRatings.likes : 0;
    const currentDislikes = currentRatings ? currentRatings.dislikes : 0;

    const { data: existingVote, error: fetchError } = await supabase
        .from('user_votes')
        .select('vote_type')
        .eq('user_id', user.id)
        .eq('game_id', gameId)
        .maybeSingle();
    
    if (fetchError) {
        console.error('Error fetching existing vote:', fetchError);
        return;
    }
    
    const currentVoteType = existingVote ? existingVote.vote_type : null;
    let newLikes = currentLikes;
    let newDislikes = currentDislikes;
    let newVoteType;

    if (currentVoteType === voteType) {
        newVoteType = null;
        if (voteType === 'likes') {
            newLikes = Math.max(0, newLikes - 1);
        } else {
            newDislikes = Math.max(0, newDislikes - 1);
        }
    } else {
        newVoteType = voteType;
        if (currentVoteType === null) {
            if (newVoteType === 'likes') {
                newLikes++;
            } else {
                newDislikes++;
            }
        } else {
            if (currentVoteType === 'likes') {
                newLikes = Math.max(0, newLikes - 1);
                newDislikes++;
            } else {
                newDislikes = Math.max(0, newDislikes - 1);
                newLikes++;
            }
        }
    }

    if (newVoteType !== null) {
        const { error: upsertError } = await supabase
            .from('user_votes')
            .upsert({ user_id: user.id, game_id: gameId, vote_type: newVoteType }, { onConflict: 'user_id, game_id' }); // FIX: Added onConflict option to resolve the duplicate key error.
        if (upsertError) {
            console.error('Error upserting vote:', upsertError);
            return;
        }
    } else {
        const { error: deleteError } = await supabase
            .from('user_votes')
            .delete()
            .eq('user_id', user.id)
            .eq('game_id', gameId);
        if (deleteError) {
            console.error('Error un-voting:', deleteError);
            return;
        }
    }

    const { error: updateError } = await supabase
        .from('game_ratings')
        .update({ likes: newLikes, dislikes: newDislikes })
        .eq('game_id', gameId);

    if (updateError) {
        console.error('Error updating ratings:', updateError);
        return;
    }
    
    checkUserVote(user);
    likeCountSpan.textContent = newLikes;
    dislikeCountSpan.textContent = newDislikes;
}

/** Handles adding or removing a game from a user's favorites. */
async function handleFavorite() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
        showAuthPopup();
        return;
    }

    const isFavorited = favoriteButton.classList.contains('active');
    
    if (isFavorited) {
        // Remove from favorites
        const { error } = await supabase
            .from('user_favorites')
            .delete()
            .eq('user_id', user.id)
            .eq('game_id', gameId);

        if (error) {
            console.error('Error removing from favorites:', error);
            return;
        }
    } else {
        // Add to favorites
        const { error } = await supabase
            .from('user_favorites')
            .insert({ user_id: user.id, game_id: gameId });

        if (error) {
            console.error('Error adding to favorites:', error);
            return;
        }
    }
    
    // Update the UI to reflect the change immediately
    checkUserFavorite(user);
}

// --- New Comment Section Functions ---

/** Initializes the comment section by fetching and displaying comments. */
function setupCommentSection() {
    if (!commentForm || !usernameInput || !commentTextInput || !commentsContainer) {
        console.error("Comment section HTML elements not found.");
        return;
    }

    // Load username from session storage if available
    const savedUsername = sessionStorage.getItem('commentUsername');
    if (savedUsername) {
        usernameInput.value = savedUsername;
    }

    // Add event listener for comment form submission
    commentForm.addEventListener('submit', handleCommentSubmit);
    
    // Fetch and display comments on page load and every few seconds
    fetchAndDisplayComments();
    setInterval(fetchAndDisplayComments, 5000);
}

/** Fetches comments for the current game and renders them on the page. */
async function fetchAndDisplayComments() {
    if (!gameId) return;

    const { data, error } = await supabase
        .from('game_comments')
        .select('*')
        .eq('game_id', gameId)
        .order('created_at', { ascending: false });

    if (error) {
        console.error('Error fetching comments:', error);
        return;
    }

    // Clear old comments
    commentsContainer.innerHTML = '';

    if (data && data.length > 0) {
        data.forEach(comment => {
            const commentElement = document.createElement('div');
            commentElement.className = 'bg-white p-4 rounded-lg shadow-sm';
            
            // Format the timestamp
            const commentDate = new Date(comment.created_at);
            const formattedDate = commentDate.toLocaleDateString() + ' at ' + commentDate.toLocaleTimeString();

            commentElement.innerHTML = `
                <div class="flex items-center space-x-2">
                    <span class="font-bold text-indigo-600">${comment.username || 'Anonymous'}</span>
                    <span class="text-xs text-gray-500">${formattedDate}</span>
                </div>
                <p class="mt-2 text-gray-800">${comment.comment_text}</p>
            `;
            commentsContainer.appendChild(commentElement);
        });
    } else {
        commentsContainer.innerHTML = '<p class="text-gray-500">No comments yet. Be the first to leave one!</p>';
    }
}

/** Handles the comment form submission. */
async function handleCommentSubmit(event) {
    event.preventDefault();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        showAuthPopup();
        return;
    }

    const username = usernameInput.value.trim();
    const commentText = commentTextInput.value.trim();

    if (!username || !commentText) {
        alert('Please enter a username and a comment.');
        return;
    }

    // Save the username to session storage for persistence
    sessionStorage.setItem('commentUsername', username);

    const { error } = await supabase
        .from('game_comments')
        .insert({
            user_id: user.id,
            game_id: gameId,
            username: username,
            comment_text: commentText
        });

    if (error) {
        console.error('Error posting comment:', error);
        alert('Could not post comment. Please try again.');
    } else {
        // Clear the comment text input and refresh comments
        commentTextInput.value = '';
        fetchAndDisplayComments();
    }
}

window.initializeRatingSystem = initializeRatingSystem;