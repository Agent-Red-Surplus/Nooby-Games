// netlify/functions/create-room.js

export async function handler() {
  const API_KEY = process.env.HYPERBEAM_API_KEY;

  if (!API_KEY) {
    console.error("Missing HYPERBEAM_API_KEY in environment");
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "Missing HYPERBEAM_API_KEY" }),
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
        // Basic configuration for the VM
        timeout: {
          absolute: 3600, // 1 hour
          inactive: 600,  // 10 minutes
          offline: 3600,  // 1 hour
          warning: 60,    // 1 minute before timeout
        },
      }),
    });

    const text = await response.text();
    let data;

    try {
      data = JSON.parse(text);
    } catch {
      console.error("Failed to parse JSON response:", text);
      return {
        statusCode: 500,
        body: JSON.stringify({
          error: "Invalid JSON response from Hyperbeam",
          raw: text,
        }),
      };
    }

    if (!response.ok) {
      console.error("Hyperbeam API error:", data);
      return {
        statusCode: response.status,
        body: JSON.stringify({ error: data }),
      };
    }

    console.log("Hyperbeam room created successfully:", data);
    return {
      statusCode: 200,
      body: JSON.stringify(data),
    };
  } catch (err) {
    console.error("Function error:", err);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: err.message }),
    };
  }
}
