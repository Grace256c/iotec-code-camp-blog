import { internalQuery } from "./_generated/server";
import { v } from "convex/values";
import schema from "./schema";

export const get = internalQuery({
  args: {}, returns: v.array(schema.doc("tasks")),
  handler: async ctx => ctx.db.query("tasks").take(100),
});
