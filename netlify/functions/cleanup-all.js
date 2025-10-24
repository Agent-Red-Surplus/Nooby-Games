// netlify/functions/cleanup-all.js
import fetch from "node-fetch";

export async function handler() {
  const API_KEY = process.env.HYPERBEAM_API_KEY;
  const ADMIN_SECRET = process.env.ADMIN_SECRET; // fixed password from env

  if (!ADMIN_SECRET) {
    return {
      statusCode: 500,
      body: JSON.stringify({
        error: "Server misconfiguration: ADMIN_SECRET not set in environment.",
        suggestion: "Add ADMIN_SECRET in Netlify site settings and redeploy."
      })
    };
  }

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
    // fetch all VMs
    const res = await fetch("https://engine.hyperbeam.com/v0/vms", {
      headers: { Authorization: `Bearer ${API_KEY}` },
    });

    if (!res.ok) {
      const text = await res.text();
      return {
        statusCode: res.status,
        body: JSON.stringify({
          error: "Failed to fetch VMs from Hyperbeam.",
          details: text || "No details provided"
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
      return now - created > 43200000 || now - lastUsed > 1800000; // 12h or idle >30min
    });

    const failed = [];
    for (const vm of deleteVMs) {
      try {
        const dres = await fetch(`https://engine.hyperbeam.com/v0/vm/${vm.id}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${API_KEY}` },
        });
        if (!dres.ok) failed.push(vm.id);
      } catch (e) {
        failed.push(vm.id);
      }
    }

    return {
      statusCode: 200,
      body: JSON.stringify({
        cleaned: deleteVMs.map(vm => vm.id).filter(id => !failed.includes(id)),
        failed,
        message: failed.length ? "Some VMs failed to delete." : "Cleanup successful."
      })
    };

  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({
        error: "Server error during cleanup.",
        details: err.message
      })
    };
  }
}
