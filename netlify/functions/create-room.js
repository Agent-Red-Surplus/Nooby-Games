// netlify/functions/create-room.js
import fetch from "node-fetch";

const TRUNCATE = (s, n = 2000) =>
  typeof s === "string" && s.length > n ? s.slice(0, n) + `...[truncated ${s.length - n}]` : s;

export async function handler() {
  const API_KEY = process.env.HYPERBEAM_API_KEY;

  if (!API_KEY) {
    return {
      statusCode: 200,
      body: JSON.stringify({
        error: "Missing Hyperbeam API key.",
        suggestion: "Set HYPERBEAM_API_KEY in Netlify environment variables."
      })
    };
  }

  try {
    const response = await fetch("https://engine.hyperbeam.com/v0/vm", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${API_KEY}`,
        "Content-Type": "application/json",
        "Accept": "application/json"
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
      })
    });

    const text = await response.text();

    if (!text) {
      return {
        statusCode: 200,
        body: JSON.stringify({
          error: "Empty response from Hyperbeam",
          suggestion: "Check your API key and request parameters."
        })
      };
    }

    let data;
    try { data = JSON.parse(text); } 
    catch {
      return {
        statusCode: 200,
        body: JSON.stringify({
          error: "Invalid JSON from Hyperbeam",
          raw: TRUNCATE(text)
        })
      };
    }

    if (!response.ok) {
      return {
        statusCode: 200,
        body: JSON.stringify({
          error: data?.error?.message || data?.error || "Hyperbeam returned an error",
          suggestion: "Check your API key and parameters.",
          raw: TRUNCATE(text)
        })
      };
    }

    if (!data.url || !data.id) {
      return {
        statusCode: 200,
        body: JSON.stringify({
          error: "Hyperbeam response missing URL or ID",
          raw: TRUNCATE(text)
        })
      };
    }

    return {
      statusCode: 200,
      body: JSON.stringify({ url: data.url, id: data.id })
    };

  } catch (err) {
    return {
      statusCode: 200,
      body: JSON.stringify({
        error: "Network or server error while creating room",
        details: err.message
      })
    };
  }
}
