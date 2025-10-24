import fetch from 'node-fetch';

export default async function handler(req, res) {
  const API_KEY = process.env.HYPERBEAM_API_KEY;
  const ADMIN_SECRET = process.env.ADMIN_SECRET;
  const provided = req.headers["x-admin-secret"];
  if (req.method === "OPTIONS") return res.status(204).end();
  if (!API_KEY) return res.status(500).json({ error: "HYPERBEAM_API_KEY not set" });
  if (provided && provided !== ADMIN_SECRET) return res.status(403).json({ error: "Unauthorized" });

  try {
    const response = await fetch("https://engine.hyperbeam.com/v0/vms", {
      headers: { Authorization: `Bearer ${API_KEY}` }
    });
    const text = await response.text();
    let data; try { data = JSON.parse(text); } catch {}
    if (!response.ok || !data?.vms)
      return res.status(response.status).json({ error: "Failed to fetch VMs", raw: text });

    const vms = data.vms.map(vm => ({
      id: vm.id,
      status: vm.status,
      createdAt: vm.createdAt,
      lastActiveAt: vm.lastActiveAt
    }));
    res.status(200).json({ vms });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
