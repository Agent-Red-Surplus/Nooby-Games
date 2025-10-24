// netlify/functions/delete-room.js
import fetch from "node-fetch";

export async function handler(event) {
  const API_KEY = process.env.HYPERBEAM_API_KEY;
  if (!API_KEY)
    return { statusCode: 500, body: JSON.stringify({ error: "Missing Hyperbeam API key.", suggestion: "Set HYPERBEAM_API_KEY." }) };

  try {
    const { id } = JSON.parse(event.body || "{}");
    if (!id)
      return { statusCode: 400, body: JSON.stringify({ error: "VM id missing.", suggestion: "Cannot delete VM without an id." }) };

    const res = await fetch(`https://engine.hyperbeam.com/v0/vm/${encodeURIComponent(id)}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${API_KEY}` },
    });

    const text = await res.text();

    if (!res.ok) {
      return { statusCode: res.status, body: JSON.stringify({ error: "Failed to delete VM.", details: text || "No details." }) };
    }

    return { statusCode: 200, body: JSON.stringify({ success: true }) };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: "Server error while deleting VM.", details: err.message }) };
  }
}
