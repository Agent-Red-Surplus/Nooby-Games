// netlify/functions/cleanup-all.js
import fetch from "node-fetch";

// Helper to truncate long strings for logging
const TRUNCATE = (s, n = 2000) =>
  typeof s === "string" && s.length > n ? s.slice(0, n) + `...[truncated ${s.length - n}]` : s;

export async function handler() {
  const API_KEY = process.env.HYPERBEAM_API_KEY;
  if (!API_KEY) {
    return {
      statusCode: 200,
      body: JSON.stringify({
        cleaned: [],
        failed: [],
        totalVMs: 0,
        message: "Hyperbeam API key missing. Set HYPERBEAM_API_KEY in Netlify environment."
      })
    };
  }

  let vms = [];
  try {
    const listRes = await fetch("https://engine.hyperbeam.com/v0/vms", {
      method: "GET",
      headers: { Authorization: `Bearer ${API_KEY}`, Accept: "application/json" },
    });

    const rawText = await listRes.text();

    try {
      const data = JSON.parse(rawText);
      vms = Array.isArray(data.vms) ? data.vms : data.vms ? Object.values(data.vms) : [];
    } catch {
      // If JSON parsing fails, treat as no VMs
      return {
        statusCode: 200,
        body: JSON.stringify({
          cleaned: [],
          failed: [],
          totalVMs: 0,
          message: "Failed to parse Hyperbeam response. Raw response: " + TRUNCATE(rawText)
        })
      };
    }

    if (!listRes.ok) {
      return {
        statusCode: 200,
        body: JSON.stringify({
          cleaned: [],
          failed: [],
          totalVMs: vms.length,
          message: `Failed to fetch VMs. HTTP status: ${listRes.status}`
        })
      };
    }

  } catch (err) {
    return {
      statusCode: 200,
      body: JSON.stringify({
        cleaned: [],
        failed: [],
        totalVMs: 0,
        message: "Network error when fetching VMs: " + err.message
      })
    };
  }

  const now = Date.now();
  const deleteVMs = vms.filter(vm => {
    const created = vm.createdAt ? new Date(vm.createdAt).getTime() : 0;
    const lastActive = vm.lastActiveAt ? new Date(vm.lastActiveAt).getTime() : created;
    return now - created > 43200000 || now - lastActive > 1800000;
  });

  const cleaned = [];
  const failed = [];

  for (const vm of deleteVMs) {
    const id = vm.id;
    if (!id) {
      failed.push({ id: null, reason: "Missing id field" });
      continue;
    }

    try {
      const delRes = await fetch(`https://engine.hyperbeam.com/v0/vm/${encodeURIComponent(id)}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${API_KEY}`, Accept: "application/json" }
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
}
