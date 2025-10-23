// delete-room.js
export async function handler(event) {
    const API_KEY = process.env.HYPERBEAM_API_KEY;
    if (!API_KEY) {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: "Missing Hyperbeam API key." }),
      };
    }
  
    try {
      const { id } = JSON.parse(event.body);
      if (!id) throw new Error("Missing VM id");
  
      const res = await fetch(`https://engine.hyperbeam.com/v0/vm/${id}`, {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${API_KEY}`,
          "Content-Type": "application/json",
        },
      });
  
      return {
        statusCode: res.ok ? 200 : res.status,
        body: JSON.stringify({ success: res.ok }),
      };
    } catch (err) {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: err.message }),
      };
    }
  }
  