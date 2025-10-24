import fetch from "node-fetch";

export async function handler() {
  try {
    const apiKey = process.env.HYPERBEAM_API_KEY;
    if (!apiKey) {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: "Missing HYPERBEAM_API_KEY in environment" }),
      };
    }

    const res = await fetch("https://engine.hyperbeam.com/v0/vm", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        memory: 1024,
        cpu: 1,
        timeout: {
          absolute: 43200,
          inactive: 1800,
          offline: 43200,
          warning: 60,
        },
      }),
    });

    const text = await res.text();

    return {
      statusCode: res.status,
      body: JSON.stringify({
        status: res.status,
        ok: res.ok,
        headers: Object.fromEntries(res.headers.entries()),
        response: text,
      }, null, 2),
    };
  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: err.message }),
    };
  }
}
