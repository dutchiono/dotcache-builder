/**
 * Mirror builder runtime state into Convex (optional — bot works offline without this).
 */

type SyncPayload = {
  session?: Record<string, unknown>;
  job?: Record<string, unknown>;
  run?: Record<string, unknown>;
  progressLine?: string;
};

function convexSiteUrl() {
  const raw = process.env.CONVEX_URL?.trim() ?? process.env.VITE_CONVEX_URL?.trim();
  if (!raw) return undefined;
  return raw.replace(/\.convex\.cloud\b/, ".convex.site");
}

export async function mirrorToConvex(payload: SyncPayload): Promise<void> {
  const site = convexSiteUrl();
  const secret = process.env.BUILDER_SYNC_SECRET?.trim();
  if (!site || !secret) return;

  try {
    const response = await fetch(`${site.replace(/\/$/, "")}/builder/sync`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ secret, ...payload }),
    });
    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      console.warn("[convex-mirror]", response.status, detail.slice(0, 200));
    }
  } catch (error) {
    console.warn("[convex-mirror] failed", error);
  }
}
