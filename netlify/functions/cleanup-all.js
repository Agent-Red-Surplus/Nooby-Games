// netlify/functions/cleanup-all.js
import fetch from "node-fetch";

export async function handler(event) {
  const API_KEY = process.env.HYPERBEAM_API_KEY;
  const ADMIN_SECRET = process.env.ADMIN_SECRET; // server-side only

  console.log("ADMIN_SECRET from environment:", ADMIN_SECRET);

  if (!API_KEY) {
    return {
      statusCode: 500,
      body: JSON.stringify({
        error: "Server misconfiguration: HYPERBEAM_API_KEY not set.",
        suggestion: "Add HYPERBEAM_API_KEY in Netlify site settings and redeploy."
      })
    };
  }

  try {
    const res = await fetch("https://engine.hyperbeam.com/v0/vms", {
      headers: { Authorization: `Bearer ${API_KEY}` },
    });

    if (!res.ok) {
      const text = await res.text();
      console.error("Failed to fetch VMs from Hyperbeam:", text);
      return {
        statusCode: res.status,
        body: JSON.stringify({
          error: "Failed to fetch VMs from Hyperbeam",
          details: text
        })
      };
    }

    const data = await res.json();
    const vms = data.vms || [];

    if (!vms.length) {
      return {
        statusCode: 200,
        body: JSON.stringify({ cleaned: [], message: "No VMs to delete." })
      };
    }

    const now = Date.now();
    const deleteVMs = vms.filter(vm => {
      const created = new Date(vm.createdAt).getTime();
      const lastUsed = new Date(vm.lastActiveAt || vm.createdAt).getTime();
      // delete if older than 12 hours or idle > 30 minutes
      return now - created > 43200000 || now - lastUsed > 1800000;
    });

    const cleaned = [];
    const failed = [];

    for (const vm of deleteVMs) {
      try {
        const dres = await fetch(`https://engine.hyperbeam.com/v0/vm/${vm.id}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${API_KEY}` },
        });

        if (!dres.ok) {
          const errText = await dres.text();
          console.error(`Failed to delete VM ${vm.id}:`, errText);
          failed.push({ id: vm.id, reason: errText });
        } else {
          cleaned.push(vm.id);
        }
      } catch (e) {
        console.error(`Exception deleting VM ${vm.id}:`, e.message);
        failed.push({ id: vm.id, reason: e.message });
      }
    }

    return {
      statusCode: 200,
      body: JSON.stringify({ cleaned, failed })
    };

  } catch (err) {
    console.error("Server error during cleanup:", err.message);
    return {
      statusCode: 500,
      body: JSON.stringify({
        error: "Server error during cleanup",
        details: err.message
      })
    };
  }
}
