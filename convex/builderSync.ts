import { v } from "convex/values";
import { httpAction, internalMutation } from "./_generated/server";
import { internal } from "./_generated/api";

function syncSecret() {
  return process.env.BUILDER_SYNC_SECRET?.trim();
}

function assertSyncSecret(provided: string | undefined) {
  const expected = syncSecret();
  if (!expected || provided !== expected) {
    throw new Error("Unauthorized sync request.");
  }
}

export const applySync = internalMutation({
  args: {
    session: v.optional(
      v.object({
        userKey: v.string(),
        chatId: v.number(),
        phase: v.number(),
        activeJobId: v.optional(v.string()),
        pipelineRunId: v.optional(v.string()),
        awaitingInput: v.optional(v.boolean()),
        inputPrompt: v.optional(v.string()),
        progressChatId: v.optional(v.number()),
        progressMessageId: v.optional(v.number()),
      }),
    ),
    job: v.optional(
      v.object({
        publicId: v.string(),
        creatorKey: v.string(),
        name: v.string(),
        description: v.string(),
        language: v.string(),
        framework: v.string(),
        status: v.union(
          v.literal("idea"),
          v.literal("running"),
          v.literal("awaiting_input"),
          v.literal("ready"),
          v.literal("failed"),
          v.literal("deployed"),
        ),
        features: v.optional(v.array(v.string())),
        externalApis: v.optional(v.array(v.string())),
        workspaceRef: v.optional(v.string()),
        error: v.optional(v.string()),
      }),
    ),
    run: v.optional(
      v.object({
        runId: v.string(),
        jobPublicId: v.string(),
        currentPhase: v.number(),
        phaseName: v.string(),
        status: v.union(
          v.literal("running"),
          v.literal("awaiting_input"),
          v.literal("completed"),
          v.literal("failed"),
        ),
        activityLog: v.array(v.string()),
        pendingInputPrompt: v.optional(v.string()),
        error: v.optional(v.string()),
        completedAt: v.optional(v.number()),
      }),
    ),
    progressLine: v.optional(v.string()),
  },
  handler: async (ctx, { session, job, run, progressLine }) => {
    const now = Date.now();

    if (session) {
      const existing = await ctx.db
        .query("builderSessions")
        .withIndex("by_user_key", (q) => q.eq("userKey", session.userKey))
        .first();
      if (existing) {
        await ctx.db.patch(existing._id, { ...session, updatedAt: now });
      } else {
        await ctx.db.insert("builderSessions", { ...session, updatedAt: now });
      }
    }

    if (job) {
      const existing = await ctx.db
        .query("builderJobs")
        .withIndex("by_public_id", (q) => q.eq("publicId", job.publicId))
        .first();
      if (existing) {
        await ctx.db.patch(existing._id, { ...job, updatedAt: now });
      } else {
        await ctx.db.insert("builderJobs", {
          ...job,
          createdAt: now,
          updatedAt: now,
        });
      }
    }

    if (run) {
      const existing = await ctx.db
        .query("builderRuns")
        .withIndex("by_run_id", (q) => q.eq("runId", run.runId))
        .first();
      const payload = {
        ...run,
        updatedAt: now,
        startedAt: existing?.startedAt ?? now,
        activityLog:
          progressLine && !run.activityLog.includes(progressLine)
            ? [...run.activityLog, progressLine].slice(-40)
            : run.activityLog,
      };
      if (existing) {
        await ctx.db.patch(existing._id, payload);
      } else {
        await ctx.db.insert("builderRuns", payload);
      }
    }
  },
});

export const syncHttp = httpAction(async (ctx, request) => {
  if (request.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  let body: {
    secret?: string;
    session?: unknown;
    job?: unknown;
    run?: unknown;
    progressLine?: string;
  };
  try {
    body = await request.json();
  } catch {
    return new Response("Invalid JSON", { status: 400 });
  }

  try {
    assertSyncSecret(body.secret);
  } catch {
    return new Response("Unauthorized", { status: 401 });
  }

  await ctx.runMutation(internal.builderSync.applySync, {
    session: body.session as never,
    job: body.job as never,
    run: body.run as never,
    progressLine: body.progressLine,
  });

  return Response.json({ ok: true });
});
