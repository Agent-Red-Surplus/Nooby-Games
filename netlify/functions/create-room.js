// netlify/functions/create-room.js
import fetch from "node-fetch";

export async function handler() {
  const API_KEY = process.env.HYPERBEAM_API_KEY;

  if (!API_KEY) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "Missing Hyperbeam API key in environment." }),
    };
  }

  try {
    // Create VM
    const res = await fetch("https://engine.hyperbeam.com/v0/vm", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        memory: 2048,
        cpu: 2,
        timeout: {
          absolute: 3600,
          inactive: 600,
          offline: 3600,
          warning: 60,
        },
      }),
    });

    const text = await res.text();

    let data;
    try {
      data = JSON.parse(text);
    } catch {
      return {
        statusCode: 500,
        body: JSON.stringify({
          error: "Hyperbeam returned invalid JSON",
          raw: text,
        }),
      };
    }

    if (!res.ok) {
      return {
        statusCode: res.status,
        body: JSON.stringify({ error: data }),
      };
    }

    // Return URL and VM ID for deletion
    return {
      statusCode: 200,
      body: JSON.stringify({ url: data.url, id: data.id }),
    };
  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: err.message }),
    };
  }
}
