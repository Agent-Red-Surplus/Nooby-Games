const fetch = require('node-fetch');

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const TRUNCATE = (str, n = 2000) =>
  typeof str === "string" && str.length > n ? str.slice(0, n) + '...[truncated]' : str;

async function createVM(API_KEY, memory, cpu) {
  console.log(`[createVM] Creating VM with memory=${memory}, cpu=${cpu}`);
  try {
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
    console.log(`[createVM] Status: ${response.status}, Body: ${TRUNCATE(text)}`);

    let data;
    try {
      data = text ? JSON.parse(text) : null;
    } catch (e) {
      console.error('[createVM] JSON parse error:', e.message);
      return { error: "Invalid JSON from Hyperbeam", raw: text, parseError: e.message, status: response.status };
    }
    return { data, status: response.status, raw: text };
  } catch (error) {
    console.error('[createVM] Fetch error:', error.message);
    return { error: error.message };
  }
}

exports.handler = async function(event) {
  console.log(`[handler] Method: ${event.httpMethod}`);

  if (event.httpMethod === "OPTIONS") {
    return {
      statusCode: 204,
      headers: CORS_HEADERS,
      body: "",
    };
  }

  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      headers: CORS_HEADERS,
      body: JSON.stringify({ error: "Only POST allowed" }),
    };
  }

  const API_KEY = process.env.HYPERBEAM_API_KEY;
  console.log("[handler] API key present:", Boolean(API_KEY));
  if (!API_KEY) {
    return {
      statusCode: 500,
      headers: CORS_HEADERS,
      body: JSON.stringify({ error: "Missing Hyperbeam API key" }),
    };
  }

  let attempt = await createVM(API_KEY, 2048, 2);
  if (attempt.error || attempt.status === 500) {
    console.warn("[handler] Primary attempt failed, retrying with smaller VM specs");
    attempt = await createVM(API_KEY, 1024, 1);
  }

  if (attempt.error || attempt.status === 500) {
    console.error("[handler] Both attempts failed", attempt.error || "");
    return {
      statusCode: 500,
      headers: CORS_HEADERS,
      body: JSON.stringify({
        error: "Failed to create VM on Hyperbeam",
        details: attempt.error || "Empty or 500 response",
        rawResponse: attempt.raw,
        parseError: attempt.parseError || null,
      }),
    };
  }

  const data = attempt.data;
  if (!data?.id || !data?.url) {
    console.error("[handler] Response missing ID or URL");
    return {
      statusCode: 500,
      headers: CORS_HEADERS,
      body: JSON.stringify({ error: "Missing id or url in Hyperbeam response", rawResponse: attempt.raw }),
    };
  }

  console.log("[handler] VM created:", data.id, data.url);
  return {
    statusCode: 200,
    headers: CORS_HEADERS,
    body: JSON.stringify({ id: data.id, url: data.url }),
  };
};
