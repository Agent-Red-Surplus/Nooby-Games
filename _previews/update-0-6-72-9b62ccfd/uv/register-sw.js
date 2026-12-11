// Register Ultraviolet's service worker
navigator.serviceWorker.register('/uv/uv.sw.js', {
    scope: __uv$config.prefix
}).then(() => {
    console.log("Ultraviolet SW registered successfully.");
});
