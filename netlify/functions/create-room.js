// netlify/functions/create-room.js
import fetch from "node-fetch";

export async function handler() {
  const API_KEY = process.env.HYPERBEAM_API_KEY;

  if (!API_KEY) {
    return {
      statusCode: 500,
      body: JSON.stringify({
        error: "Missing Hyperbeam API key.",
        suggestion: "Contact the site admin.",
      }),
    };
  }

  try {
    const response = await fetch("https://engine.hyperbeam.com/v0/vm", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        memory: 2048,
        cpu: 2,
        timeout: {
          absolute: 43200,
          inactive: 1800,
          offline: 43200,
          warning: 60,
        },
      }),
    });

    const text = await response.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: "Invalid JSON from Hyperbeam", raw: text }),
      };
    }

    if (!response.ok) {
      const msg =
        response.status === 403
          ? "Invalid or unauthorized Hyperbeam API key."
          : response.status === 429
          ? "Too many requests — please wait a bit before trying again."
          : JSON.stringify(data);
      return { statusCode: response.status, body: JSON.stringify({ error: msg }) };
    }

    return { statusCode: 200, body: JSON.stringify({ url: data.url, id: data.id }) };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
}
