// netlify/functions/cleanup-scheduled.js
import fetch from "node-fetch";

export async function handler(event, context) {
  const API_KEY = process.env.HYPERBEAM_API_KEY;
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
    const vms = data.vms || [];

    const now = Date.now();
    const deleteVMs = vms.filter(vm => {
      const created = new Date(vm.createdAt).getTime();
      const lastUsed = new Date(vm.lastActiveAt || vm.createdAt).getTime();
      return now - created > 43200000 || now - lastUsed > 1800000;
    });

    for (const vm of deleteVMs) {
      try {
        await fetch(`https://engine.hyperbeam.com/v0/vm/${vm.id}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${API_KEY}` }
        });
      } catch (e) {
        // swallow; scheduled job should be resilient
        console.warn(`Failed to delete vm ${vm.id}:`, e && e.message);
      }
    }

    return { statusCode: 200, body: JSON.stringify({ cleaned: deleteVMs.map(vm => vm.id) }) };

  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
}
