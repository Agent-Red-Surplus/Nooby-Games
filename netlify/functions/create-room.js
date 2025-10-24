import fetch from "node-fetch";

export async function handler(event) {
  const ADMIN_SECRET = process.env.ADMIN_SECRET;
  const provided = event.headers["x-admin-secret"];

  if (!provided || provided !== ADMIN_SECRET) {
    return {
      statusCode: 403,
      body: JSON.stringify({
        error: "Unauthorized — incorrect password.",
        suggestion: "If you are the admin, verify your ADMIN_SECRET in Netlify environment variables.",
      }),
    };
  }

  const API_KEY = process.env.HYPERBEAM_API_KEY;
  if (!API_KEY) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "Missing Hyperbeam API key" }),
    };
  }

  try {
    const list = await fetch("https://engine.hyperbeam.com/v0/vm", {
      headers: { Authorization: `Bearer ${API_KEY}` },
    });

    if (!list.ok) {
      const text = await list.text();
      return { statusCode: list.status, body: text };
    }

    const { vms } = await list.json();
    const deletions = await Promise.all(
      vms.map(vm =>
        fetch(`https://engine.hyperbeam.com/v0/vm/${vm.id}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${API_KEY}` },
        })
      )
    );

    return {
      statusCode: 200,
      body: JSON.stringify({ message: `Cleaned up ${deletions.length} proxies.` }),
    };
  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: err.message }),
    };
  }
}
