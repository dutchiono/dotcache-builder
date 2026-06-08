# dotcache-builder

Experimental **builder lane** — Foundry-style interactive Telegram (describe → phased build → artifact). **Does not touch production cache-bar.**

| | **v1 production** | **This repo** |
| --- | --- | --- |
| Folder | `Playground/cache-bar` | `Playground/dotcache-builder` |
| Site | [dotcache.bushleague.xyz](https://dotcache.bushleague.xyz) | [builder.dotcache.bushleague.xyz](https://builder.dotcache.bushleague.xyz) |
| Convex | `impartial-herring-497` | **New project** (you create) |
| Telegram | `@dotCache_bot`, `@dotCache_manager_bot` | `@dotCache_builder_bot` |

## Quick start

```powershell
cd "c:\Users\epj33\Documents\Playground\dotcache-builder"
copy .env.example .env
# BOT_TOKEN from @BotFather (NEW bot — not store/manager)
npm install
```

Terminal 1 — OpenCode:

```powershell
opencode serve --port 4096
```

Terminal 2 — Convex (first time links new project):

```powershell
npm run convex:dev
# set BUILDER_SYNC_SECRET in Convex dashboard + .env
```

Terminal 3 — Bot:

```powershell
npm run dev
```

Message **@dotCache_builder_bot** → `/newbot` → describe your bot.

## Docs

- [docs/hosting.md](./docs/hosting.md) — DNS, nginx, GitHub secrets
- [docs/v1-boundary.md](./docs/v1-boundary.md) — what never crosses to production
- [docs/architecture.md](./docs/architecture.md) — stack overview

Planning docs in **cache-bar** (unchanged): `docs/cache-bar-v2-builder-lane.md`, `docs/foundry-telegram-builder-handoff.md`

## GitHub secrets (builder repo only)

| Secret | Purpose |
| --- | --- |
| `CONVEX_DEPLOY_KEY` | New Convex project |
| `BUILDER_SYNC_SECRET` | Bot → Convex HTTP sync auth |
| `BUILDER_DEPLOY_USER` / `BUILDER_DEPLOY_PATH` / `BUILDER_DEPLOY_SSH_KEY` | Static landing upload |
| `DEPLOY_HOST` | Same VPS as dotcache (optional) |

Bot runtime (`BOT_TOKEN`, OpenCode) runs on your machine or a separate systemd/docker unit — not in cache-bar deploy.

## Kill switch

Stop this repo's deploy + bot process. Production dotcache unchanged.
