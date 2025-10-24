// netlify/functions/cleanup-all.js
import fetch from "node-fetch";

export async function handler() {
  const API_KEY = process.env.HYPERBEAM_API_KEY;
  const ADMIN_SECRET = process.env.ADMIN_SECRET; // kept hidden, no prompt

  console.info("ADMIN_SECRET from environment:", ADMIN_SECRET);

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
    // Fetch all VMs
    const res = await fetch("https://engine.hyperbeam.com/v0/vms", {
      headers: { 
        Authorization: `Bearer ${API_KEY}`,
        "Content-Type": "application/json"
      },
    });

    console.info("Fetch status:", res.status);
    console.info("Fetch headers:", JSON.stringify([...res.headers]));

    const text = await res.text();

    if (!res.ok) {
      console.error("Failed to fetch VMs from Hyperbeam:", text || "No response body");
      return {
        statusCode: res.status,
        body: JSON.stringify({
          error: "Failed to fetch VMs from Hyperbeam.",
          details: text || "No response body",
          status: res.status,
        })
      };
    }

    if (!text) {
      console.error("Empty response body from Hyperbeam");
      return {
        statusCode: 500,
        body: JSON.stringify({
          error: "Failed to fetch VMs from Hyperbeam",
          details: "No response body returned",
        })
      };
    }

    let data;
    try {
      data = JSON.parse(text);
    } catch {
      console.error("Invalid JSON from Hyperbeam:", text);
      return {
        statusCode: 500,
        body: JSON.stringify({
          error: "Invalid JSON from Hyperbeam",
          raw: text
        })
      };
    }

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
      return now - created > 43200000 || now - lastUsed > 1800000; // 12h old or idle > 30min
    });

    const cleaned = [];
    const failed = [];

    for (const vm of deleteVMs) {
      try {
        const dres = await fetch(`https://engine.hyperbeam.com/v0/vm/${vm.id}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${API_KEY}` },
        });

        const dtext = await dres.text();
        if (!dres.ok) {
          console.error(`Failed to delete VM ${vm.id}:`, dtext || "No response");
          failed.push({ id: vm.id, reason: dtext || "Unknown" });
        } else {
          cleaned.push(vm.id);
        }
      } catch (err) {
        console.error(`Error deleting VM ${vm.id}:`, err);
        failed.push({ id: vm.id, reason: err.message });
      }
    }

    return {
      statusCode: 200,
      body: JSON.stringify({
        cleaned,
        failed,
        message: cleaned.length ? `Deleted ${cleaned.length} VM(s).` : "No VMs deleted."
      })
    };

  } catch (err) {
    console.error("Unexpected server error:", err);
    return {
      statusCode: 500,
      body: JSON.stringify({
        error: "Server error during cleanup.",
        details: err.message
      })
    };
  }
}
