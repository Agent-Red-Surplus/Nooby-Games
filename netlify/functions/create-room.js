// netlify/functions/create-room.js

export async function handler() {
  console.log("create-room function invoked");

  const API_KEY = process.env.HYPERBEAM_API_KEY;
  if (!API_KEY) {
    console.error("Missing HYPERBEAM_API_KEY");
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "Missing HYPERBEAM_API_KEY in environment" }),
    };
  }

  try {
    const response = await fetch("https://engine.hyperbeam.com/api/v0/vm", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({}), // You can pass config here if needed
    });

    const text = await response.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch (err) {
      console.error("Failed to parse JSON:", text);
      return {
        statusCode: response.status,
        body: JSON.stringify({ error: "Invalid JSON response", raw: text }),
      };
    }

    if (!response.ok) {
      console.error("Error from Hyperbeam API:", data);
      return {
        statusCode: response.status,
        body: JSON.stringify({ error: data }),
      };
    }

    console.log("Hyperbeam room created:", data);

    return {
      statusCode: 200,
      body: JSON.stringify(data),
    };
  } catch (err) {
    console.error("Function error:", err);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: err.message }),
    };
  }
}
