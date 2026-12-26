# Owner-only on-demand database recovery (review draft)

Status: **disabled by default; not deployed or configured**. This feature does not create or upgrade a Supabase project and never schedules keep-alive traffic. It uses the existing RVRAI Portfolio project only. A verified Supabase admin session remains mandatory for dashboard access, independent from the wake permission.

## Why a separate owner-device proof is necessary

A paused Supabase Auth instance cannot verify a fresh application login. The owner may explicitly enroll this browser using a separate cryptographically random recovery code. The server stores only a SHA-256 hash of that code, then issues a signed, HttpOnly, Secure, SameSite=Strict, host-only wake cookie, default 14 days and no more than 30 days. This cookie can request status/restore only; it does not grant a Supabase session, an admin role, database data access, or any other control-plane operation. Rotate the recovery-code hash or session-signing key to revoke all enrolled browsers. The browser does not retain the recovery code. If the cookie is absent/expired, the owner must authorize again or restore via the official dashboard.

## Required owner setup (do not store values in Git, browser variables, messages or logs)

First confirm the restored existing Supabase project, its real admin account and `user_roles`/RLS. The current frontend requires the normal build-time **public** `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (public anon/publishable key only, never service role), and `VITE_USE_LOCAL_MOCK` must not be true for real auth. Set these through the existing hosting settings, not in source.

On the existing Netlify project only, after checking the Functions and Blobs plan/quota and that `frontend/netlify/functions` is discovered under its existing base directory, configure the following **Functions scope only**, no `VITE_` prefix:

- `PORTFOLIO_RECOVERY_ENABLED`: keep `false` or absent until owner approval and successful deployment validation.
- `PORTFOLIO_RECOVERY_SCOPED_TOKEN_CONFIRMED`: owner confirms **only** this portfolio project's scoped fine-grained PAT (not a legacy, account-wide token). Set `true` only after checking the exact scope.
- `PORTFOLIO_RECOVERY_MANAGEMENT_TOKEN`: PAT restricted to this project, Project settings read/write. Official restore needs `project_admin_write`; this permission includes other project-control operations, so never disclose it or grant any broader resource scope. Our adapter only calls the fixed project's GET status and POST restore endpoint.
- `PORTFOLIO_RECOVERY_OWNER_CODE_SHA256`: SHA-256 hex digest of a separate randomly generated 32-byte base64url owner code; never reuse Supabase admin or email passwords. Generate/store the code privately in the owner's password manager. Enter the code only in the owner's browser recovery form, not in chat.
- `PORTFOLIO_RECOVERY_SESSION_KEY`: independently generated random 32-byte base64url HMAC signing secret; server only.
- `PORTFOLIO_RECOVERY_SESSION_DAYS`: e.g. `14`, accepted range 1–30.
- `PORTFOLIO_RECOVERY_ORIGIN`: `https://rajvaibhavrai.in` (canonical same-origin only; previews cannot restore).

The handler checks a Functions-only enable switch, secure configuration, exact origin, request method/payload, independently authorized signed owner cookie, and durable Netlify Blobs strong-consistency conditional writes. No store/lease means fail closed. It limits unlock and status requests by fixed bounded window state, uses a 15-minute global restore lease, reads current status again before restoring, and never attempts a restore for unknown status, already active, or already resuming. A billing-required response stops. No token, raw API response, or recovery code is logged. Real Supabase auth and role lookup still run after restoration.

## Official references

- Supabase pause behavior: https://supabase.com/docs/guides/platform/free-project-pausing
- Restore the existing project: https://supabase.com/docs/reference/api/v1-restore-a-project
- Scoped PAT: https://supabase.com/docs/guides/platform/personal-access-tokens
- Netlify Functions configuration: https://docs.netlify.com/build/functions/api/
- Conditional writes/strong consistency: https://docs.netlify.com/build/data-and-storage/netlify-blobs/

Synthetic unit tests cover fixed project scope, unauthenticated requests, tampered/expired/revoked owner cookies, recovery after eight days, durable concurrent restore lease, rate limits and billing-block response. Actual hosting configuration, authenticated owner enrollment and actual management token scope are **not verified**. No real management call is made in these tests.
