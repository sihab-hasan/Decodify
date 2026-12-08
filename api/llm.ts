/**
 * Vercel same-origin proxy for the optional Archive NPC dialogue feature.
 * Configure FREELLMAPI_URL (provider base URL ending in /v1) and
 * FREELLMAPI_API_KEY as server-only Vercel environment variables.
 */
export default async function handler(req: any, res: any): Promise<void> {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const baseUrl = process.env.FREELLMAPI_URL?.replace(/\/+$/, '');
  const apiKey = process.env.FREELLMAPI_API_KEY;
  if (!baseUrl) {
    res.status(503).json({ error: 'AI gateway is not configured. Offline dialogue remains available.' });
    return;
  }

  try {
    const upstream = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
      },
      body: JSON.stringify(req.body ?? {}),
      signal: AbortSignal.timeout(25_000),
    });
    const body = await upstream.text();
    res.status(upstream.status);
    res.setHeader('Content-Type', upstream.headers.get('content-type') ?? 'application/json');
    res.send(body);
  } catch {
    res.status(502).json({ error: 'AI gateway unavailable. Use the authored Archive dialogue.' });
  }
}
