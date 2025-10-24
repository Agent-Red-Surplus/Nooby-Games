import fetch from "node-fetch";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

const TRUNCATE = (s, n = 2000) =>
  typeof s === "string" && s.length > n ? s.slice(0, n) + `...[truncated ${s.length - n}]` : s;

async function createVM(API_KEY, memory, cpu) {
  console.log(`Attempting VM creation: memory=${memory} cpu=${cpu}`);
  const response = await fetch("https://engine.hyperbeam.com/v0/vm", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${API_KEY}`,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      memory,
      cpu,
      timeout: { absolute: 43200, inactive: 1800, offline: 43200, warning: 60 },
    }),
  });

  const text = await response.text();
  console.log("Hyperbeam response status:", response.status);
  console.log("Raw Hyperbeam response:", text);

  let data = null;
  try { data = text ? JSON.parse(text) : null; } 
  catch { data = null; }

  return { response, data, raw: text };
}

export async function handler(event) {
  console.log("=== create-room function called ===");
  console.log("HTTP Method:", event.httpMethod);

  if (event.httpMethod === "OPTIONS") return { statusCode: 204, headers: CORS_HEADERS };
  if (event.httpMethod !== "POST") return { statusCode: 405, headers: CORS_HEADERS, body: JSON.stringify({ error: "Only POST allowed" }) };

  const API_KEY = process.env.HYPERBEAM_API_KEY;
  console.log("API_KEY present:", !!API_KEY);
  if (!API_KEY) return { statusCode: 500, headers: CORS_HEADERS, body: JSON.stringify({ error: "Missing Hyperbeam API key" }) };

  // Try first with 2048/2
  let attempt = await createVM(API_KEY, 2048, 2);

  if (attempt.response.status === 500 || !attempt.raw) {
    console.warn("First attempt failed, retrying with smaller VM specs...");
    attempt = await createVM(API_KEY, 1024, 1);
  }

  if (attempt.response.status === 500 || !attempt.raw) {
    console.error("Both VM creation attempts failed");
    return { statusCode: 500, headers: CORS_HEADERS, body: JSON.stringify({ error: "Failed to create VM on Hyperbeam", rawResponse: TRUNCATE(attempt.raw) }) };
  }

  const data = attempt.data;
  if (!data?.id || !data?.url) {
    console.error("Missing ID or URL in Hyperbeam response");
    return { statusCode: 500, headers: CORS_HEADERS, body: JSON.stringify({ error: "Missing ID or URL in Hyperbeam response", rawResponse: TRUNCATE(attempt.raw) }) };
  }

  console.log("VM created successfully. ID:", data.id, "URL:", data.url);
  return { statusCode: 200, headers: CORS_HEADERS, body: JSON.stringify({ id: data.id, url: data.url }) };
}
