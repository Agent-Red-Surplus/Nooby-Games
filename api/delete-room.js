import fetch from 'node-fetch';

export default async function handler(req, res) {
  const API_KEY = process.env.HYPERBEAM_API_KEY;
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Only POST allowed" });
  if (!API_KEY) return res.status(500).json({ error: "Missing Hyperbeam API key" });

  try {
    const { id } = req.body ?? {};
    if (!id) return res.status(400).json({ error: "VM id missing." });

    const response = await fetch(`https://engine.hyperbeam.com/v0/vm/${encodeURIComponent(id)}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${API_KEY}` }
    });
    const text = await response.text();
    if (!response.ok)
      return res.status(response.status).json({ error: "Failed to delete VM.", details: text || "No details." });

    res.status(200).json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Server error deleting VM", details: err.message });
  }
}
