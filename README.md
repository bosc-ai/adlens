# AdLens — Meta Ad Library Intelligence

Pull live ads from the Meta Ad Library, view real ad creatives, and analyze hooks, offers, funnels, and creative strategy with a local LLM (Ollama / `llama3.2:3b`). Bookmark the best ones to your private Inspiration Vault and get reel ideas, copy variations, and funnel suggestions tailored for the Indian market.

## Architecture

```
┌─────────────────────┐         ┌──────────────────────────────────┐
│  Vercel (frontend)  │  HTTPS  │  Your Mac (backend, Docker on)   │
│  React + Vite       │ ──────▶ │  cloudflared tunnel → server.cjs │
│  https://adlens...  │         │  ├─ Playwright scraper            │
└─────────────────────┘         │  └─ Ollama (Docker, llama3.2:3b) │
                                 └──────────────────────────────────┘
```

The front-end is hosted on Vercel — anyone with the URL can use it. The backend (Playwright scraper + Ollama LLM) runs on your laptop and is exposed publicly through a free Cloudflare Tunnel.

When your Mac / Docker is off, the site loads but searches fail with a network error.

---

## Local development

```bash
# 1. Install deps
npm install

# 2. Start Ollama (Docker)
docker run -d --name ollama -p 11434:11434 ollama/ollama
docker exec ollama ollama pull llama3.2:3b

# 3. Start the local API server
node server.cjs            # listens on :3001

# 4. Start the front-end (separate terminal)
npm run dev                # http://localhost:5173
```

The Vite dev server proxies `/api/*` to `localhost:3001` automatically — no env vars needed in dev.

Copy `.env.example` to `.env` to override defaults.

---

## Deploying live

### A. Front-end → Vercel (one-time, ~3 min)

1. Push this repo to GitHub.
2. On [vercel.com](https://vercel.com) → **Add New Project** → import the repo.
3. **Framework preset:** Vite (auto-detected). **Build command:** `npm run build`. **Output:** `dist`.
4. Skip the env var step for now — deploy once. You'll get a URL like `https://adlens-xxx.vercel.app`.
5. Open the site once to confirm it loads. (Searches will fail until step B is done.)

### B. Backend → Cloudflare Tunnel (one-time, ~5 min)

You need a public URL pointing at `localhost:3001` on your Mac.

**Quickest (anonymous, URL changes every restart):**

```bash
brew install cloudflared
cloudflared tunnel --url http://localhost:3001
# prints: https://<random>.trycloudflare.com
```

**Permanent named tunnel (URL never changes):**

```bash
cloudflared tunnel login                          # one-time browser auth
cloudflared tunnel create adlens-api
cloudflared tunnel route dns adlens-api adlens-api.<yourdomain>
cloudflared tunnel run adlens-api
```

### C. Connect Vercel → tunnel

1. Vercel project → **Settings → Environment Variables**
2. Add:
   - **Name:** `VITE_API_URL`
   - **Value:** `https://<your-tunnel-url>.trycloudflare.com` (no trailing slash)
3. **Deployments** → click the latest → **Redeploy**.
4. Done — open the Vercel URL.

### Day-to-day workflow

Each time you want the live site to work, on your Mac run:

```bash
docker start ollama                              # turn on the LLM
node server.cjs &                                # start API
cloudflared tunnel run adlens-api                # expose to internet
```

Close the tunnel terminal when you're done — the live site will return network errors until you restart it.

---

## Tech stack

- **Front-end:** Vite + React 18 + TypeScript + Tailwind + shadcn/ui
- **Routing:** React Router v6
- **LLM:** Ollama (`llama3.2:3b`) running locally in Docker
- **Scraping:** Playwright headless Chromium (no Meta API token required)
- **Hosting:** Vercel (front-end) + Cloudflare Tunnel (back-end exposed from your Mac)

## Features

- Live search of Meta Ad Library with auto-complete (India-first brand list)
- Per-ad AI quality score (0-100) with reasoning
- AI Playbook: key insights, what to implement, improvements, reel/short-video ideas, ad copy variations in ₹, funnel structures
- Inspiration Vault — bookmark best ads to localStorage, add personal notes
- Standalone single-ad analyzer (paste any ad copy → full breakdown)
- Dark / light mode

## License

MIT
