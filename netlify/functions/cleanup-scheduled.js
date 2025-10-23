// netlify/functions/cleanup-scheduled.js
export async function handler(event) {
    const API_KEY = process.env.HYPERBEAM_API_KEY;
    const ADMIN_SECRET = process.env.ADMIN_SECRET || "renzocole12132009!";
  
    const provided = event?.headers?.["x-admin-secret"] || event?.headers?.["X-Admin-Secret"];
    if (provided && provided !== ADMIN_SECRET) {
      return { statusCode: 403, body: JSON.stringify({ error: "Unauthorized" }) };
    }
  
    try {
      const res = await fetch("https://engine.hyperbeam.com/v0/vms", {
        headers: { "Authorization": `Bearer ${API_KEY}` },
      });
      const data = await res.json();
  
      const now = Date.now();
      const deleteVMs = data.vms.filter(vm => {
        const created = new Date(vm.createdAt).getTime();
        const lastUsed = new Date(vm.lastActiveAt || vm.createdAt).getTime();
        return now - created > 43200000 || now - lastUsed > 1800000; // 12h or 30min
      });
  
      for (const vm of deleteVMs) {
        await fetch(`https://engine.hyperbeam.com/v0/vm/${vm.id}`, {
          method: "DELETE",
          headers: { "Authorization": `Bearer ${API_KEY}` },
        });
      }
  
      return { statusCode: 200, body: JSON.stringify({ cleaned: deleteVMs.map(vm => vm.id) }) };
  
    } catch (err) {
      return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
    }
  }
  