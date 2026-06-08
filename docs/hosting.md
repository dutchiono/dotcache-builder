# builder.dotcache.bushleague.xyz

Separate host from production dotcache. Same VPS pattern as cache-bar.

## URLs

| Host | Purpose |
| --- | --- |
| **https://builder.dotcache.bushleague.xyz** | Builder SPA / status UI (when built) |
| **https://&lt;new-convex&gt;.convex.site** | Builder webhooks + HTTP callbacks |

Production stays at **https://dotcache.bushleague.xyz** — different web root, different Convex project.

## Server layout

| Item | Value |
| --- | --- |
| Linux user | `dotcache-builder` (create dedicated; don’t reuse `dotcache`) |
| Web root | `/var/www/dotcache-builder/dist` |
| Nginx template | `self-hosted/nginx/builder.dotcache.bushleague.xyz` |

## TLS

Subdomain under existing dotcache cert (wildcard already on v1 block) **or** dedicated cert:

```bash
sudo certbot --nginx -d builder.dotcache.bushleague.xyz
```

Prefer a **separate server block** (this template) so builder deploys never overwrite dotcache `dist`.

## GitHub Actions secrets (new repo)

Do **not** reuse cache-bar deploy paths. Add to `dotcache-builder` repo only:

| Secret | Example |
| --- | --- |
| `VITE_CONVEX_URL` | New Convex cloud URL |
| `CONVEX_DEPLOY_KEY` | New project deploy key |
| `TELEGRAM_BUILDER_BOT_TOKEN` | `@dotCache_builder_bot` |
| `BUILDER_DEPLOY_USER` | `dotcache-builder` |
| `BUILDER_DEPLOY_PATH` | `/var/www/dotcache-builder` |
| `BUILDER_DEPLOY_SSH_KEY` | Deploy key for builder user |
| `OPENCODE_SERVER_URL` | Worker URL if hosted separately |
| `V1_CAPABILITY_API_URL` | Optional: `https://impartial-herring-497.convex.site` |
| `V1_CAPABILITY_API_TOKEN` | Optional read/propose token |

cache-bar secrets and workflows stay unchanged.

## DNS

Add **A/AAAA** (or CNAME) for `builder.dotcache.bushleague.xyz` → same VPS as dotcache (or a different box if you prefer full hardware isolation later).

## Rollback

```bash
# on server — removes builder site only
sudo rm -rf /var/www/dotcache-builder/dist/*
sudo systemctl reload nginx
```

No command touches `/var/www/dotcache`.
