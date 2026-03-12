export const config = { runtime: 'edge' };

export default async function handler(req) {
  const url = new URL(req.url);
  const ghPath = url.searchParams.get('path');

  if (!ghPath || !/^\/users\/[a-zA-Z0-9_.-]+(\/repos)?$/.test(ghPath)) {
    return json({ error: 'Invalid path' }, 400);
  }

  // Forward all query params except 'path' to GitHub
  const ghUrl = new URL('https://api.github.com' + ghPath);
  url.searchParams.forEach((val, key) => {
    if (key !== 'path') ghUrl.searchParams.set(key, val);
  });

  const headers = {
    'Accept': 'application/vnd.github+json',
    'User-Agent': 'portfolio-site',
    'X-GitHub-Api-Version': '2022-11-28',
  };

  const token = process.env.GITHUB_TOKEN;
  if (token) headers['Authorization'] = 'Bearer ' + token;

  try {
    const res = await fetch(ghUrl.toString(), { headers });
    const data = await res.json();
    return json(data, res.status);
  } catch (err) {
    return json({ error: 'Upstream error', detail: err.message }, 502);
  }
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': 's-maxage=60, stale-while-revalidate=300',
    },
  });
}
