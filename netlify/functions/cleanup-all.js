import fetch from "node-fetch";

const TRUNCATE = (s, n = 2000) =>
  typeof s === "string" && s.length > n ? s.slice(0, n) + `...[truncated ${s.length - n}]` : s;

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

export async function handler(event) {
  if (event.httpMethod === "OPTIONS") return { statusCode: 204, headers: CORS_HEADERS };

  const API_KEY = process.env.HYPERBEAM_API_KEY;
  if (!API_KEY) return { statusCode: 500, headers: CORS_HEADERS, body: JSON.stringify({ cleaned: [], failed: [], totalVMs: 0, message: "Missing Hyperbeam API key." }) };

  let vms = [];
  try {
    const listRes = await fetch("https://engine.hyperbeam.com/v0/vms", {
      headers: { Authorization: `Bearer ${API_KEY}`, Accept: "application/json" }
    });
    const rawText = await listRes.text();

    if (!rawText) return { statusCode: 200, headers: CORS_HEADERS, body: JSON.stringify({ cleaned: [], failed: [], totalVMs: 0, message: "Empty response from Hyperbeam." }) };

    try { 
      const data = JSON.parse(rawText); 
      vms = Array.isArray(data.vms) ? data.vms : data.vms ? Object.values(data.vms) : [];
    } catch {
      return { statusCode: 200, headers: CORS_HEADERS, body: JSON.stringify({ cleaned: [], failed: [], totalVMs: 0, message: "Invalid JSON from Hyperbeam", rawResponse: TRUNCATE(rawText) }) };
    }

  } catch (err) {
    return { statusCode: 500, headers: CORS_HEADERS, body: JSON.stringify({ cleaned: [], failed: [], totalVMs: 0, message: "Network error fetching VMs: " + err.message }) };
  }

  const now = Date.now();
  const deleteVMs = vms.filter(vm => now - new Date(vm.createdAt).getTime() > 43200000 || now - new Date(vm.lastActiveAt).getTime() > 1800000);
  const cleaned = [];
  const failed = [];

  for (const vm of deleteVMs) {
    const id = vm.id;
    if (!id) { failed.push({ id: null, reason: "Missing id" }); continue; }

    try {
      const delRes = await fetch(`https://engine.hyperbeam.com/v0/vm/${encodeURIComponent(id)}`, { method: "DELETE", headers: { Authorization: `Bearer ${API_KEY}` } });
      const dtext = await delRes.text();
      if (!delRes.ok) failed.push({ id, reason: TRUNCATE(dtext) || `HTTP ${delRes.status}` });
      else cleaned.push(id);
    } catch (err) { failed.push({ id, reason: err.message }); }
  }

  return { statusCode: 200, headers: CORS_HEADERS, body: JSON.stringify({ totalVMs: vms.length, deleteAttempted: deleteVMs.length, cleaned, failed, message: cleaned.length ? `Deleted ${cleaned.length} VM(s)` : "No VMs deleted." }) };
}
