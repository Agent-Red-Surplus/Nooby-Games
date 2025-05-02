// api/saveLocalStorage.js

const { createClient } = require('@supabase/supabase-js');

// Initialize Supabase Client
NEXT_PUBLIC_SUPABASE_URL=https://dkmniznahiycecafeekk.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRrbW5pem5haGl5Y2VjYWZlZWtrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDYxNTU4MjUsImV4cCI6MjA2MTczMTgyNX0.SHUIr1C18YihI-UFqk5NmIiPuz7nTRCcaqJtAkJVPFM
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  try {
    // Expect the data to be sent in the request body as JSON
    const { localStorageData, userId } = req.body;

    if (!userId || !localStorageData) {
      return res.status(400).json({ message: 'Missing required data (userId, localStorageData)' });
    }

    // Upsert the user data into the Supabase table
    const { data, error } = await supabase
      .from('user_data')
      .upsert({
        id: userId, // Use the user ID (or generate one on the client side)
        local_storage: localStorageData, // Save the local storage data as JSON
        created_at: new Date().toISOString(), // Timestamp of when the data was saved
      });

    if (error) {
      return res.status(500).json({ message: 'Error saving data', error });
    }

    // Return success response
    return res.status(200).json({ message: 'Data successfully saved to Supabase', data });
  } catch (error) {
    return res.status(500).json({ message: 'Internal Server Error', error });
  }
};
