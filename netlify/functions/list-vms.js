// netlify/functions/list-vms.js
import fetch from "node-fetch";

export async function handler(event) {
  const API_KEY = process.env.HYPERBEAM_API_KEY;
  const ADMIN_SECRET = process.env.ADMIN_SECRET;

  const headers = Object.fromEntries(Object.entries(event.headers || {}).map(([k,v])=>[k.toLowerCase(),v]));
  const provided = headers["x-admin-secret"] || ADMIN_SECRET;

  if (provided && provided !== ADMIN_SECRET) return { statusCode: 403, body: JSON.stringify({ error: "Unauthorized" }) };
  if (!API_KEY) return { statusCode: 500, body: JSON.stringify({ error: "HYPERBEAM_API_KEY not set." }) };

  try {
    const res = await fetch("https://engine.hyperbeam.com/v0/vms", { headers: { Authorization: `Bearer ${API_KEY}` } });
    if (!res.ok) return { statusCode: res.status, body: await res.text() };

    const data = await res.json();
    const vms = (data.vms || []).map(vm => ({ id: vm.id, status: vm.status, createdAt: vm.createdAt, lastActiveAt: vm.lastActiveAt }));
    return { statusCode: 200, body: JSON.stringify({ vms }) };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
}
