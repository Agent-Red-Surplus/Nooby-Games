import fetch from 'node-fetch';

export const config = {
  runtime: 'nodejs',
  maxDuration: 60,
};

const TRUNCATE = (s, len = 2000) =>
  typeof s === 'string' && s.length > len ? s.slice(0, len) + '...[truncated]' : s;

async function createVM(apiKey, memory, cpu) {
  console.log(`[createVM] Request VM memory=${memory} cpu=${cpu}`);
  try {
    const response = await fetch('https://engine.hyperbeam.com/v0/vm', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        memory,
        cpu,
        timeout: { absolute: 43200, inactive: 1800, offline: 43200, warning: 60 },
      }),
    });
    const text = await response.text();
    console.log(`[createVM] Response status: ${response.status}`);
    console.log(`[createVM] Response body: ${TRUNCATE(text)}`);

    let data;
    try {
      data = text ? JSON.parse(text) : null;
    } catch (err) {
      console.error('[createVM] JSON parse error:', err.message);
      return { error: 'Invalid JSON from Hyperbeam', raw: text, parseError: err.message, status: response.status };
    }
    return { data, status: response.status, raw: text };
  } catch (err) {
    console.error('[createVM] Fetch error:', err.message);
    return { error: err.message };
  }
}

export default async function handler(req, res) {
  console.log('[handler] Incoming method:', req.method);
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Headers', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    return res.status(204).end();
  }
  if (req.method !== 'POST') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    return res.status(405).json({ error: 'Only POST allowed' });
  }

  const apiKey = process.env.HYPERBEAM_API_KEY;
  console.log('[handler] API key present:', Boolean(apiKey));
  if (!apiKey) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    return res.status(500).json({ error: 'Missing Hyperbeam API key' });
  }

  try {
    let attempt = await createVM(apiKey, 2048, 2);
    if (attempt.error || attempt.status === 500) {
      console.warn('[handler] First attempt failed, retrying with smaller specs');
      attempt = await createVM(apiKey, 1024, 1);
    }

    if (attempt.error || attempt.status === 500) {
      console.error('[handler] Both VM attempts failed', attempt.error || '');
      res.setHeader('Access-Control-Allow-Origin', '*');
      return res.status(500).json({
        error: 'Failed to create VM on Hyperbeam',
        details: attempt.error || 'Empty or 500 response',
        rawResponse: attempt.raw,
        parseError: attempt.parseError || null,
      });
    }

    const { data } = attempt;
    if (!data?.id || !data?.url) {
      console.error('[handler] Missing id or url in Hyperbeam response');
      res.setHeader('Access-Control-Allow-Origin', '*');
      return res.status(500).json({ error: 'Missing id or url in Hyperbeam response', rawResponse: attempt.raw });
    }

    console.log('[handler] VM created successfully:', data.id, data.url);
    res.setHeader('Access-Control-Allow-Origin', '*');
    return res.status(200).json({ id: data.id, url: data.url });
  } catch (err) {
    console.error('[handler] Unexpected error:', err);
    res.setHeader('Access-Control-Allow-Origin', '*');
    return res.status(500).json({ error: 'Unexpected server error', details: err.message });
  }
}
