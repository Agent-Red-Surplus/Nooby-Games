import fetch from "node-fetch";

export async function handler(event) {
  const ADMIN_SECRET = process.env.ADMIN_SECRET;
  const API_KEY = process.env.HYPERBEAM_API_KEY;

  if (!API_KEY || !ADMIN_SECRET) {
    return { statusCode: 500, body: JSON.stringify({ error: "Missing env vars" }) };
  }

  // Optional manual trigger with ?secret=your_admin_secret
  const querySecret = event.queryStringParameters?.secret;
  if (querySecret && querySecret !== ADMIN_SECRET) {
    return { statusCode: 403, body: JSON.stringify({ error: "Unauthorized" }) };
  }

  try {
    const res = await fetch("https://engine.hyperbeam.com/v0/vm", {
      headers: { "Authorization": `Bearer ${API_KEY}` },
    });
    const data = await res.json();

    const now = Date.now();
    const expired = (data.vms || []).filter(vm => {
      const created = new Date(vm.created_at).getTime();
      return now - created > 12 * 60 * 60 * 1000; // 12h old
    });

    for (const vm of expired) {
      await fetch(`https://engine.hyperbeam.com/v0/vm/${vm.id}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${API_KEY}` },
      });
    }

    return {
      statusCode: 200,
      body: JSON.stringify({
        deleted: expired.length,
        timestamp: new Date().toISOString(),
      }),
    };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
}
