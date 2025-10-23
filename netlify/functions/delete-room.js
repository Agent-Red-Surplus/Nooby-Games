import fetch from "node-fetch";

export async function handler(event) {
  const API_KEY = process.env.HYPERBEAM_API_KEY;
  if (!API_KEY) {
    return { statusCode: 500, body: JSON.stringify({ error: "Missing API key" }) };
  }

  const { id } = JSON.parse(event.body || "{}");
  if (!id) return { statusCode: 400, body: JSON.stringify({ error: "Missing VM ID" }) };

  try {
    const res = await fetch(`https://engine.hyperbeam.com/v0/vm/${id}`, {
      method: "DELETE",
      headers: { "Authorization": `Bearer ${API_KEY}` },
    });

    if (!res.ok) {
      const txt = await res.text();
      return { statusCode: res.status, body: JSON.stringify({ error: txt }) };
    }

    return { statusCode: 200, body: JSON.stringify({ success: true }) };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
}
