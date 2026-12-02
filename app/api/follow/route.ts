import { z } from "zod";
import { badRequest, json, options, readJson, requireUserId, unauthorized } from "@/lib/http";
import { ensureProfile, touch } from "@/lib/store";

export const runtime = "nodejs";

export function OPTIONS() {
  return options();
}

const schema = z.object({
  kind: z.enum(["band", "venue", "user"]),
  name: z.string().min(1),
  follow: z.boolean(),
});

export async function POST(req: Request) {
  const userId = requireUserId(req);
  if (!userId) return unauthorized();
  const body = await readJson<unknown>(req);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return badRequest("kind, name, follow required");
  const profile = ensureProfile(userId);
  const key = parsed.data.kind === "band" ? "followedBands" : parsed.data.kind === "venue" ? "followedVenues" : "followedUsers";
  const list = new Set(profile[key]);
  if (parsed.data.follow) list.add(parsed.data.name);
  else list.delete(parsed.data.name);
  profile[key] = [...list];
  touch(profile);
  return json({ profile });
}
