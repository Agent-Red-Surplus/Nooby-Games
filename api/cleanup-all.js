import fetch from "node-fetch";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS"
};

const TRUNCATE = (s, n = 2000) =>
  typeof s === "string" && s.length > n ? s.slice(0, n) + `...[truncated ${s.length - n}]` : s;

export default async function handler(req, res) {
  if (req.method === "OPTIONS") {
    res.status(204).set(CORS_HEADERS).end();
    return;
  }

  if (req.method !== "POST") {
    res.status(405).set(CORS_HEADERS).json({ error: "Method not allowed. Use POST." });
    return;
  }

  const API_KEY = process.env.HYPERBEAM_API_KEY;
  if (!API_KEY) {
    res.status(500).set(CORS_HEADERS).json({
      error: "Missing Hyperbeam API key. Set HYPERBEAM_API_KEY in Vercel environment variables."
    });
    return;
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
      res.status(500).set(CORS_HEADERS).json({ error: "Empty response from Hyperbeam." });
      return;
    }

    let data;
    try { data = JSON.parse(text); }
    catch {
      res.status(500).set(CORS_HEADERS).json({ error: "Invalid JSON from Hyperbeam", raw: TRUNCATE(text) });
      return;
    }

    if (!response.ok) {
      res.status(500).set(CORS_HEADERS).json({ error: data?.error?.message || "Hyperbeam error", raw: TRUNCATE(text) });
      return;
    }

    if (!data.id || !data.url) {
      res.status(500).set(CORS_HEADERS).json({ error: "Missing ID or URL from Hyperbeam response", raw: TRUNCATE(text) });
      return;
    }

    res.status(200).set(CORS_HEADERS).json({ id: data.id, url: data.url });

  } catch (err) {
    res.status(500).set(CORS_HEADERS).json({ error: "Network error creating room", details: err.message });
  }
}
