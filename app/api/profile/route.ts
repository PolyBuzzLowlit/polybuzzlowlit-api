import { z } from "zod";
import { badRequest, json, options, readJson, requireUserId, unauthorized } from "@/lib/http";
import { ensureProfile, touch } from "@/lib/store";

export const runtime = "nodejs";

export function OPTIONS() {
  return options();
}

export function GET(req: Request) {
  const userId = requireUserId(req);
  if (!userId) return unauthorized();
  return json({ profile: ensureProfile(userId) });
}

const patchSchema = z.object({
  displayName: z.string().min(1).optional(),
  homeCity: z.string().nullable().optional(),
  genres: z.array(z.string()).optional(),
  agreedToTerms: z.boolean().optional(),
  showRsvpToFriends: z.boolean().optional(),
  neon: z
    .object({
      mode: z.string(),
      style: z.string(),
      fixedHex: z.string(),
    })
    .optional(),
  nightPlans: z.array(z.string()).max(5).optional(),
  plansDone: z.array(z.string()).optional(),
});

export async function PATCH(req: Request) {
  const userId = requireUserId(req);
  if (!userId) return unauthorized();
  const body = await readJson<unknown>(req);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) return badRequest(parsed.error.issues[0]?.message ?? "Invalid body");
  const profile = ensureProfile(userId);
  Object.assign(profile, parsed.data);
  touch(profile);
  return json({ profile });
}
