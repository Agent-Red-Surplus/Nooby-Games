import fetch from "node-fetch";

const TRUNCATE = (s, n = 2000) =>
  typeof s === "string" && s.length > n ? s.slice(0, n) + `...[truncated ${s.length - n}]` : s;

export async function handler() {
  const API_KEY = process.env.HYPERBEAM_API_KEY;
  if (!API_KEY)
    return {
      statusCode: 500,
      headers: { "Content-Type": "application/json", "Cache-Control": "no-cache" },
      body: JSON.stringify({ message: "Missing HYPERBEAM_API_KEY in environment." })
    };

  let vms = [];
  try {
    const res = await fetch("https://engine.hyperbeam.com/v0/vms", {
      headers: { Authorization: `Bearer ${API_KEY}`, Accept: "application/json" }
    });

    const text = await res.text();
    if (!text) throw new Error("Empty response from Hyperbeam when listing VMs.");
    const data = JSON.parse(text);
    vms = Array.isArray(data.vms) ? data.vms : Object.values(data.vms || {});

    const now = Date.now();
    const expired = vms.filter(vm => {
      const created = new Date(vm.createdAt || 0).getTime();
      const last = new Date(vm.lastActiveAt || created).getTime();
      return now - last > 1800000 || now - created > 43200000;
    });

    const cleaned = [], failed = [];
    for (const vm of expired) {
      try {
        const del = await fetch(`https://engine.hyperbeam.com/v0/vm/${vm.id}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${API_KEY}` }
        });
        if (del.ok) cleaned.push(vm.id);
        else failed.push({ id: vm.id, reason: await del.text() });
      } catch (err) {
        failed.push({ id: vm.id, reason: err.message });
      }
    }

    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json", "Cache-Control": "no-cache" },
      body: JSON.stringify({ totalVMs: vms.length, cleaned, failed })
    };
  } catch (err) {
    return {
      statusCode: 500,
      headers: { "Content-Type": "application/json", "Cache-Control": "no-cache" },
      body: JSON.stringify({ error: err.message })
    };
  }
}
