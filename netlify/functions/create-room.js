const fetch = require('node-fetch');

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS"
};

const TRUNCATE = (s, n = 2000) =>
  typeof s === "string" && s.length > n ? s.slice(0, n) + `...[truncated ${s.length - n}]` : s;

async function createVM(API_KEY, memory, cpu) {
  try {
    console.log("Creating VM with memory:", memory, "cpu:", cpu);
    const response = await fetch("https://engine.hyperbeam.com/v0/vm", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${API_KEY}`,
        "Content-Type": "application/json",
        Accept: "application/json"
      },
      body: JSON.stringify({
        memory,
        cpu,
        timeout: { absolute: 43200, inactive: 1800, offline: 43200, warning: 60 }
      })
    });

    const text = await response.text();
    console.log("Hyperbeam response status:", response.status);
    console.log("Raw Hyperbeam response:", text);

    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch (e) { 
      console.error("Failed to parse JSON from Hyperbeam:", e.message); 
      return { response, data: null, raw: text, parseError: e.message };
    }
    return { response, data, raw: text };
  } catch (err) {
    console.error("Error in createVM:", err.message);
    return { error: err.message };
  }
}

exports.handler = async (event) => {
  console.log("Function entered. HTTP Method:", event.httpMethod);
  console.log("Event body:", event.body);
  try {
    const API_KEY = process.env.HYPERBEAM_API_KEY;
    console.log("API_KEY present?", !!API_KEY);

    if (event.httpMethod === "OPTIONS") {
      return { statusCode: 204, headers: CORS_HEADERS };
    }
    if (event.httpMethod !== "POST") {
      console.warn("Incorrect HTTP Method");
      return {
        statusCode: 405,
        headers: CORS_HEADERS,
        body: JSON.stringify({ error: "Only POST allowed" })
      };
    }
    if (!API_KEY) {
      console.error("Missing Hyperbeam API key");
      return { statusCode: 500, headers: CORS_HEADERS, body: JSON.stringify({ error: "Missing Hyperbeam API key" }) };
    }

    let attempt = await createVM(API_KEY, 2048, 2);
    if (attempt.error || attempt.response.status === 500 || !attempt.raw) {
      console.warn("First attempt failed, retrying with smaller VM specs...");
      attempt = await createVM(API_KEY, 1024, 1);
    }
    if (attempt.error || attempt.response.status === 500 || !attempt.raw) {
      console.error("Both VM creation attempts failed");
      return {
        statusCode: 500,
        headers: CORS_HEADERS,
        body: JSON.stringify({
          error: "Failed to create VM on Hyperbeam",
          details: attempt.error || "Empty or 500 response",
          rawResponse: TRUNCATE(attempt.raw),
          parseError: attempt.parseError || null
        })
      };
    }

    const data = attempt.data;
    if (!data?.id || !data?.url) {
      console.error("Missing ID or URL in Hyperbeam response");
      return {
        statusCode: 500,
        headers: CORS_HEADERS,
        body: JSON.stringify({
          error: "Missing ID or URL in Hyperbeam response",
          rawResponse: TRUNCATE(attempt.raw)
        })
      };
    }

    console.log("VM created successfully. ID:", data.id, "URL:", data.url);
    return {
      statusCode: 200,
      headers: CORS_HEADERS,
      body: JSON.stringify({ id: data.id, url: data.url })
    };
  } catch (err) {
    console.error("Unexpected server error in handler:", err.message);
    return {
      statusCode: 500,
      headers: CORS_HEADERS,
      body: JSON.stringify({ error: "Unexpected server error", details: err.message })
    };
  }
};
