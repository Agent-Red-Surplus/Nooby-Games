// netlify/functions/list-vms.js
import fetch from "node-fetch";

export async function handler(event) {
  const API_KEY = process.env.HYPERBEAM_API_KEY;
  const ADMIN_SECRET = process.env.ADMIN_SECRET;

  // normalize headers to lowercase keys
  const headers = Object.fromEntries(
    Object.entries(event.headers || {}).map(([k, v]) => [k.toLowerCase(), v])
  );
  const provided = headers["x-admin-secret"];

  // If an admin header is provided, verify it; otherwise, allow non-admin call (or you can require it)
  if (provided && !ADMIN_SECRET) {
    return {
      statusCode: 500,
      body: JSON.stringify({
        error: "Server misconfiguration: ADMIN_SECRET not set.",
        suggestion: "Set ADMIN_SECRET in Netlify environment variables."
      })
    };
  }

  if (provided && provided !== ADMIN_SECRET) {
    return { statusCode: 403, body: JSON.stringify({ error: "Unauthorized" }) };
  }

  if (!API_KEY) {
    return { statusCode: 500, body: JSON.stringify({ error: "HYPERBEAM_API_KEY not set." }) };
  }

  try {
    const res = await fetch("https://engine.hyperbeam.com/v0/vms", {
      headers: { Authorization: `Bearer ${API_KEY}` },
    });

    if (!res.ok) {
      const text = await res.text();
      return { statusCode: res.status, body: text };
    }

    const data = await res.json();
    const vms = (data.vms || []).map(vm => ({
      id: vm.id,
      status: vm.status,
      createdAt: vm.createdAt,
      lastActiveAt: vm.lastActiveAt
    }));

    return { statusCode: 200, body: JSON.stringify({ vms }) };

  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
}
