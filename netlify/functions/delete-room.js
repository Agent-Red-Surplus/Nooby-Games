// netlify/functions/delete-room.js
import fetch from "node-fetch";

export async function handler(event) {
  const API_KEY = process.env.HYPERBEAM_API_KEY;

  if (!API_KEY) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "Missing Hyperbeam API key in environment." }),
    };
  }

  try {
    const { id } = JSON.parse(event.body || "{}");
    if (!id) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: "Missing VM id." }),
      };
    }

    const res = await fetch(`https://engine.hyperbeam.com/v0/vm/${id}`, {
      method: "DELETE",
      headers: {
        "Authorization": `Bearer ${API_KEY}`,
        "Content-Type": "application/json",
      },
    });

    if (!res.ok) {
      const text = await res.text();
      return {
        statusCode: res.status,
        body: JSON.stringify({ error: text }),
      };
    }

    return {
      statusCode: 200,
      body: JSON.stringify({ message: "VM deleted successfully." }),
    };
  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: err.message }),
    };
  }
}
