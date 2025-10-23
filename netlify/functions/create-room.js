// create-room.js
import fetch from "node-fetch";

export async function handler() {
  const API_KEY = process.env.HYPERBEAM_API_KEY;

  if (!API_KEY) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "Missing Hyperbeam API key in environment." }),
    };
  }

  try {
    // Minimal compatible VM creation body
    const requestBody = {}; // start minimal, Hyperbeam may add defaults

    console.log("Sending request to Hyperbeam:", JSON.stringify(requestBody));

    const res = await fetch("https://enginetest.hyperbeam.com/v0", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(requestBody),
    });

    const text = await res.text();
    console.log("Hyperbeam response:", text);

    let data;
    try {
      data = JSON.parse(text);
    } catch {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: "Hyperbeam returned invalid JSON", raw: text }),
      };
    }

    if (!res.ok) {
      return {
        statusCode: res.status,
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
