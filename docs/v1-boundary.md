# v1 boundary — do not cross without an explicit merge project

Production lives in **cache-bar** only. This repo must not:

- Share Convex deployment with `impartial-herring-497` (use a **new** Convex project)
- Register webhooks on `@dotCache_bot` or `@dotCache_manager_bot`
- Deploy to `/var/www/dotcache` or change `dotcache.bushleague.xyz` nginx
- Write to v1 `products`, `orders`, or `telegramSessions` directly
- Auto-publish catalog or change `STICKER-PACK-001` / live shop data

## Allowed touchpoints (later, optional)

| Integration | Direction | Gate |
| --- | --- | --- |
| **Capability proposals** | builder → v1 HTTP POST | Staff approves in v1 `/app` |
| **Catalog read** | builder → v1 GET `/capabilities/cachebar/v1/catalog` | Read-only |
| **Staff ops** | Same humans, different URL | v1 login unchanged |

## Kill switch

1. Stop `dotcache-builder` GitHub deploy workflow
2. Remove builder Telegram webhook (or revoke bot token)
3. Delete `/var/www/dotcache-builder` on server (optional)

v1 shop, bots, and checkout keep running with zero config changes.

## Promotion (only if v2 wins)

Separate decision: merge code into cache-bar, or keep two repos forever. **Default: keep split** until v2 proves value for months.
