// netlify/functions/delete-room.js
export async function handler(event) {
  const API_KEY = process.env.HYPERBEAM_API_KEY;
  if (!API_KEY) return { statusCode: 500, body: JSON.stringify({ error: "Missing Hyperbeam API key." }) };

  try {
    const { id } = JSON.parse(event.body);
    if (!id) return { statusCode: 400, body: JSON.stringify({ error: "VM id missing." }) };

    await fetch(`https://engine.hyperbeam.com/v0/vm/${id}`, {
      method: "DELETE",
      headers: { "Authorization": `Bearer ${API_KEY}` },
    });

    return { statusCode: 200, body: JSON.stringify({ success: true }) };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
}
