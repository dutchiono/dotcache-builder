import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  builderSessions: defineTable({
    userKey: v.string(),
    chatId: v.number(),
    phase: v.number(),
    activeJobId: v.optional(v.string()),
    pipelineRunId: v.optional(v.string()),
    awaitingInput: v.optional(v.boolean()),
    inputPrompt: v.optional(v.string()),
    progressChatId: v.optional(v.number()),
    progressMessageId: v.optional(v.number()),
    updatedAt: v.number(),
  })
    .index("by_user_key", ["userKey"])
    .index("by_chat", ["chatId"]),

  builderJobs: defineTable({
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
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_public_id", ["publicId"])
    .index("by_creator", ["creatorKey"]),

  builderRuns: defineTable({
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
    startedAt: v.number(),
    completedAt: v.optional(v.number()),
    updatedAt: v.number(),
  })
    .index("by_run_id", ["runId"])
    .index("by_job", ["jobPublicId"]),
});
