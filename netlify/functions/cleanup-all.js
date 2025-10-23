// netlify/functions/create-room.js
export async function handler() {
    const API_KEY = process.env.HYPERBEAM_API_KEY;
  
    if (!API_KEY) {
      return {
        statusCode: 500,
        body: JSON.stringify({
          error: "Missing Hyperbeam API key. Please set HYPERBEAM_API_KEY in environment."
        }),
      };
    }
  
    const MAX_RETRIES = 50; // max number of retry attempts
    const RETRY_DELAY_MS = 2500; // wait 5 seconds before retry
  
    let attempt = 0;
  
    while (attempt < MAX_RETRIES) {
      try {
        const response = await fetch("https://engine.hyperbeam.com/v0/vm", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            memory: 2048,
            cpu: 2,
            timeout: {
              absolute: 3600,
              inactive: 1800,
              offline: 3600,
              warning: 60,
            },
          }),
        });
  
        const text = await response.text();
        let data;
  
        try {
          data = JSON.parse(text);
        } catch {
          return {
            statusCode: 500,
            body: JSON.stringify({
              error: "Hyperbeam returned invalid JSON",
              raw: text,
            }),
          };
        }
  
        if (response.status === 429) {
          // Too many requests: wait and retry
          attempt++;
          console.warn(`429 Too Many Requests - retrying in ${RETRY_DELAY_MS / 1000}s (attempt ${attempt})`);
          await new Promise(r => setTimeout(r, RETRY_DELAY_MS));
          continue;
        }
  
        if (!response.ok) {
          return {
            statusCode: response.status,
            body: JSON.stringify({ error: data }),
          };
        }
  
        // Success: return VM URL and ID
        return {
          statusCode: 200,
          body: JSON.stringify({ url: data.url, id: data.id }),
        };
  
      } catch (err) {
        attempt++;
        console.warn(`Function error (attempt ${attempt}):`, err.message);
        await new Promise(r => setTimeout(r, RETRY_DELAY_MS));
      }
    }
  
    // All retries failed
    return {
      statusCode: 429,
      body: JSON.stringify({ error: "Too many requests. Please try again later." }),
    };
  }
  