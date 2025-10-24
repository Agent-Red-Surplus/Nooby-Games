import fetch from 'node-fetch';

export const config = {
  runtime: 'nodejs',
  maxDuration: 60, // seconds, adjust based on your Vercel plan
};

const TRUNCATE = (s, len = 2000) =>
  typeof s === 'string' && s.length > len ? s.slice(0, len) + '...[truncated]' : s;

async function createVM(apiKey, memory, cpu) {
  console.log(`[createVM] Requesting VM with memory=${memory}, cpu=${cpu}`);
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

export default async function handler(request, response) {
  console.log('[handler] Incoming request method:', request.method);

  // Handle CORS preflight OPTIONS request
  if (request.method === 'OPTIONS') {
    response.setHeader('Access-Control-Allow-Origin', '*');
    response.setHeader('Access-Control-Allow-Headers', '*');
    response.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    return response.status(204).end();
  }

  if (request.method !== 'POST') {
    console.warn('[handler] Only POST method is allowed');
    response.setHeader('Access-Control-Allow-Origin', '*');
    return response.status(405).json({ error: 'Only POST allowed' });
  }

  const apiKey = process.env.HYPERBEAM_API_KEY;
  console.log('[handler] API key present:', Boolean(apiKey));
  if (!apiKey) {
    response.setHeader('Access-Control-Allow-Origin', '*');
    return response.status(500).json({ error: 'Missing Hyperbeam API key' });
  }

  try {
    let attempt = await createVM(apiKey, 2048, 2);

    if (attempt.error || attempt.status === 500) {
      console.warn('[handler] First VM creation attempt failed, retrying with smaller specs');
      attempt = await createVM(apiKey, 1024, 1);
    }

    if (attempt.error || attempt.status === 500) {
      console.error('[handler] Both VM attempts failed', attempt.error || '');
      response.setHeader('Access-Control-Allow-Origin', '*');
      return response.status(500).json({
        error: 'Failed to create VM on Hyperbeam',
        details: attempt.error || 'Empty or 500 response',
        rawResponse: attempt.raw,
        parseError: attempt.parseError || null,
      });
    }

    const { data } = attempt;
    if (!data?.id || !data?.url) {
      console.error('[handler] Missing id or url in Hyperbeam response');
      response.setHeader('Access-Control-Allow-Origin', '*');
      return response.status(500).json({
        error: 'Missing id or url in Hyperbeam response',
        rawResponse: attempt.raw,
      });
    }

    console.log('[handler] VM created successfully:', data.id, data.url);
    response.setHeader('Access-Control-Allow-Origin', '*');
    return response.status(200).json({ id: data.id, url: data.url });
  } catch (err) {
    console.error('[handler] Unexpected server error:', err);
    response.setHeader('Access-Control-Allow-Origin', '*');
    return response.status(500).json({ error: 'Unexpected server error', details: err.message });
  }
}
