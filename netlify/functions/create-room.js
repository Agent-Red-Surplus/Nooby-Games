export async function handler() {
  const API_KEY = process.env.HYPERBEAM_API_KEY;

  if (!API_KEY) {
    return {
      statusCode: 500,
      body: JSON.stringify({
        error: "Missing Hyperbeam API key.",
        suggestion: "Set HYPERBEAM_API_KEY in Netlify environment variables."
      }),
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
        memory: 2048,
        cpu: 2,
        timeout: {
          absolute: 43200, // 12h
          inactive: 1800,  // 30min
          offline: 43200,
          warning: 60
        }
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
          error: "Invalid JSON from Hyperbeam",
          raw: text
        }),
      };
    }

    if (!response.ok) {
      // Pass through Hyperbeam’s actual error message
      return {
        statusCode: response.status,
        body: JSON.stringify({
          error: data?.error?.message || data?.error || "Hyperbeam authorization failed.",
          suggestion: "Check your HYPERBEAM_API_KEY in Netlify settings."
        }),
      };
    }

    return {
      statusCode: 200,
      body: JSON.stringify({ url: data.url, id: data.id }),
    };
  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({
        error: err.message,
        suggestion: "Check your internet connection or API key.",
      }),
    };
  }
}
