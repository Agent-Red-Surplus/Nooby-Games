import fetch from "node-fetch";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

const TRUNCATE = (s, n = 2000) =>
  typeof s === "string" && s.length > n ? s.slice(0, n) + `...[truncated ${s.length - n}]` : s;

export async function handler(event) {
  // Handle CORS preflight
  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers: CORS_HEADERS };
  }

  // Only allow POST
  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      headers: CORS_HEADERS,
      body: JSON.stringify({ error: "Method not allowed. Use POST." }),
    };
  }

  const API_KEY = process.env.HYPERBEAM_API_KEY;
  if (!API_KEY) {
    return {
      statusCode: 500,
      headers: CORS_HEADERS,
      body: JSON.stringify({
        error: "Missing Hyperbeam API key. Make sure HYPERBEAM_API_KEY is set in Netlify environment variables.",
      }),
    };
  }

  try {
    // Create VM on Hyperbeam
    const response = await fetch("https://engine.hyperbeam.com/v0/vm", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${API_KEY}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        memory: 2048,
        cpu: 2,
        timeout: { absolute: 43200, inactive: 1800, offline: 43200, warning: 60 },
      }),
    });

    const text = await response.text();

    if (!text) {
      return {
        statusCode: 500,
        headers: CORS_HEADERS,
        body: JSON.stringify({ error: "Empty response from Hyperbeam. Check API key and parameters." }),
      };
    }

    let data;
    try { data = JSON.parse(text); } 
    catch {
      return { statusCode: 500, headers: CORS_HEADERS, body: JSON.stringify({ error: "Invalid JSON from Hyperbeam", raw: TRUNCATE(text) }) };
    }

    if (!response.ok) {
      return { statusCode: 500, headers: CORS_HEADERS, body: JSON.stringify({ error: data?.error?.message || "Hyperbeam returned an error", raw: TRUNCATE(text) }) };
    }

    if (!data.id || !data.url) {
      return { statusCode: 500, headers: CORS_HEADERS, body: JSON.stringify({ error: "Missing ID or URL from Hyperbeam response", raw: TRUNCATE(text) }) };
    }

    return {
      statusCode: 200,
      headers: CORS_HEADERS,
      body: JSON.stringify({ id: data.id, url: data.url }),
    };

  } catch (err) {
    return {
      statusCode: 500,
      headers: CORS_HEADERS,
      body: JSON.stringify({ error: "Network error creating room", details: err.message }),
    };
  }
}
