async function createRoom() {
  launchBtn.style.display = "none";
  fullscreenBtn.style.display = "none";
  loading.style.display = "block";
  loading.style.color = "black";
  loading.innerHTML = "Creating room... please wait.";

  try {
    // Make a POST request to your Netlify function
    const res = await fetch("/.netlify/functions/create-room", {
      method: "POST", // ✅ must be POST
      headers: { "Cache-Control": "no-cache", "Pragma": "no-cache" }
    });

    const text = await res.text();

    let data;
    try { data = JSON.parse(text); } 
    catch { data = { error: "Invalid JSON response", raw: text }; }

    if (!res.ok || !data.url) {
      let errorMsg = `<b>Error:</b> ${data.error || res.statusText || "Unknown error"}<br>`;

      if (res.status === 404) errorMsg += `<i>404 Not Found — make sure your function exists and path starts with /.netlify/functions/</i>`;
      else if (res.status === 500) errorMsg += `<i>500 Internal Server Error — check Hyperbeam API key in Netlify environment variables.</i>`;
      else if (res.status === 403) errorMsg += `<i>403 Forbidden — invalid or missing API key.</i>`;
      else if (!text) errorMsg += `<i>No response body — possibly CORS or timeout.</i>`;

      loading.style.color = "red";
      loading.innerHTML = errorMsg;
      launchBtn.style.display = "inline-block";
      return;
    }

    vmId = data.id;
    iframe.src = data.url;

    iframe.onload = () => {
      iframe.style.opacity = 0;
      iframe.style.display = "block";
      let opacity = 0;
      const fadeIn = setInterval(() => {
        opacity += 0.05;
        iframe.style.opacity = opacity;
        if (opacity >= 1) clearInterval(fadeIn);
      }, 20);

      loading.style.display = "none";
      placeholder.style.display = "none";
      fullscreenBtn.style.display = "inline-block";
    };
  } catch (err) {
    loading.style.color = "red";
    loading.innerHTML = `<b>Error:</b> ${err.message}<br><i>Check your connection or try again later.</i>`;
    launchBtn.style.display = "inline-block";
  }
}
