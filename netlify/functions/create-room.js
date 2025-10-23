// netlify/functions/create-room.js
export async function handler() {
  const API_KEY = process.env.HYPERBEAM_API_KEY;

  if (!API_KEY) {
    return {
      statusCode: 500,
      body: JSON.stringify({
        error: "Missing Hyperbeam API key. Please set HYPERBEAM_API_KEY in environment."
      }),
    };
  }

  try {
    // Fetch existing VMs first
    const listRes = await fetch("https://engine.hyperbeam.com/v0/vms", {
      headers: { "Authorization": `Bearer ${API_KEY}` },
    });

    if (!listRes.ok) {
      const text = await listRes.text();
      return { statusCode: listRes.status, body: JSON.stringify({ error: text }) };
    }

    const listData = await listRes.json();
    const now = Date.now();

    // Reuse an idle VM if one exists
    const idleVM = listData.vms.find(vm => {
      const lastUsed = new Date(vm.lastActiveAt || vm.createdAt).getTime();
      return now - lastUsed > 300000; // idle for 5 min or more
    });

    if (idleVM) {
      return {
        statusCode: 200,
        body: JSON.stringify({ url: idleVM.url, id: idleVM.id }),
      };
    }

    // Otherwise, create a new VM
    const response = await fetch("https://engine.hyperbeam.com/v0/vm", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        memory: 2048,
        cpu: 2,
        timeout: {
          absolute: 43200, // 12 hours max
          inactive: 1800,  // 30 minutes idle
          offline: 43200,
          warning: 60,
        },
      }),
    });

    const text = await response.text();
    let data;

    try {
      data = JSON.parse(text);
    } catch {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: "Hyperbeam returned invalid JSON", raw: text }),
      };
    }

    if (!response.ok) {
      return {
        statusCode: response.status,
        body: JSON.stringify({ error: data }),
      };
    }

    return {
      statusCode: 200,
      body: JSON.stringify({ url: data.url, id: data.id }),
    };
  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: err.message }),
    };
  }
}
