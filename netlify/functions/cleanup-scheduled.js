// netlify/functions/cleanup-scheduled.js
import fetch from "node-fetch";

export async function handler() {
  const API_KEY = process.env.HYPERBEAM_API_KEY;
  if (!API_KEY) return { statusCode: 500, body: JSON.stringify({ error: "Missing Hyperbeam API key." }) };

  try {
    const res = await fetch("https://engine.hyperbeam.com/v0/vms", { headers: { Authorization: `Bearer ${API_KEY}` } });
    const data = await res.json();
    const now = Date.now();

    const deleteVMs = (data.vms || []).filter(vm => {
      const created = new Date(vm.createdAt).getTime();
      const lastUsed = new Date(vm.lastActiveAt || vm.createdAt).getTime();
      return now - created > 43200000 || now - lastUsed > 1800000;
    });

    for (const vm of deleteVMs) {
      try { await fetch(`https://engine.hyperbeam.com/v0/vm/${encodeURIComponent(vm.id)}`, { method: "DELETE", headers: { Authorization: `Bearer ${API_KEY}` } }); }
      catch {}
    }

    return { statusCode: 200, body: JSON.stringify({ cleaned: deleteVMs.map(vm => vm.id) }) };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
}
