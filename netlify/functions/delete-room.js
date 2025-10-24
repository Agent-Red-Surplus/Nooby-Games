import fetch from "node-fetch";

export async function handler(event) {
  const API_KEY = process.env.HYPERBEAM_API_KEY;
  if (!API_KEY)
    return { statusCode: 500, headers: { "Cache-Control": "no-cache" }, body: JSON.stringify({ error: "Missing API key." }) };

  try {
    const { id } = JSON.parse(event.body || "{}");
    if (!id)
      return { statusCode: 400, headers: { "Cache-Control": "no-cache" }, body: JSON.stringify({ error: "Missing VM ID." }) };

    const res = await fetch(`https://engine.hyperbeam.com/v0/vm/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${API_KEY}` },
    });

    const text = await res.text();
    return {
      statusCode: res.ok ? 200 : res.status,
      headers: { "Cache-Control": "no-cache" },
      body: JSON.stringify({ ok: res.ok, response: text }),
    };
  } catch (err) {
    return {
      statusCode: 500,
      headers: { "Cache-Control": "no-cache" },
      body: JSON.stringify({ error: err.message }),
    };
  }
}
