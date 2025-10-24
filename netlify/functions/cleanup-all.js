// netlify/functions/cleanup-all.js
import fetch from "node-fetch";

// Helper to truncate long strings for logging
const TRUNCATE = (s, n = 2000) =>
  typeof s === "string" && s.length > n ? s.slice(0, n) + `...[truncated ${s.length - n} chars]` : s;

export async function handler(event) {
  const API_KEY = process.env.HYPERBEAM_API_KEY;
  if (!API_KEY) {
    return {
      statusCode: 500,
      body: JSON.stringify({
        error: "Server misconfiguration: HYPERBEAM_API_KEY not set.",
        suggestion: "Add HYPERBEAM_API_KEY in Netlify site settings and redeploy."
      })
    };
  }

  try {
    // --- Step 1: List all VMs ---
    const listRes = await fetch("https://engine.hyperbeam.com/v0/vms", {
      method: "GET",
      headers: { Authorization: `Bearer ${API_KEY}`, Accept: "application/json" },
    });

    const rawText = await listRes.text();
    let data;
    try { data = JSON.parse(rawText); } catch {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: "Failed to parse JSON from Hyperbeam", raw: TRUNCATE(rawText) })
      };
    }

    if (!listRes.ok) {
      return {
        statusCode: 502,
        body: JSON.stringify({ error: "Failed to fetch VMs from Hyperbeam", status: listRes.status, details: TRUNCATE(rawText) })
      };
    }

    const vms = Array.isArray(data.vms) ? data.vms : Object.values(data.vms || {});
    const now = Date.now();

    // --- Step 2: Determine which VMs to delete ---
    const deleteVMs = vms.filter(vm => {
      const created = vm.createdAt ? new Date(vm.createdAt).getTime() : 0;
      const lastActive = vm.lastActiveAt ? new Date(vm.lastActiveAt).getTime() : created;
      return now - created > 43200000 || now - lastActive > 1800000; // 12h or idle 30min
    });

    const cleaned = [];
    const failed = [];

    // --- Step 3: Delete each eligible VM ---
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
      } catch (err) {
        failed.push({ id, reason: err.message });
      }
    }

    return {
      statusCode: 200,
      body: JSON.stringify({
        totalVMs: vms.length,
        deleteAttempted: deleteVMs.length,
        cleaned,
        failed,
        message: cleaned.length ? `Deleted ${cleaned.length} VM(s).` : "No VMs deleted."
      })
    };

  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({
        error: "Unexpected server error in cleanup-all",
        details: err.message
      })
    };
  }
}
