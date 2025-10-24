// netlify/functions/list-vms.js
import fetch from "node-fetch";

export async function handler(event) {
  const API_KEY = process.env.HYPERBEAM_API_KEY;
  const ADMIN_SECRET = process.env.ADMIN_SECRET || "renzocole12132009!";

  const provided =
    event?.headers["x-admin-secret"] ||
    event?.headers["X-Admin-Secret"] ||
    event?.headers["x-admin_secret"];

  if (provided && provided !== ADMIN_SECRET) {
    return { statusCode: 403, body: JSON.stringify({ error: "Unauthorized" }) };
  }

  try {
    const res = await fetch("https://engine.hyperbeam.com/v0/vms", {
      headers: { Authorization: `Bearer ${API_KEY}` },
    });
    const data = await res.json();

    const vms = data.vms?.map((vm) => ({
      id: vm.id,
      status: vm.status,
      createdAt: vm.createdAt,
      lastActiveAt: vm.lastActiveAt,
    }));

    return { statusCode: 200, body: JSON.stringify({ vms }) };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
}
