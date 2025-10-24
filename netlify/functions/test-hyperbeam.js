import fetch from "node-fetch";

export async function handler() {
  try {
    const apiKey = process.env.HYPERBEAM_API_KEY;
    if (!apiKey) {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: "Missing HYPERBEAM_API_KEY in environment" })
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
        memory: 512,
        cpu: 1,
        timeout: { absolute: 3600, inactive: 600 },
      }),
    });

    const text = await res.text();
    return {
      statusCode: res.status,
      body: text || "(empty)",
    };
  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: err.message }),
    };
  }
}
