const SUPABASE_URL = 'https://qosdfujapnyjkomzzqby.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFvc2RmdWphcG55amtvbXp6cWJ5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTUxMzI0MDgsImV4cCI6MjA3MDcwODQwOH0.SMXIyCu9_pmUnHhbjFb4frh9jmn8_Ukp88Y9JsbMAGQ';

// Initialize Supabase client
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Get DOM elements for ratings and authentication
const likeButton = document.getElementById('likeButton');
const dislikeButton = document.getElementById('dislikeButton');
const likeCountSpan = document.getElementById('likeCount');
const dislikeCountSpan = document.getElementById('dislikeCount');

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

// New DOM elements for password reset and resend confirmation
const forgotPasswordLink = document.getElementById('forgot-password-link');
const resendEmailLink = document.getElementById('resend-email-link');

let isSignUp = false; // Flag to toggle between sign-in and sign-up forms
let isForgotPassword = false; // Flag for password reset state
let gameId = null; // Variable to store the current game ID

// --- Helper Functions ---

/** Shows the authentication pop-up modal. */
function showAuthPopup() {
    if (authPopup) {
        authPopup.style.display = 'flex';
        // Reset form state to sign-in by default
        isSignUp = false;
        isForgotPassword = false;
        updateAuthForm();
    }
}

/** Hides the authentication pop-up modal. */
function hideAuthPopup() {
    if (authPopup) {
        authPopup.style.display = 'none';
        authMessage.textContent = ''; // Clear message on close
    }
}

/** Updates the authentication form to switch between Sign In, Sign Up, and Password Reset. */
function updateAuthForm() {
    // Show all elements by default and hide as needed
    emailInput.style.display = 'block';
    passwordInput.style.display = 'block';
    googleSignInButton.style.display = 'block';
    githubSignInButton.style.display = 'block';
    gitlabSignInButton.style.display = 'block';
    forgotPasswordLink.style.display = 'block';
    authToggle.style.display = 'block';
    resendEmailLink.style.display = 'none'; // Initially hidden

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
    // Re-attach the event listener to the new toggle link
    const toggleLink = document.getElementById('toggle-link');
    if (toggleLink) {
        toggleLink.addEventListener('click', (e) => {
            e.preventDefault();
            isSignUp = !isSignUp;
            updateAuthForm();
        });
    }
    authMessage.textContent = ''; // Clear message on toggle
}

/** Updates the main UI button based on the user's authentication status. */
async function updateAuthUI(user) {
    if (user) {
        // User is signed in, so the button should be a sign out button
        authButton.textContent = 'Sign Out';
        authButton.onclick = async () => {
            const { error } = await supabase.auth.signOut();
            if (error) {
                console.error('Error signing out:', error.message);
            }
        };
        authButton.disabled = false;
    } else {
        // User is signed out
        authButton.textContent = 'Sign in to rate';
        authButton.onclick = showAuthPopup;
        authButton.disabled = false;
        // Also ensure no buttons are active if user is logged out
        likeButton.classList.remove('active');
        dislikeButton.classList.remove('active');
    }
}

/** Checks the user's vote and updates the UI to show which button is active. */
async function checkUserVote(user) {
    if (!user) {
        likeButton.classList.remove('active');
        dislikeButton.classList.remove('active');
        return;
    }

    const { data, error } = await supabase
        .from('user_votes')
        .select('vote_type')
        .eq('user_id', user.id)
        .eq('game_id', gameId)
        .single();

    if (error && error.code !== 'PGRST116') {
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

// Listen for authentication state changes and update the UI accordingly.
// This is what handles the automatic sign-in when a user is redirected
// from a confirmation or password reset email, and also after a successful
// Google/GitHub/GitLab sign-in.
supabase.auth.onAuthStateChange((event, session) => {
    updateAuthUI(session?.user);
    if (session?.user) {
        hideAuthPopup();
        checkUserVote(session.user);
    } else {
        checkUserVote(null);
    }
});

// --- Main Rating System Functions ---

/** Initializes the rating system for a specific game ID. */
function initializeRatingSystem(currentGameId) {
    if (!likeButton || !dislikeButton || !likeCountSpan || !dislikeCountSpan) {
        console.error("Rating system HTML elements not found.");
        return;
    }

    gameId = currentGameId; // Set the global game ID

    /** Fetches and displays the current likes and dislikes from the database. */
    async function fetchAndDisplayRatings() {
        const { data, error } = await supabase
            .from('game_ratings')
            .select('likes, dislikes')
            .eq('game_id', gameId)
            .single();

        if (error && error.code === 'PGRST116') {
            // No ratings found, create a new entry with initial values
            const { error: insertError } = await supabase
                .from('game_ratings')
                .insert([{ game_id: gameId, likes: 0, dislikes: 0 }]);

            if (insertError) {
                console.error('Error creating new game rating entry:', insertError);
            }
        } else if (error) {
            console.error('Error fetching initial ratings:', error);
            return;
        }

        if (data) {
            likeCountSpan.textContent = data.likes;
            dislikeCountSpan.textContent = data.dislikes;
        }
    }

    // Fetch and display ratings immediately and then every second
    fetchAndDisplayRatings();
    setInterval(fetchAndDisplayRatings, 1000);

    // I've updated this to use getSession to handle potential race conditions on redirect
    // Check user authentication status on page load
    supabase.auth.getSession().then(({ data: { session } }) => {
        updateAuthUI(session?.user);
        checkUserVote(session?.user);
    });

    // Add event listeners for the rating buttons
    likeButton.addEventListener('click', () => handleVote('likes'));
    dislikeButton.addEventListener('click', () => handleVote('dislikes'));

    authButton.addEventListener('click', showAuthPopup);
    closePopupButton.addEventListener('click', hideAuthPopup);

    // Add event listeners for the authentication pop-up
    googleSignInButton.addEventListener('click', async () => {
        const redirectUrl = window.location.href;
        console.log("Redirecting to:", redirectUrl); // Log the redirect URL for debugging
        const { error } = await supabase.auth.signInWithOAuth({ 
            provider: 'google',
            options: {
                redirectTo: redirectUrl // Redirect to current page after sign-in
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
                redirectTo: window.location.href // Redirect to current page after sign-in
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
                redirectTo: window.location.href // Redirect to current page after sign-in
            }
        });
        if (error) {
            console.error('Error during sign-in:', error.message);
            authMessage.textContent = `Error: ${error.message}`;
        }
    });

    // Event listener for "Forgot Password?" link
    forgotPasswordLink.addEventListener('click', (e) => {
        e.preventDefault();
        isForgotPassword = true;
        updateAuthForm();
    });

    // Event listener for "Resend confirmation email?" link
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
        authMessage.textContent = ''; // Clear previous message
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
                    emailRedirectTo: window.location.href // Redirect to current page after confirmation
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
        .single();
    
    if (ratingsError && ratingsError.code !== 'PGRST116') {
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
        .single();
    
    if (fetchError && fetchError.code !== 'PGRST116') {
        console.error('Error fetching existing vote:', fetchError);
        return;
    }

    const currentVoteType = existingVote ? existingVote.vote_type : null;
    let newLikes = currentLikes;
    let newDislikes = currentDislikes;
    
    // Check if the user is un-voting (clicking the same button again)
    if (currentVoteType === voteType) {
        // Remove the vote
        const { error: deleteError } = await supabase
            .from('user_votes')
            .delete()
            .eq('user_id', user.id)
            .eq('game_id', gameId);
        if (deleteError) {
            console.error('Error un-voting:', deleteError);
            return;
        }

        if (voteType === 'likes') {
            newLikes = Math.max(0, newLikes - 1);
        } else {
            newDislikes = Math.max(0, newDislikes - 1);
        }
    } 
    // Check if the user is switching their vote
    else if (currentVoteType !== null) {
        // Update the vote to the new type
        const { error: upsertError } = await supabase
            .from('user_votes')
            .upsert({ user_id: user.id, game_id: gameId, vote_type: voteType });
        if (upsertError) {
            console.error('Error switching vote:', upsertError);
            return;
        }

        // Adjust the counts: decrement the old vote, increment the new one
        if (currentVoteType === 'likes') {
            newLikes = Math.max(0, newLikes - 1);
            newDislikes++;
        } else { // currentVoteType is 'dislikes'
            newDislikes = Math.max(0, newDislikes - 1);
            newLikes++;
        }
    } 
    // Otherwise, this is a new vote
    else {
        const { error: upsertError } = await supabase
            .from('user_votes')
            .upsert({ user_id: user.id, game_id: gameId, vote_type: voteType });
        if (upsertError) {
            console.error('Error voting:', upsertError);
            return;
        }
        
        if (voteType === 'likes') {
            newLikes++;
        } else {
            newDislikes++;
        }
    }

    // Update the main game_ratings table with the new counts
    const { error: updateError } = await supabase
        .from('game_ratings')
        .update({ likes: newLikes, dislikes: newDislikes })
        .eq('game_id', gameId);

    if (updateError) {
        console.error('Error updating ratings:', updateError);
        return;
    }
    
    // Update the UI to show the new vote state
    checkUserVote(user);
    // Also update the displayed counts immediately without waiting for the interval
    likeCountSpan.textContent = newLikes;
    dislikeCountSpan.textContent = newDislikes;
}

window.initializeRatingSystem = initializeRatingSystem;
