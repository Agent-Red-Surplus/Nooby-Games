export async function handler(event) {
    const API_KEY = process.env.HYPERBEAM_API_KEY;
    const ADMIN_SECRET = process.env.ADMIN_SECRET || "secure_cleanup_secret";
    const url = new URL(event.rawUrl);
    const key = url.searchParams.get("key");
  
    if (key && key !== ADMIN_SECRET) {
      return { statusCode: 403, body: JSON.stringify({ error: "Unauthorized" }) };
    }
  
    if (!API_KEY) {
      return { statusCode: 500, body: JSON.stringify({ error: "Missing Hyperbeam API key" }) };
    }
  
    try {
      const res = await fetch("https://engine.hyperbeam.com/v0/vm", {
        headers: { Authorization: `Bearer ${API_KEY}` },
      });
  
      const vms = await res.json();
      if (!Array.isArray(vms)) {
        return { statusCode: 400, body: JSON.stringify({ error: "Invalid VM list" }) };
      }
  
      const now = Date.now();
      let deleted = 0;
  
      for (const vm of vms) {
        const created = vm.metadata?.created_at || 0;
        const ageHours = (now - created) / 1000 / 3600;
  
        if (ageHours > 12 || vm.status === "inactive") {
          await fetch(`https://engine.hyperbeam.com/v0/vm/${vm.id}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${API_KEY}` },
          });
          deleted++;
        }
      }
  
      return { statusCode: 200, body: JSON.stringify({ deleted }) };
    } catch (err) {
      return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
    }
  }
  