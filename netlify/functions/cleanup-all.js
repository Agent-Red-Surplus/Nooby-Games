// netlify/functions/cleanup-all.js
export async function handler(event) {
    const API_KEY = process.env.HYPERBEAM_API_KEY;
    const ADMIN_SECRET = process.env.ADMIN_SECRET || "renzocole12132009!";
  
    // Check password header
    const provided = event?.headers["x-admin-secret"];
    if (provided !== ADMIN_SECRET) {
      return { statusCode: 403, body: JSON.stringify({ error: "Unauthorized" }) };
    }
  
    if (!API_KEY) {
      return { statusCode: 500, body: JSON.stringify({ error: "Missing Hyperbeam API key." }) };
    }
  
    try {
      // Get all VMs from Hyperbeam
      const res = await fetch("https://engine.hyperbeam.com/v0/vms", {
        headers: { "Authorization": `Bearer ${API_KEY}` },
      });
  
      if (!res.ok) {
        const text = await res.text();
        return { statusCode: res.status, body: JSON.stringify({ error: text }) };
      }
  
      const data = await res.json();
      const now = Date.now();
  
      // Filter VMs that need deletion
      const toDelete = data.vms.filter(vm => {
        const created = new Date(vm.createdAt).getTime();
        const lastUsed = new Date(vm.lastActiveAt || vm.createdAt).getTime();
        return now - created > 43200000 || now - lastUsed > 1800000; // 12h created or 30min idle
      });
  
      const cleaned = [];
      const failed = [];
  
      for (const vm of toDelete) {
        try {
          const del = await fetch(`https://engine.hyperbeam.com/v0/vm/${vm.id}`, {
            method: "DELETE",
            headers: { "Authorization": `Bearer ${API_KEY}` },
          });
          if (del.ok) cleaned.push(vm.id);
          else failed.push(vm.id);
        } catch (err) {
          failed.push(vm.id);
        }
      }
  
      return {
        statusCode: 200,
        body: JSON.stringify({ cleaned, failed }),
      };
    } catch (err) {
      return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
    }
  }
  