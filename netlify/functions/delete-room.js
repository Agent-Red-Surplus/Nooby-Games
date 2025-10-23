export async function handler(event) {
  const API_KEY = process.env.HYPERBEAM_API_KEY;
  if (!API_KEY)
    return { statusCode: 500, body: JSON.stringify({ error: "Missing API key" }) };

  try {
    const { id } = JSON.parse(event.body || "{}");
    if (!id)
      return { statusCode: 400, body: JSON.stringify({ error: "Missing VM ID" }) };

    const res = await fetch(`https://engine.hyperbeam.com/v0/vm/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${API_KEY}` },
    });

    if (!res.ok)
      return {
        statusCode: res.status,
        body: JSON.stringify({ error: "Failed to delete VM" }),
      };

    return { statusCode: 200, body: JSON.stringify({ message: "VM deleted" }) };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
}
