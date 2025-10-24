// netlify/functions/cleanup-all.js
import fetch from "node-fetch";

export async function handler(event) {
  const API_KEY = process.env.HYPERBEAM_API_KEY;
  const ADMIN_SECRET = process.env.ADMIN_SECRET || "renzocole12132009!";

  const provided =
    event?.headers["x-admin-secret"] ||
    event?.headers["X-Admin-Secret"] ||
    event?.headers["x-admin_secret"];

  if (provided !== ADMIN_SECRET) {
    return {
      statusCode: 403,
      body: JSON.stringify({
        error: "Unauthorized",
        suggestion: "Incorrect admin password or missing header.",
      }),
    };
  }

  try {
    const res = await fetch("https://engine.hyperbeam.com/v0/vms", {
      headers: { Authorization: `Bearer ${API_KEY}` },
    });

    if (!res.ok) {
      return {
        statusCode: res.status,
        body: JSON.stringify({
          error: "Failed to fetch VMs.",
          suggestion: "Try again later or check Hyperbeam status.",
        }),
      };
    }

    const data = await res.json();
    if (!data.vms?.length) {
      return {
        statusCode: 200,
        body: JSON.stringify({ cleaned: [], message: "No VMs to delete." }),
      };
    }

    const now = Date.now();
    const deleteVMs = data.vms.filter((vm) => {
      const created = new Date(vm.createdAt).getTime();
      const lastUsed = new Date(vm.lastActiveAt || vm.createdAt).getTime();
      return now - created > 43200000 || now - lastUsed > 1800000;
    });

    const failed = [];
    for (const vm of deleteVMs) {
      try {
        const dres = await fetch(`https://engine.hyperbeam.com/v0/vm/${vm.id}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${API_KEY}` },
        });
        if (!dres.ok) failed.push(vm.id);
      } catch {
        failed.push(vm.id);
      }
    }

    return {
      statusCode: 200,
      body: JSON.stringify({
        cleaned: deleteVMs.map((vm) => vm.id).filter((id) => !failed.includes(id)),
        failed,
      }),
    };
  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({
        error: "Server error during cleanup.",
        suggestion: "Try again later.",
        details: err.message,
      }),
    };
  }
}
