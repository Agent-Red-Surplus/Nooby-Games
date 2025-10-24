import fetch from 'node-fetch';

export default async function handler(req, res) {
  console.log("Function entered. HTTP Method:", req.method);
  console.log("Request body:", req.body);
  const API_KEY = process.env.HYPERBEAM_API_KEY;
  console.log("API_KEY present?", !!API_KEY);

  if (req.method === "OPTIONS") {
    res.status(204).end();
    return;
  }
  if (req.method !== "POST") {
    res.status(405).json({ error: "Only POST allowed" });
    return;
  }
  if (!API_KEY) {
    res.status(500).json({ error: "Missing Hyperbeam API key" });
    return;
  }

  async function createVM(memory, cpu) {
    try {
      console.log("Creating VM with memory:", memory, "cpu:", cpu);
      const response = await fetch("https://engine.hyperbeam.com/v0/vm", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${API_KEY}`,
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        body: JSON.stringify({
          memory,
          cpu,
          timeout: { absolute: 43200, inactive: 1800, offline: 43200, warning: 60 }
        })
      });
      const text = await response.text();
      console.log("Hyperbeam response status:", response.status);
      console.log("Raw Hyperbeam response:", text);

      let data = null;
      try { data = text ? JSON.parse(text) : null; }
      catch (e) { return { response, data: null, raw: text, parseError: e.message }; }
      return { response, data, raw: text };
    } catch (err) {
      console.error("Error in createVM:", err.message);
      return { error: err.message };
    }
  }

  let attempt = await createVM(2048, 2);
  if (attempt.error || attempt.response.status === 500 || !attempt.raw) {
    console.warn("First attempt failed, retrying with smaller VM specs...");
    attempt = await createVM(1024, 1);
  }
  if (attempt.error || attempt.response.status === 500 || !attempt.raw) {
    res.status(500).json({
      error: "Failed to create VM on Hyperbeam",
      details: attempt.error || "Empty or 500 response",
      rawResponse: attempt.raw,
      parseError: attempt.parseError || null
    });
    return;
  }
  const data = attempt.data;
  if (!data?.id || !data?.url) {
    res.status(500).json({
      error: "Missing ID or URL in Hyperbeam response",
      rawResponse: attempt.raw
    });
    return;
  }
  res.status(200).json({ id: data.id, url: data.url });
}
