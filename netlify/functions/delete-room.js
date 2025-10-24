// netlify/functions/delete-room.js
export async function handler(event) {
  const API_KEY = process.env.HYPERBEAM_API_KEY;
  if (!API_KEY) return { statusCode: 500, body: JSON.stringify({ error: "Missing Hyperbeam API key.", suggestion: "Contact admin." }) };

  try {
    const { id } = JSON.parse(event.body);
    if (!id) return { statusCode: 400, body: JSON.stringify({ error: "VM id missing." }) };

    const res = await fetch(`https://engine.hyperbeam.com/v0/vm/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${API_KEY}` },
    });

    if (!res.ok) {
      return { statusCode: res.status, body: JSON.stringify({ error: "Failed to delete VM." }) };
    }

    return { statusCode: 200, body: JSON.stringify({ success: true }) };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: "Server error while deleting VM.", details: err.message }) };
  }
}
