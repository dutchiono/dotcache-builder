# Architecture

## What we’re copying (UX)

From **bot-foundry**:

- Messenger → core → orchestrator split
- Session phase machine + durable job rows
- **Single Telegram message edited in place** during pipeline
- `/build`, `/status`, recovery after restart

From **cache-bar v1** (read-only / proposals only):

- Proposal-only store boundary (`capabilityProposals`)
- Eliza agent patterns (optional; worker may use OpenCode first)

## Stack (target)

```
Telegram @dotCache_builder_bot
  → Convex (NEW project) webhook
    → builderSessions / builderJobs / builderRuns
    → HTTP start job
      → builder-worker (Node sidecar, bot-foundry fork)
        → progress callbacks → Convex → editMessageText
        → artifact → storage
          → optional POST v1 capabilityProposals
```

## Repo map (this folder, when implemented)

```
dotcache-builder/
  convex/           # new deployment — builder schema only
  worker/           # pipeline orchestrator (from bot-foundry)
  src/              # optional minimal web UI
  self-hosted/nginx/
  docs/
```

## Canonical planning docs (cache-bar)

These stay in cache-bar; this repo implements the split-host version:

- `cache-bar/docs/cache-bar-v2-builder-lane.md`
- `cache-bar/docs/foundry-telegram-builder-handoff.md`

## Convex: two projects

| Project | Owns |
| --- | --- |
| **cache-bar** (existing) | Shop, orders, v1 Telegram, proposals inbox |
| **dotcache-builder** (new) | Builder sessions, runs, worker auth |

Cross-link only via HTTPS + tokens, not shared database.
