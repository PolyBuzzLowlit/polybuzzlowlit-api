import { z } from "zod";
import { badRequest, json, notFound, options, readJson, requireUserId, unauthorized } from "@/lib/http";
import { db, ensureProfile, touch } from "@/lib/store";
import { showPhase } from "@/lib/seed";

export const runtime = "nodejs";

export function OPTIONS() {
  return options();
}

const schema = z.object({ showId: z.string().min(1) });

export async function POST(req: Request) {
  const userId = requireUserId(req);
  if (!userId) return unauthorized();
  const body = await readJson<unknown>(req);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return badRequest("showId required");
  const show = db().shows.get(parsed.data.showId);
  if (!show) return notFound("Show not found");
  if (showPhase(show) !== "during") return badRequest("Check-in is only available during the show");
  const profile = ensureProfile(userId);
  profile.inside[show.id] = true;
  touch(profile);
  return json({ showId: show.id, inside: true });
}
