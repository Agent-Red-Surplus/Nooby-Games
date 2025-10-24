// netlify/functions/cleanup-all.js
import fetch from "node-fetch";

/**
 * Cleanup idle/old Hyperbeam VMs.
 * - Uses HYPERBEAM_API_KEY from environment
 * - Uses ADMIN_SECRET from environment server-side (no client password required)
 * - Extensive logging: status, headers, truncated bodies, timing, per-VM failure reasons
 */

const TRUNCATE = (s, n = 2000) =>
  typeof s === "string" && s.length > n ? s.slice(0, n) + `...[truncated ${s.length - n} chars]` : s;

export async function handler(event) {
  const API_KEY = process.env.HYPERBEAM_API_KEY;
  const ADMIN_SECRET = process.env.ADMIN_SECRET;

  console.info("ADMIN_SECRET present:", !!ADMIN_SECRET);
  console.info("Invocation headers present:", !!event?.headers);

  if (!API_KEY) {
    console.error("Missing HYPERBEAM_API_KEY in environment.");
    return {
      statusCode: 500,
      body: JSON.stringify({
        error: "Server misconfiguration: HYPERBEAM_API_KEY not set.",
        suggestion: "Add HYPERBEAM_API_KEY in Netlify site settings and redeploy."
      })
    };
  }

  const listUrl = "https://engine.hyperbeam.com/api/v0/vms";
  const deleteBase = "https://engine.hyperbeam.com/api/v0/vm"; // DELETE /api/v0/vm/:id

  try {
    const startFetch = Date.now();
    let res;
    let fetchError = null;

    try {
      res = await fetch(listUrl, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${API_KEY}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        // no body for GET
      });
    } catch (err) {
      fetchError = err;
    }

    const fetchDurationMs = Date.now() - startFetch;

    if (fetchError) {
      console.error("Network error when fetching VMs from Hyperbeam:", fetchError);
      return {
        statusCode: 502,
        body: JSON.stringify({
          error: "Network error when fetching VMs from Hyperbeam.",
          details: fetchError && fetchError.message ? fetchError.message : String(fetchError)
        })
      };
    }

    // log status + headers
    console.info("Fetch status:", res.status);
    try {
      const hdrs = {};
      for (const [k, v] of res.headers.entries()) hdrs[k] = v;
      console.info("Fetch headers:", hdrs);
    } catch (hdrErr) {
      console.warn("Could not stringify fetch headers:", hdrErr);
    }

    // read and truncate body for logging
    const rawText = await res.text();
    const truncated = TRUNCATE(rawText, 4000);
    console.info(`Fetch duration: ${fetchDurationMs} ms — body length: ${rawText?.length || 0}`);
    console.debug("Fetch raw body (truncated):", truncated || "<empty>");

    if (!res.ok) {
      // include status and body to help debugging (403/401/404/500 etc)
      console.error("Failed to fetch VMs from Hyperbeam:", `status=${res.status}`);
      return {
        statusCode: res.status === 404 ? 502 : res.status,
        body: JSON.stringify({
          error: "Failed to fetch VMs from Hyperbeam",
          status: res.status,
          details: truncated || "No response body"
        })
      };
    }

    if (!rawText) {
      console.error("Empty response body from Hyperbeam (200 but no content).");
      return {
        statusCode: 502,
        body: JSON.stringify({
          error: "Failed to fetch VMs from Hyperbeam",
          details: "Empty response body returned (no JSON)."
        })
      };
    }

    let data;
    try {
      data = JSON.parse(rawText);
    } catch (err) {
      console.error("Failed to parse JSON from Hyperbeam response:", err);
      return {
        statusCode: 500,
        body: JSON.stringify({
          error: "Invalid JSON from Hyperbeam",
          raw: truncated
        })
      };
    }

    const vms = Array.isArray(data.vms) ? data.vms : data.vms ? Object.values(data.vms) : [];
    console.info("Total VMs returned by Hyperbeam:", vms.length);

    if (!vms.length) {
      return {
        statusCode: 200,
        body: JSON.stringify({ cleaned: [], failed: [], totalVMs: 0, message: "No VMs to delete." })
      };
    }

    // Determine which VMs to delete (older than 12h OR idle > 30min)
    const now = Date.now();
    const deleteVMs = vms.filter(vm => {
      const created = vm.createdAt ? new Date(vm.createdAt).getTime() : 0;
      const lastActive = vm.lastActiveAt ? new Date(vm.lastActiveAt).getTime() : created;
      // If created missing, keep conservative (do not delete)
      if (!created) return false;
      return now - created > 43200000 || now - lastActive > 1800000;
    });

    console.info("VMs considered for deletion:", deleteVMs.length);

    const cleaned = [];
    const failed = [];

    for (const vm of deleteVMs) {
      const id = vm.id || vm.vmId || vm._id;
      if (!id) {
        console.warn("Skipping VM with no id field:", TRUNCATE(JSON.stringify(vm), 500));
        failed.push({ id: null, reason: "Missing id field" });
        continue;
      }

      const deleteUrl = `${deleteBase}/${encodeURIComponent(id)}`;
      const startDel = Date.now();
      let dres;
      let dFetchError = null;
      try {
        dres = await fetch(deleteUrl, {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${API_KEY}`,
            "Content-Type": "application/json",
            Accept: "application/json",
          },
        });
      } catch (err) {
        dFetchError = err;
      }
      const delDuration = Date.now() - startDel;

      if (dFetchError) {
        console.error(`Network error deleting VM ${id}:`, dFetchError);
        failed.push({ id, reason: `Network error: ${dFetchError.message || String(dFetchError)}` });
        continue;
      }

      let dtext = "";
      try {
        dtext = await dres.text();
      } catch (tErr) {
        console.warn(`Could not read response body for VM ${id}:`, tErr);
        dtext = "";
      }
      const dtrunc = TRUNCATE(dtext, 2000);

      console.info(`Delete VM ${id} — status: ${dres.status} — duration: ${delDuration} ms`);
      console.debug(`Delete VM ${id} raw response (truncated):`, dtrunc || "<empty>");

      if (!dres.ok) {
        // include the response body (truncated) where available
        console.error(`Failed to delete VM ${id}: status=${dres.status}`);
        failed.push({ id, reason: dtrunc || `HTTP ${dres.status}` });
      } else {
        cleaned.push(id);
      }
    }

    return {
      statusCode: 200,
      body: JSON.stringify({
        totalVMs: vms.length,
        deleteAttempted: deleteVMs.length,
        cleaned,
        failed,
        message: cleaned.length ? `Deleted ${cleaned.length} VM(s).` : "No VMs deleted."
      })
    };

  } catch (err) {
    console.error("Unexpected server error in cleanup-all:", err);
    return {
      statusCode: 500,
      body: JSON.stringify({
        error: "Server error during cleanup.",
        details: err && err.message ? err.message : String(err)
      })
    };
  }
}
