export async function handler() {
  const API_KEY = process.env.HYPERBEAM_API_KEY;
  if (!API_KEY) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "Missing Hyperbeam API key" }),
    };
  }

  try {
    // Create VM
    const response = await fetch("https://engine.hyperbeam.com/v0/vm", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        timeout: {
          absolute: 43200, // 12 hours
          inactive: 1800,  // 30 minutes
          offline: 3600,   // 1 hour offline window
          warning: 60,     // warn before shutdown
        },
        metadata: {
          created_at: Date.now(),
          owner: "netlify-production",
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
        body: JSON.stringify({ error: "Invalid JSON from Hyperbeam", raw: text }),
      };
    }

    if (!response.ok) {
      return {
        statusCode: response.status,
        body: JSON.stringify({ error: data.error || data }),
      };
    }

    return {
      statusCode: 200,
      body: JSON.stringify({ id: data.id, url: data.url }),
    };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
}
