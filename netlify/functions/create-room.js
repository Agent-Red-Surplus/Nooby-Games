import fetch from "node-fetch";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

const TRUNCATE = (s, n = 2000) =>
  typeof s === "string" && s.length > n ? s.slice(0, n) + `...[truncated ${s.length - n}]` : s;

export async function handler(event) {
  console.log("=== create-room function called ===");
  console.log("HTTP Method:", event.httpMethod);

  if (event.httpMethod === "OPTIONS") return { statusCode: 204, headers: CORS_HEADERS };

  if (event.httpMethod !== "POST") {
    console.error("Invalid HTTP method");
    return { statusCode: 405, headers: CORS_HEADERS, body: JSON.stringify({ error: "Only POST allowed" }) };
  }

  const API_KEY = process.env.HYPERBEAM_API_KEY;
  console.log("API_KEY present:", !!API_KEY);

  if (!API_KEY) {
    console.error("Missing API key");
    return { statusCode: 500, headers: CORS_HEADERS, body: JSON.stringify({ error: "Missing Hyperbeam API key" }) };
  }

  try {
    console.log("Creating VM on Hyperbeam...");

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

    console.log("Hyperbeam response status:", response.status);
    const text = await response.text();
    console.log("Raw Hyperbeam response:", text);

    if (!text) {
      console.error("Empty response from Hyperbeam");
      return {
        statusCode: 500,
        headers: CORS_HEADERS,
        body: JSON.stringify({ error: "Empty response from Hyperbeam", suggestion: "Check API key or body parameters" }),
      };
    }

    let data;
    try {
      data = JSON.parse(text);
      console.log("Parsed Hyperbeam data:", data);
    } catch (err) {
      console.error("Failed to parse JSON:", err.message);
      return { statusCode: 500, headers: CORS_HEADERS, body: JSON.stringify({ error: "Invalid JSON from Hyperbeam", raw: TRUNCATE(text) }) };
    }

    if (!response.ok) {
      console.error("Hyperbeam returned error:", data?.error || response.status);
      return { statusCode: 500, headers: CORS_HEADERS, body: JSON.stringify({ error: data?.error?.message || "Hyperbeam error", raw: TRUNCATE(text) }) };
    }

    if (!data.id || !data.url) {
      console.error("Missing ID or URL in Hyperbeam response");
      return { statusCode: 500, headers: CORS_HEADERS, body: JSON.stringify({ error: "Missing ID or URL in Hyperbeam response", raw: TRUNCATE(text) }) };
    }

    console.log("VM created successfully. ID:", data.id, "URL:", data.url);

    return { statusCode: 200, headers: CORS_HEADERS, body: JSON.stringify({ id: data.id, url: data.url }) };
  } catch (err) {
    console.error("Network error creating Hyperbeam VM:", err);
    return { statusCode: 500, headers: CORS_HEADERS, body: JSON.stringify({ error: "Network error creating VM", details: err.message }) };
  }
}
