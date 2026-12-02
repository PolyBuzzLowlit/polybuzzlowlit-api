import { z } from "zod";
import { badRequest, json, options, readJson } from "@/lib/http";
import { ensureProfile, randomUUID } from "@/lib/store";

export const runtime = "nodejs";

export function OPTIONS() {
  return options();
}

const schema = z.object({
  /** Placeholder until Sign in with Apple identityToken verification is wired. */
  appleUserId: z.string().min(1).optional(),
  displayName: z.string().optional(),
});

export async function POST(req: Request) {
  const body = await readJson<unknown>(req);
  const parsed = schema.safeParse(body ?? {});
  if (!parsed.success) return badRequest("Invalid body");
  const userId = parsed.data.appleUserId ?? `user_${randomUUID().slice(0, 8)}`;
  const profile = ensureProfile(userId);
  if (parsed.data.displayName) profile.displayName = parsed.data.displayName;
  return json({
    userId,
    token: userId,
    profile,
    note: "Send Authorization: Bearer <token> or X-User-Id on subsequent requests. Apple JWT verification comes next.",
  });
}
