// netlify/functions/cleanup-scheduled.js
import fetch from "node-fetch";

export async function handler() {
  const API_KEY = process.env.HYPERBEAM_API_KEY;
  const ADMIN_SECRET = process.env.ADMIN_SECRET || "renzocole12132009!";

  if (!API_KEY) {
    return { statusCode: 500, body: JSON.stringify({ error: "Missing Hyperbeam API key." }) };
  }

  try {
    // Get all VMs
    const res = await fetch("https://engine.hyperbeam.com/v0/vms", {
      headers: { "Authorization": `Bearer ${API_KEY}` },
    });

    if (!res.ok) {
      const text = await res.text();
      return { statusCode: res.status, body: JSON.stringify({ error: text }) };
    }

    const data = await res.json();
    const now = Date.now();

    // Filter VMs that are idle >30min or older than 12h
    const deleteVMs = data.vms.filter(vm => {
      const created = new Date(vm.createdAt).getTime();
      const lastUsed = new Date(vm.lastActiveAt || vm.createdAt).getTime();
      return now - created > 43200000 || now - lastUsed > 1800000; // 12h or 30min
    });

    // Delete filtered VMs
    for (const vm of deleteVMs) {
      await fetch(`https://engine.hyperbeam.com/v0/vm/${vm.id}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${API_KEY}` },
      });
      console.log(`Deleted VM: ${vm.id}`);
    }

    return {
      statusCode: 200,
      body: JSON.stringify({ cleaned: deleteVMs.map(vm => vm.id) }),
    };

  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
}
