# Dev Portfolio — Vercel + GitHub Token Setup

## Project Structure
```
portfolio/
├── public/
│   └── index.html       ← Your portfolio site
├── api/
│   └── github.js        ← Serverless proxy (keeps token secret)
├── vercel.json          ← Routing config
└── README.md
```

## Deploy to Vercel

### Step 1 — Push to GitHub
```bash
git init
git add .
git commit -m "initial portfolio"
gh repo create my-portfolio --public --push
```

### Step 2 — Create a GitHub Personal Access Token
1. Go to: https://github.com/settings/tokens/new
2. Note: "Portfolio site"
3. Expiration: No expiration (or 1 year)
4. Scopes: tick **public_repo** only (read-only is enough)
5. Click **Generate token** — copy it immediately

### Step 3 — Add token to Vercel
1. Go to your Vercel project → **Settings** → **Environment Variables**
2. Add:
   - Name:  `GITHUB_TOKEN`
   - Value: `ghp_xxxxxxxxxxxxxxxxxxxx`  ← your token
   - Environments: Production, Preview, Development ✓
3. Click **Save**

### Step 4 — Deploy
```bash
npx vercel --prod
```
Or just push to main — Vercel auto-deploys on every push.

## How it works
The browser calls `/api/github?path=/users/USERNAME` instead of GitHub directly.
The Edge Function at `api/github.js` adds your token in the `Authorization` header
server-side, so it's never exposed in the browser. Responses are cached for 60s.

## Rate limits
- Without token: 60 requests/hour per IP
- With token:    5,000 requests/hour — more than enough
