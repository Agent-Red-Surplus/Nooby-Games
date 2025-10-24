import fetch from "node-fetch";

export async function handler() {
  try {
    const key = process.env.HYPERBEAM_API_KEY;
    if (!key) return { statusCode: 500, body: JSON.stringify({ error: "Missing API key." }) };

    const res = await fetch("https://engine.hyperbeam.com/v0/vm", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        Accept: "application/json"
      },
      body: JSON.stringify({ memory: 1024, cpu: 1 })
    });

    const text = await res.text();
    return {
      statusCode: res.status,
      headers: { "Cache-Control": "no-cache" },
      body: JSON.stringify({
        ok: res.ok,
        status: res.status,
        headers: Object.fromEntries(res.headers.entries()),
        body: text
      }, null, 2)
    };
  } catch (err) {
    return { statusCode: 500, headers: { "Cache-Control": "no-cache" }, body: JSON.stringify({ error: err.message }) };
  }
}
