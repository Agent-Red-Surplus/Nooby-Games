// create-room.js
export async function handler() {
  const API_KEY = process.env.HYPERBEAM_API_KEY;

  if (!API_KEY) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "Missing Hyperbeam API key. Please set HYPERBEAM_API_KEY in environment." }),
    };
  }

  try {
    const response = await fetch("https://engine.hyperbeam.com/v0/vm", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        // Improved VM configuration
        memory: 2048,
        cpu: 2,
        timeout: {
          absolute: 3600,
          inactive: 600,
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

    if (!response.ok) {
      return {
        statusCode: response.status,
        body: JSON.stringify({ error: data }),
      };
    }

    // Return VM id and url so we can delete later
    return {
      statusCode: 200,
      body: JSON.stringify({ url: data.url, id: data.id }),
    };
  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: err.message }),
    };
  }
}
