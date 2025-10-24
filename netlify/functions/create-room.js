const fetch = require('node-fetch');

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const TRUNCATE = (s, limit = 2000) =>
  typeof s === "string" && s.length > limit ? s.slice(0, limit) + '...[truncated]' : s;

async function createVM(API_KEY, memory, cpu) {
  console.log(`[createVM] Request VM memory=${memory}, cpu=${cpu}`);
  try {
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
    console.log(`[createVM] Response status: ${response.status}`);
    console.log(`[createVM] Response body: ${TRUNCATE(text)}`);

    let data;
    try {
      data = text ? JSON.parse(text) : null;
    } catch (e) {
      console.error('[createVM] JSON parse error:', e.message);
      return { error: "Invalid JSON from Hyperbeam", raw: text, parseError: e.message, status: response.status };
    }
    return { data, status: response.status, raw: text };
  } catch (err) {
    console.error('[createVM] Fetch error:', err.message);
    return { error: err.message };
  }
}

exports.handler = async function(event) {
  console.log(`[handler] HTTP method: ${event.httpMethod}`);

  if (event.httpMethod === "OPTIONS") {
    // CORS preflight request
    return {
      statusCode: 204,
      headers: CORS_HEADERS,
      body: ""
    };
  }

  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      headers: CORS_HEADERS,
      body: JSON.stringify({ error: "Only POST allowed" })
    };
  }

  const API_KEY = process.env.HYPERBEAM_API_KEY;
  console.log("[handler] API key present:", !!API_KEY);
  if (!API_KEY) {
    return {
      statusCode: 500,
      headers: CORS_HEADERS,
      body: JSON.stringify({ error: "Missing Hyperbeam API key" })
    };
  }

  let attempt = await createVM(API_KEY, 2048, 2);
  if (attempt.error || attempt.status === 500) {
    console.warn("[handler] First attempt failed, retrying with smaller VM specs");
    attempt = await createVM(API_KEY, 1024, 1);
  }

  if (attempt.error || attempt.status === 500) {
    console.error("[handler] Both VM creation attempts failed", attempt.error || "");
    return {
      statusCode: 500,
      headers: CORS_HEADERS,
      body: JSON.stringify({
        error: "Failed to create VM on Hyperbeam",
        details: attempt.error || "Empty or 500 response",
        rawResponse: attempt.raw,
        parseError: attempt.parseError || null
      })
    };
  }

  const data = attempt.data;
  if (!data?.id || !data?.url) {
    console.error("[handler] Missing id or url in response");
    return {
      statusCode: 500,
      headers: CORS_HEADERS,
      body: JSON.stringify({
        error: "Missing id or url in Hyperbeam response",
        rawResponse: attempt.raw
      })
    };
  }

  console.log("[handler] VM created successfully:", data.id, data.url);
  return {
    statusCode: 200,
    headers: CORS_HEADERS,
    body: JSON.stringify({ id: data.id, url: data.url })
  };
};
