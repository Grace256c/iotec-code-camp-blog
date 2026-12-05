import { ConvexError } from "convex/values";
import type { QueryCtx, MutationCtx, ActionCtx } from "../_generated/server";
import { env } from "../_generated/server";

/** Roles are resolved from server-managed records, never from a client argument. */
export async function isAdmin(ctx: QueryCtx | MutationCtx): Promise<boolean> {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) return false;
  const user = await ctx.db.query("users")
    .withIndex("by_tokenIdentifier", q => q.eq("tokenIdentifier", identity.tokenIdentifier))
    .unique();
  return user?.role === "admin";
}

export async function requireAdmin(ctx: QueryCtx | MutationCtx): Promise<void> {
  if (!(await isAdmin(ctx))) throw new ConvexError("Administrator access is required.");
}

/** Payments stay off until an operator enables them and configures verified user identity. */
export async function requirePaymentIdentity(ctx: ActionCtx) {
  if (env.IOTEC_PAY_ENABLED !== "true") throw new ConvexError("Payments are not available yet.");
  const identity = await ctx.auth.getUserIdentity();
  if (!identity || !identity.email || identity.emailVerified !== true) {
    throw new ConvexError("Sign in with a verified email address to manage payments.");
  }
  return identity;
}
