import fetch from 'node-fetch';

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

const TRUNCATE = (s, n = 2000) =>
  typeof s === "string" && s.length > n ? s.slice(0, n) + `...[truncated ${s.length - n}]` : s;

async function createVM(API_KEY, memory, cpu) {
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
    let data = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch (e) {
      return { response, data: null, raw: text, parseError: e.message };
    }

    return { response, data, raw: text };
  } catch (err) {
    return { error: err.message };
  }
}

export async function handler(event) {
  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers: CORS_HEADERS };
  }

  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      headers: CORS_HEADERS,
      body: JSON.stringify({ error: "Only POST method allowed" }),
    };
  }

  try {
    const API_KEY = process.env.HYPERBEAM_API_KEY;
    if (!API_KEY) {
      return {
        statusCode: 500,
        headers: CORS_HEADERS,
        body: JSON.stringify({ error: "Missing Hyperbeam API key" }),
      };
    }

    let attempt = await createVM(API_KEY, 2048, 2);

    if (attempt.error || attempt.response.status === 500 || !attempt.raw) {
      console.warn("First attempt failed, retrying with smaller VM specs...");
      attempt = await createVM(API_KEY, 1024, 1);
    }

    if (attempt.error || attempt.response.status === 500 || !attempt.raw) {
      return {
        statusCode: 500,
        headers: CORS_HEADERS,
        body: JSON.stringify({
          error: "Failed to create VM on Hyperbeam",
          details: attempt.error || "Empty or 500 response",
          rawResponse: TRUNCATE(attempt.raw),
          parseError: attempt.parseError || null,
        }),
      };
    }

    const data = attempt.data;
    if (!data?.id || !data?.url) {
      return {
        statusCode: 500,
        headers: CORS_HEADERS,
        body: JSON.stringify({
          error: "Missing ID or URL in Hyperbeam response",
          rawResponse: TRUNCATE(attempt.raw),
        }),
      };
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
      body: JSON.stringify({ error: "Unexpected server error", details: err.message }),
    };
  }
}
