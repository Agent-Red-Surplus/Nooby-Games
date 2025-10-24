// netlify/functions/cleanup-all.js
import fetch from "node-fetch";

export async function handler(event) {
  const API_KEY = process.env.HYPERBEAM_API_KEY;
  const ADMIN_SECRET = process.env.ADMIN_SECRET;

  if (!ADMIN_SECRET) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "ADMIN_SECRET not set", suggestion: "Set ADMIN_SECRET in Netlify env" })
    };
  }

  const headers = Object.fromEntries(Object.entries(event.headers || {}).map(([k, v]) => [k.toLowerCase(), v]));
  const provided = headers["x-admin-secret"];

  if (!provided || provided !== ADMIN_SECRET) {
    return {
      statusCode: 403,
      body: JSON.stringify({ error: "Unauthorized", suggestion: "Incorrect admin password" })
    };
  }

  if (!API_KEY) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "HYPERBEAM_API_KEY not set", suggestion: "Set HYPERBEAM_API_KEY" })
    };
  }

  try {
    const res = await fetch("https://engine.hyperbeam.com/v0/vms", {
      headers: { Authorization: `Bearer ${API_KEY}` }
    });

    const text = await res.text();
    let data;
    try { data = JSON.parse(text); } catch { data = null; }

    if (!res.ok || !data?.vms) {
      return {
        statusCode: res.status,
        body: JSON.stringify({ error: "Failed to fetch VMs", raw: text })
      };
    }

    const vms = data.vms || [];
    if (!vms.length) return { statusCode: 200, body: JSON.stringify({ cleaned: [], message: "No VMs to delete" }) };

    const now = Date.now();
    const toDelete = vms.filter(vm => now - new Date(vm.createdAt).getTime() > 43200000 || now - new Date(vm.lastActiveAt || vm.createdAt).getTime() > 1800000);
    const failed = [];

    for (const vm of toDelete) {
      try {
        const dres = await fetch(`https://engine.hyperbeam.com/v0/vm/${vm.id}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${API_KEY}` }
        });
        if (!dres.ok) failed.push(vm.id);
      } catch { failed.push(vm.id); }
    }

    return {
      statusCode: 200,
      body: JSON.stringify({ cleaned: toDelete.map(vm => vm.id).filter(id => !failed.includes(id)), failed })
    };

  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: "Server error during cleanup", details: err.message }) };
  }
}
