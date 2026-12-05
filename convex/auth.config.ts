import type { AuthConfig } from "convex/server";
import { env } from "./_generated/server";

// An absent provider deliberately leaves privileged operations unavailable.
const issuer = env.USER_AUTH_ISSUER;
const audience = env.USER_AUTH_AUDIENCE;
export default {
  providers: issuer && audience ? [{ domain: issuer, applicationID: audience }] : [],
} satisfies AuthConfig;
