// In dev: empty string → Vite proxy forwards /api/* → http://localhost:3001
// In prod: set VITE_API_URL to your Cloudflare Tunnel URL on Vercel.
const BASE = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

export function apiUrl(path: string): string {
  return `${BASE}${path.startsWith("/") ? path : `/${path}`}`;
}
