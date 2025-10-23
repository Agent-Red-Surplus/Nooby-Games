export async function handler() {
    try {
      // Call Hyperbeam API to create a room
      const response = await fetch("https://engine.hyperbeam.com/api/v0/vm", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${process.env.HYPERBEAM_API_KEY}`,
          "Content-Type": "application/json",
        },
        // You can add custom options here:
        // body: JSON.stringify({ name: "My Room", url: "https://youtube.com" })
      });
  
      const data = await response.json();
  
      if (!response.ok) {
        return {
          statusCode: response.status,
          body: JSON.stringify({ error: data }),
        };
      }
  
      return {
        statusCode: 200,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      };
    } catch (err) {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: err.message }),
      };
    }
  }
  