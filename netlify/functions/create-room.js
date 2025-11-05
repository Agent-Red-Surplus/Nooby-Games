// =========================
// create-room.js
// =========================

// ✅ use dynamic import for node-fetch if native fetch is missing
const getFetch = async () => {
  if (typeof fetch === "undefined") {
    const { default: nodeFetch } = await import("node-fetch");
    return nodeFetch;
  }
  return fetch;
};

// Main handler
exports.handler = async (event, context) => {
  console.log("=== create-room function called ===");
  console.log("HTTP Method:", event.httpMethod);

  if (event.httpMethod !== "POST") {
    console.warn("Method not allowed:", event.httpMethod);
    return {
      statusCode: 405,
      body: JSON.stringify({ error: "Only POST allowed" }),
    };
  }

  const API_KEY = process.env.HYPERBEAM_API_KEY;
  if (!API_KEY) {
    console.error("Missing Hyperbeam API key!");
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "Server misconfigured (missing API key)" }),
    };
  }

  console.log("API_KEY present:", true);
  const fetchFn = await getFetch();

  // Build the request payload
  const payload = {
    url: "https://example.com", // ✅ default starting URL
    config: { video: true, audio: true },
  };

  // Logging to catch edge cases
  console.log("Attempting VM creation with payload:", JSON.stringify(payload));

  // Perform the request to Hyperbeam
  let response;
  try {
    response = await fetchFn("https://engine.hyperbeam.com/v0/vm", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
  } catch (err) {
    console.error("Network error while creating VM:", err);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "Network error contacting Hyperbeam" }),
    };
  }

  console.log("Hyperbeam response status:", response.status);

  let data;
  try {
    data = await response.json();
  } catch (err) {
    console.error("Error parsing Hyperbeam response JSON:", err);
    const text = await response.text().catch(() => "No response text");
    console.error("Raw response text:", text);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "Invalid response from Hyperbeam" }),
    };
  }

  if (!response.ok || !data || !data.room_url) {
    console.error("Unexpected Hyperbeam response:", data);
    return {
      statusCode: 500,
      body: JSON.stringify({
        error: "Failed to create Hyperbeam VM",
        details: data || {},
      }),
    };
  }

  console.log("✅ Room created successfully:", data.room_url);

  return {
    statusCode: 200,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      success: true,
      room_url: data.room_url,
      message: "Hyperbeam VM created successfully.",
    }),
  };
};
