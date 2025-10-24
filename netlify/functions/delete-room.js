// netlify/functions/delete-room.js
import fetch from "node-fetch";

export async function handler(event) {
  const API_KEY = process.env.HYPERBEAM_API_KEY;
  if (!API_KEY) {
    return {
      statusCode: 500,
      body: JSON.stringify({
        error: "Missing Hyperbeam API key",
        suggestion: "Contact site admin"
      })
    };
  }

  try {
    const { id } = JSON.parse(event.body || "{}");
    if (!id) {
      return {
        statusCode: 400,
        body: JSON.stringify({
          error: "VM id missing",
          suggestion: "Cannot delete VM without an id"
        })
      };
    }

    const res = await fetch(`https://engine.hyperbeam.com/v0/vm/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${API_KEY}` },
    });

    const text = await res.text();

    if (!res.ok) {
      return {
        statusCode: res.status,
        body: JSON.stringify({
          error: "Failed to delete VM",
          raw: text,
          suggestion: "It may have already been deleted"
        })
      };
    }

    return { statusCode: 200, body: JSON.stringify({ success: true, raw: text }) };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: err.message, suggestion: "Try again later" }) };
  }
}
