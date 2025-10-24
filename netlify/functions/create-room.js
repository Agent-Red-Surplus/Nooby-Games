import fetch from "node-fetch";

const TRUNCATE = (s, n = 2000) =>
  typeof s === "string" && s.length > n ? s.slice(0, n) + `...[truncated ${s.length - n}]` : s;

export async function handler() {
  const API_KEY = process.env.HYPERBEAM_API_KEY;
  if (!API_KEY) {
    return {
      statusCode: 500,
      headers: { "Content-Type": "application/json", "Cache-Control": "no-cache" },
      body: JSON.stringify({
        error: "Missing Hyperbeam API key.",
        suggestion: "Set HYPERBEAM_API_KEY in your Netlify environment variables."
      })
    };
  }

  try {
    const response = await fetch("https://engine.hyperbeam.com/v0/vm", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${API_KEY}`,
        "Content-Type": "application/json",
        Accept: "application/json"
      },
      body: JSON.stringify({
        memory: 2048,
        cpu: 2,
        timeout: { absolute: 43200, inactive: 1800, offline: 43200, warning: 60 }
      })
    });

    const text = await response.text();

    if (!text) {
      return {
        statusCode: 502,
        headers: { "Content-Type": "application/json", "Cache-Control": "no-cache" },
        body: JSON.stringify({
          error: "Empty response from Hyperbeam.",
          suggestion: "Verify your API key and request body."
        })
      };
    }

    let data;
    try { data = JSON.parse(text); } 
    catch {
      return {
        statusCode: 502,
        headers: { "Content-Type": "application/json", "Cache-Control": "no-cache" },
        body: JSON.stringify({
          error: "Invalid JSON from Hyperbeam.",
          raw: TRUNCATE(text)
        })
      };
    }

    if (!response.ok || !data.url) {
      return {
        statusCode: response.status || 500,
        headers: { "Content-Type": "application/json", "Cache-Control": "no-cache" },
        body: JSON.stringify({
          error: data?.error?.message || "Hyperbeam returned an error.",
          suggestion: "Check your Hyperbeam dashboard or API key permissions.",
          raw: TRUNCATE(text)
        })
      };
    }

    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json", "Cache-Control": "no-cache" },
      body: JSON.stringify({ url: data.url, id: data.id })
    };
  } catch (err) {
    return {
      statusCode: 500,
      headers: { "Content-Type": "application/json", "Cache-Control": "no-cache" },
      body: JSON.stringify({
        error: "Failed to contact Hyperbeam.",
        details: err.message
      })
    };
  }
}
