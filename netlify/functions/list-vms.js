const fetch = require('node-fetch');

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS"
};

exports.handler = async (event) => {
  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers: CORS_HEADERS };
  }

  const API_KEY = process.env.HYPERBEAM_API_KEY;
  const ADMIN_SECRET = process.env.ADMIN_SECRET;

  const headers = Object.fromEntries(
    Object.entries(event.headers || {}).map(([k, v]) => [k.toLowerCase(), v])
  );
  const provided = headers["x-admin-secret"];
  if (provided && provided !== ADMIN_SECRET) {
    return { statusCode: 403, headers: CORS_HEADERS, body: JSON.stringify({ error: "Unauthorized" }) };
  }
  if (!API_KEY) {
    return { statusCode: 500, headers: CORS_HEADERS, body: JSON.stringify({ error: "HYPERBEAM_API_KEY not set" }) };
  }

  try {
    const res = await fetch("https://engine.hyperbeam.com/v0/vms", { headers: { Authorization: `Bearer ${API_KEY}` } });
    const text = await res.text();
    let data;
    try { data = JSON.parse(text); } catch { data = null; }

    if (!res.ok || !data?.vms) {
      return { statusCode: res.status, headers: CORS_HEADERS, body: JSON.stringify({ error: "Failed to fetch VMs", raw: text }) };
    }

    const vms = data.vms.map(vm => ({
      id: vm.id,
      status: vm.status,
      createdAt: vm.createdAt,
      lastActiveAt: vm.lastActiveAt
    }));
    return { statusCode: 200, headers: CORS_HEADERS, body: JSON.stringify({ vms }) };
  } catch (err) {
    return { statusCode: 500, headers: CORS_HEADERS, body: JSON.stringify({ error: err.message }) };
  }
};
