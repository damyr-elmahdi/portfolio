export const config = { runtime: 'edge' };

const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
const ALLOWED_PATHS = /^\/users\/[a-zA-Z0-9_.-]+\/(repos|followers)?$|^\/users\/[a-zA-Z0-9_.-]+$/;

export default async function handler(req) {
  const url = new URL(req.url);
  const ghPath = url.searchParams.get('path');

  if (!ghPath || !ALLOWED_PATHS.test(ghPath)) {
    return new Response(JSON.stringify({ error: 'Invalid path' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  const ghUrl = `https://api.github.com${ghPath}${url.search.replace(/^\?path=[^&]+&?/, url.search.includes('&') ? '?' : '')}`;

  const headers = {
    'Accept': 'application/vnd.github+json',
    'User-Agent': 'portfolio-site',
    'X-GitHub-Api-Version': '2022-11-28',
  };

  if (GITHUB_TOKEN) {
    headers['Authorization'] = `Bearer ${GITHUB_TOKEN}`;
  }

  // Build clean GitHub URL
  const targetUrl = new URL(`https://api.github.com${ghPath}`);
  // Forward any extra query params (per_page, sort, etc.)
  url.searchParams.forEach((val, key) => {
    if (key !== 'path') targetUrl.searchParams.set(key, val);
  });

  try {
    const ghRes = await fetch(targetUrl.toString(), { headers });
    const data = await ghRes.json();

    return new Response(JSON.stringify(data), {
      status: ghRes.status,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 's-maxage=60, stale-while-revalidate=300'
      }
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: 'Upstream error', detail: err.message }), {
      status: 502,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
