// netlify/functions/cleanup-all.js
import fetch from "node-fetch";

const TRUNCATE = (s, n = 2000) => (typeof s === "string" && s.length > n ? s.slice(0, n) + `...[truncated ${s.length - n}]` : s);

export async function handler(event) {
  const API_KEY = process.env.HYPERBEAM_API_KEY;
  if (!API_KEY)
    return { statusCode: 500, body: JSON.stringify({ error: "Missing Hyperbeam API key." }) };

  try {
    // List VMs
    const listRes = await fetch("https://engine.hyperbeam.com/v0/vms", {
      method: "GET",
      headers: { Authorization: `Bearer ${API_KEY}`, Accept: "application/json" },
    });

    const rawText = await listRes.text();
    let data;
    try { data = JSON.parse(rawText); } catch { data = null; }

    if (!listRes.ok || !data?.vms) {
      return { statusCode: 502, body: JSON.stringify({ error: "Failed to fetch VMs", details: TRUNCATE(rawText) }) };
    }

    const now = Date.now();
    const deleteVMs = data.vms.filter(vm => {
      const created = new Date(vm.createdAt).getTime();
      const lastActive = new Date(vm.lastActiveAt || vm.createdAt).getTime();
      return now - created > 43200000 || now - lastActive > 1800000;
    });

    const cleaned = [];
    const failed = [];

    for (const vm of deleteVMs) {
      const id = vm.id;
      if (!id) { failed.push({ id: null, reason: "Missing id field" }); continue; }

      try {
        const delRes = await fetch(`https://engine.hyperbeam.com/v0/vm/${encodeURIComponent(id)}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${API_KEY}`, Accept: "application/json" },
        });
        const dtext = await delRes.text();
        if (!delRes.ok) failed.push({ id, reason: TRUNCATE(dtext) });
        else cleaned.push(id);
      } catch (e) {
        failed.push({ id, reason: e.message });
      }
    }

    return { statusCode: 200, body: JSON.stringify({ totalVMs: data.vms.length, deleteAttempted: deleteVMs.length, cleaned, failed }) };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: "Server error", details: err.message }) };
  }
}
