# Tele-Core Frontend Deployment & Auth Registration Guide

## 1. Environment Variables

Configure these Vite build/runtime variables (see [.env.example](../.env.example)):

| Variable | Required | Default | Description |
|---|---|---|---|
| `VITE_API_BASE_URL` | Yes | `http://localhost:8080` | Public HTTPS URL of Tele-Core backend (must be in backend `CORS_ALLOWED_ORIGINS`) |
| `VITE_AUTH_ISSUER` | Yes | `https://auth.solutioneers.in` | Solutioneers Auth Service issuer |
| `VITE_AUTH_CLIENT_ID` | Yes | `tele-core-web` | Public OIDC SPA client ID (no client secret) |
| `VITE_AUTH_AUDIENCE` | Yes | `https://api.tele-core.solutioneers.internal` | Backend resource audience |
| `VITE_AUTH_REDIRECT_URI` | No | `${window.location.origin}/auth/callback` | Explicit OIDC callback URL |
| `VITE_AUTH_POST_LOGOUT_REDIRECT_URI` | No | `${window.location.origin}/login` | Redirect URI after RP-initiated logout |
| `VITE_AUTH_SCOPE` | No | `openid profile email offline_access` | Requested OIDC scopes |

---

## 2. Solutioneers Auth Service Client Registration

Register `tele-core-web` in Solutioneers Auth Service (`https://auth.solutioneers.in`) as a **public PKCE SPA client**:
- **Application slug:** `tele-core`
- **Client ID:** `tele-core-web` (`token_endpoint_auth_method: none`, PKCE `S256` required)
- **Grant types:** `authorization_code`, `refresh_token`
- **Redirect URIs:** `https://teleai.solutioneers.in/auth/callback`, `http://localhost:5173/auth/callback`
- **Post-logout Redirect URIs:** `https://teleai.solutioneers.in/login`, `http://localhost:5173/login`
- **Allowed Origins:** `https://teleai.solutioneers.in`, `http://localhost:5173`
- **Allowed Audience / Resource:** `https://api.tele-core.solutioneers.internal`
- **User Permissions:** `telecore:calls.read`, `telecore:calls.write`

---

## 3. SPA Routing & Deployment

- Build output directory: `build/` (`npm run build`).
- [vercel.json](../vercel.json) rewrites all routes (`/(.*)`) to `/index.html` so `/auth/callback`, `/dashboard`, `/agents`, `/privacy`, and `/terms` resolve cleanly on direct navigation.
- Ensure `https://teleai.solutioneers.in` is added to the backend `CORS_ALLOWED_ORIGINS` exact origin list.

- Cloudflare Pages: publish `build/` with no top-level `404.html` so Pages uses its native SPA fallback. Existing static assets resolve directly and unknown client routes are handled by React Router. Do not reintroduce the former GitHub Pages JavaScript redirect shim: verify direct `/login`, `/auth/callback` and `/dashboard` return the application shell with HTTP 200, preserving the original path and query.
