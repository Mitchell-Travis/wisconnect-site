# WisConnect hosting plan and release checklist

Updated 4 December 2026. Mitchell confirmed the launch domain is **wisconnect.coop**, registered through **Encirca**, and the release must include the website, backend, forms, accounts and dashboard. Domain setup follows verified hosting; tell Mitchell when the exact DNS records are ready.

## Agreed services

| Service | Purpose | Decision |
| --- | --- | --- |
| Railway Pro | Website, FastAPI and PostgreSQL | Existing account; use it. Pro has a $20 monthly minimum including $20 usage; excess usage is additional. |
| Cloudflare Free | DNS, CDN and HTTPS edge | Prepare after hosting verification; no paid Images, Stream or R2 needed for current repository assets. |
| Resend Free | Transactional email | Verify a sending domain and configure a sending-only key. Keep human mailboxes with their current provider. |
| Encirca | `wisconnect.coop` registration and current domain management | Keep registration; inventory DNS before any nameserver change. |
| GitHub | Source and CI checks | Existing repository and Actions; publish a reviewed release. |

Defer paid monitoring/review products, object storage, more replicas and workers until needed. Redis already exists in Railway but the current application does not use it; no deletion is authorized by this plan. Confirm an alert recipient and establish external uptime/error alerts before launch.

The code still uses **hello@wisconnect.co** for public contact and incoming inquiry notices. The domain correction does not establish a new mailbox: confirm the working inbox before live notifications, and change it only with that confirmation.

## Verified Railway inventory

Project: [honest-communication](https://railway.com/project/e093ac8d-c0d6-4bc4-8ded-a951b76b6e13), in Elizabeth Carter's Projects. Production environment: `05567aa8-da1a-40b1-b192-8bd89204f34e`.

- Website service `wisconnect-site`: `def49063-18b9-42ab-b23b-af1a336d22af`. Existing successful static Caddy deployment from `main`, commit `ba95f063f8e6b49133f79abb6d0327a73079e883`; no public/custom domain was present at inspection.
- PostgreSQL: `3faae1f6-15d1-4d68-969f-885414cd9d18`, PostgreSQL 18 in `iad`, persistent volume, private endpoint, no public TCP proxy. Zero backups and no schedules at inspection. Contents and migration state have not been inspected.
- Redis is running. Leave it intact.
- New API service `api`: `abdb1e6a-6a15-4353-8309-922cc0eb5919`, staged only.
- No separate staging environment exists yet. The separate WISCONNECT workspace is empty. The other project, `motivated-perception`, has unrelated pending work; leave it intact.

Production patch `6e2eabf0-3711-4ba3-af1e-3a88fa870259` holds the website/API preparation. **It has not been applied.** Both services have a pinned source revision from [draft PR #2](https://github.com/Mitchell-Travis/wisconnect-site/pull/2) staged; update both pins together after any code revision. Verified email sender/key and the launch checks below are still missing. Do not accept it as a complete deployment yet.

## Implemented locally

- `npm run build:hosting` produces a Node server build at the domain root, even under GitHub Actions. `npm start` runs the hosted server on the platform's port. The default `npm run build` retains the static export/Pages behavior.
- Hosted clients activate only at the exact configured `NEXT_PUBLIC_APP_ORIGIN`. Startup verifies that runtime origin matches the compiled build. Changing between a staging URL and the final domain requires rebuilding.
- Browser API requests stay on the website origin. The Node gateway forwards `/auth/*` and `/_api/*` to the private API, adds a private shared secret, validates the host and write origin, bounds request bodies, and overwrites client-address assertions using Railway's `X-Real-IP` header. Do not expose this gateway behind an untrusted proxy that preserves visitor-supplied `X-Real-IP` values.
- FastAPI hosted mode rejects local pilot flags, requires HTTPS origin and explicit database/mail configuration, restricts hosts, requires the gateway secret, and preserves CSRF, shared database rate limits, roles, request-size limits and private response headers. Uvicorn must use `--no-proxy-headers`.
- Hosted sessions use Secure/HttpOnly/SameSite cookies scoped to `/auth`. Local pilot cookies and LAN safeguards remain separate.
- Contact notices, invitations, recovery and newsletter confirmation use the shared certificate-verified SMTP transport in hosted mode. The local test inbox remains the local default. SMTP acceptance is not a claim of mailbox delivery.
- Hosting UI removes local-inbox instructions. Join submissions save an introduction and receipt; they do not grant an account, approve membership or send an acknowledgment email.
- `backend/Dockerfile` installs hash-locked Python dependencies, runs as a non-root user and binds the API to IPv6 for Railway private networking. `.dockerignore` restricts its build context to backend files.
- Secret environment files are ignored; `.env.hosting.example` documents service-specific settings without credentials.

## Staged settings

| Setting | Website | API |
| --- | --- | --- |
| Root | `/` | `/` |
| Build | `npm run build:hosting` | `backend/Dockerfile` |
| Start | `npm start` | Docker CMD: uvicorn, `--host ::`, `--no-proxy-headers`, no access log |
| Port | 8080 | 8000 |
| Health check | `/healthz` (process check) | `/health` (database connection check) |
| Startup timeout | 120 seconds | 120 seconds |
| Restart | On failure, maximum 3 retries | On failure, maximum 3 retries |
| Before deployment | None | `python -m backend.hosting_preflight --migrate` |
| Public origin | `NEXT_PUBLIC_APP_ORIGIN=https://wisconnect.coop` | `WISCONNECT_PUBLIC_ORIGIN=https://wisconnect.coop` |
| API connection | `http://api.railway.internal:8000` | Private hostname `api.railway.internal` |
| Database | None | Railway reference to `Postgres.DATABASE_URL` |

A random gateway secret is staged on the API; the website references it through Railway. Do not regenerate it just because its value is redacted. The API's Resend host, TLS port/security and username are staged. **`WISCONNECT_SMTP_PASSWORD` and `WISCONNECT_MAIL_FROM` are still missing.** Add the key privately in Railway after sender verification; never put it in chat, source control or a `NEXT_PUBLIC_*` variable.

## Verification completed

- All 13 existing backend/security suites passed in disposable PostgreSQL 17 schemas with captured local mail.
- New hosted checks passed for invalid-configuration refusal, gateway/host/origin boundaries, Secure cookies, login/logout, durable/idempotent intake and request-size limits. Shared SMTP sender/TLS configuration was tested with a mocked transport; no real email was sent.
- Gateway checks passed for client-IP/secret isolation, body limits, routing, cookies, invalid hosts/origins and blocked redirects.
- The built Next server, private gateway, FastAPI and disposable database passed an end-to-end login/session/form/logout check using simulated Railway edge headers. This was local HTTP testing, not a live TLS or mailbox-delivery check.
- Hosted build with `https://wisconnect.coop`, TypeScript and the existing GitHub Pages export passed. CI now includes the hosted checks and uses PostgreSQL 18 to match Railway; the hosted CI/container run remains to be verified.
- Docker is not installed locally; the backend CI job now builds the API image after its regression checks. Live networking/runtime verification remains separate.

The existing local database references `0014_application_acknowledgments`, absent from this checkout (whose head is `0013_official_business_websites`). Local startup's migration command refused to continue; no revision was reset or stamped. A private backup was saved at `.local/backups/20261204T222352113045Z.dump`. Tests used their own schemas. Resolve the missing migration source before using that local database as a deployment/import source; do not copy local records to Railway as a workaround.

## Remaining launch work

1. Publish the matching source on `codex/hosting-production-preparation` and pass hosted CI, including PostgreSQL 18. Review the deployment code and remaining administrator MFA/protection requirements before exposing accounts.
2. Inspect the hosted database's schema/revision without changing records. Establish a separate staging environment/database using synthetic records. Verify container startup, migrations and private networking there.
3. Verify Resend's sending domain, select the approved sender and privately add the sending-only key. Confirm the existing inquiry recipient. Authorize and test actual delivery to an owned inbox, including failure behavior; no team messages are part of preparation.
4. Set daily and weekly PostgreSQL backups, confirm retention and perform an isolated restore drill. The Railway schedule tool explicitly requires approval. Do not restore over the production database as a test.
5. Set up the first administrator interactively in the hosted API environment using `python -m backend.bootstrap_admin`; the user enters their own password. No default credentials, reused local records or inferred membership decisions.
6. Coordinate source and staged settings in one release. Avoid pushing these scripts to an auto-deploying `main` with old static build settings: prepare a pinned review revision or pause automatic deployments first. Review **all** staged changes before accepting the environment patch.
7. Verify the live staging website and account/form flows: mobile/desktop navigation, direct links, assets, 404s, login/logout, cookie security, permissions, invitations/recovery, Contact/Join receipts, newsletter confirmation/unsubscribe and email failures. Verify account/API responses are not cached. The health checks do not replace external uptime monitoring.
8. When hosting is verified, tell Mitchell the Encirca domain setup is ready. Inventory the entire DNS zone and DNSSEC first. Attach `wisconnect.coop` to Railway and use its exact CNAME/TXT verification records; record current website values for rollback. Redirect `www` to the canonical apex domain if used. Copy MX/SPF/DKIM/DMARC before moving nameservers to Cloudflare, and preserve the mailbox service. No DNS changes have been made.
9. Check final HTTPS and Cloudflare behavior, caching only public static assets. Bypass API/account paths, cookies, authentication and private responses; avoid a blanket cache-everything rule. Keep existing Pages publication as a public-site fallback. Reverting application code does not roll back database writes.

## Access checkpoint

Railway tools are connected and working. Mitchell confirmed Resend and Cloudflare accounts exist; their tabs and an Encirca tab were visible. Browser attachment failed with: “Browser attachment requires a network policy. Update the Codex desktop app to the latest version and retry.” No Resend, Cloudflare or Encirca settings were changed. Restore browser access or complete the private sender/key/DNS steps manually; do not claim these services are connected merely because their accounts exist.

## Provider references

- [Railway pricing](https://railway.com/pricing), [Next.js deployment](https://railway.com/guides/nextjs), [health checks](https://docs.railway.com/deployments/healthchecks), [private networking](https://docs.railway.com/networking/private-networking), [edge headers](https://docs.railway.com/networking/public-networking/specs-and-limits), [backups](https://docs.railway.com/volumes/backups)
- [Resend SMTP](https://resend.com/docs/send-with-smtp) and [domain verification](https://resend.com/docs/dashboard/domains/introduction)
- [Cloudflare DNS setup](https://developers.cloudflare.com/dns/zone-setups/full-setup/setup/) and [Railway custom domains](https://docs.railway.com/networking/domains/working-with-domains)

Railway currently deprecates `railway.json`/`railway.toml` configuration with legacy support ending 1 January 2027. This preparation uses explicit service settings; see the [configuration reference](https://docs.railway.com/config-as-code/reference).
