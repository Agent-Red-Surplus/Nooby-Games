import fetch from 'node-fetch';

export const config = {
  // Extend max execution time (in seconds) — requires Pro/Enterprise tier
  runtime: 'edge', // you can also use 'nodejs' runtime if preferred
  maxDuration: 60  // max 60 seconds on hobby, longer on paid plans
};

const log = (...args) => {
  console.log('[create-room]', ...args);
};

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS'
};

const TRUNCATE = (s, n = 2000) =>
  typeof s === 'string' && s.length > n ? s.slice(0, n) + `...[truncated]` : s;

async function createVM(API_KEY, memory, cpu) {
  try {
    log(`Creating VM with memory: ${memory}, cpu: ${cpu}`);
    const response = await fetch('https://engine.hyperbeam.com/v0/vm', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${API_KEY}`,
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: JSON.stringify({
        memory,
        cpu,
        timeout: { absolute: 43200, inactive: 1800, offline: 43200, warning: 60 }
      }),
      // Set fetch timeout manually
      // (Optional, depending on fetch implementation or use AbortController for real timeout)
    });

    const text = await response.text();
    log('Hyperbeam response status:', response.status);
    log('Hyperbeam response body:', TRUNCATE(text));
    let data = null;
    try {
      data = JSON.parse(text);
    } catch (e) {
      log('JSON parse error:', e.message);
      return { error: 'Invalid JSON from Hyperbeam', parseError: e.message, raw: text };
    }
    return { response, data, raw: text };
  } catch (err) {
    log('Error in createVM:', err.message);
    return { error: err.message };
  }
}

export default async function handler(req, res) {
  log('Function entered. HTTP Method:', req.method);

  try {
    if (req.method === 'OPTIONS') {
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Access-Control-Allow-Headers', '*');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
      return res.status(204).end();
    }
    if (req.method !== 'POST') {
      return res.status(405).json({ error: 'Only POST allowed' });
    }

    const API_KEY = process.env.HYPERBEAM_API_KEY;
    log('API_KEY present?', !!API_KEY);
    if (!API_KEY) {
      return res.status(500).json({ error: 'Missing Hyperbeam API key' });
    }

    // Optional: implement manual timeout using Promise.race if you want to detect long delays:
    // For simplicity, omitted here, rely on Vercel maxDuration

    let attempt = await createVM(API_KEY, 2048, 2);
    if (attempt.error || attempt.response?.status === 500 || !attempt.raw) {
      log('First VM creation attempt failed, retrying with smaller specs...');
      attempt = await createVM(API_KEY, 1024, 1);
    }

    if (attempt.error || attempt.response?.status === 500 || !attempt.raw) {
      log('Both VM creation attempts failed');
      return res.status(500).json({
        error: 'Failed to create VM on Hyperbeam',
        details: attempt.error || 'Empty or 500 response',
        rawResponse: attempt.raw ?? '',
        parseError: attempt.parseError ?? null
      });
    }

    const data = attempt.data;
    if (!data?.id || !data?.url) {
      log('Missing ID or URL in Hyperbeam response');
      return res.status(500).json({
        error: 'Missing ID or URL in Hyperbeam response',
        rawResponse: attempt.raw ?? ''
      });
    }

    log('VM created successfully: ID:', data.id, 'URL:', data.url);
    return res.status(200).json({ id: data.id, url: data.url });

  } catch (err) {
    log('Unexpected server error:', err.message);
    return res.status(500).json({ error: 'Unexpected server error', details: err.message });
  }
}
