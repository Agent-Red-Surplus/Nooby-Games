// functions/create-room.cjs

const fetch = (...args) => import('node-fetch').then(({ default: fetch }) => fetch(...args));

exports.handler = async (event, context) => {
  console.info("=== create-room function called ===");

  try {
    if (event.httpMethod !== "POST") {
      console.error("Invalid method:", event.httpMethod);
      return {
        statusCode: 405,
        body: JSON.stringify({ error: "Method Not Allowed" }),
      };
    }

    const API_KEY = process.env.HYPERBEAM_API_KEY;
    console.info("API_KEY present:", !!API_KEY);

    if (!API_KEY) {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: "Missing Hyperbeam API key" }),
      };
    }

    const body = event.body ? JSON.parse(event.body) : {};
    const payload = {
      url: body.url || "https://example.com",
      config: {
        video: true,
        audio: true,
      },
    };

    console.info("Attempting VM creation with payload:", JSON.stringify(payload));

    const response = await fetch("https://api.hyperbeam.com/v0/vm", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    console.info("Hyperbeam response status:", response.status);

    let text;
    try {
      text = await response.text();
      console.info("Raw response text:", text || "No response text");
    } catch (err) {
      console.error("Error reading response body:", err);
    }

    if (!response.ok) {
      return {
        statusCode: response.status,
        body: JSON.stringify({
          error: "Hyperbeam returned an error",
          status: response.status,
          body: text || null,
        }),
      };
    }

    let data;
    try {
      data = JSON.parse(text);
    } catch (err) {
      console.error("Error parsing Hyperbeam response JSON:", err);
      return {
        statusCode: 500,
        body: JSON.stringify({
          error: "Invalid JSON from Hyperbeam",
          raw: text,
        }),
      };
    }

    console.info("VM created successfully:", data);
    return {
      statusCode: 200,
      body: JSON.stringify(data),
    };
  } catch (error) {
    console.error("Top-level error:", error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message }),
    };
  }
};
