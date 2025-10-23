import fetch from "node-fetch";

export async function handler() {
  try {
    if (!process.env.HYPERBEAM_API_KEY) {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: "Missing HYPERBEAM_API_KEY in environment" }),
      };
    }

    const res = await fetch("https://engine.hyperbeam.com/api/v0/vm", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.HYPERBEAM_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({}),
    });

    const text = await res.text(); // get raw text
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      return {
        statusCode: res.status,
        body: JSON.stringify({ error: "Invalid JSON response", raw: text }),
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
      body: JSON.stringify(data),
    };
  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: err.message }),
    };
  }
}
