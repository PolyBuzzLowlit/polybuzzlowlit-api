import { z } from "zod";
import { badRequest, json, notFound, options, readJson, requireUserId, unauthorized } from "@/lib/http";
import { db, ensureProfile, touch } from "@/lib/store";

export const runtime = "nodejs";

export function OPTIONS() {
  return options();
}

const schema = z.object({
  showId: z.string().min(1),
  status: z.enum(["going", "interested", "none"]),
});

export async function POST(req: Request) {
  const userId = requireUserId(req);
  if (!userId) return unauthorized();
  const body = await readJson<unknown>(req);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return badRequest("showId and status required");
  const show = db().shows.get(parsed.data.showId);
  if (!show) return notFound("Show not found");
  const profile = ensureProfile(userId);
  const prev = profile.rsvp[parsed.data.showId];
  if (prev === "going" && parsed.data.status !== "going") show.going = Math.max(0, show.going - 1);
  if (prev !== "going" && parsed.data.status === "going") show.going += 1;
  if (parsed.data.status === "none") delete profile.rsvp[parsed.data.showId];
  else profile.rsvp[parsed.data.showId] = parsed.data.status;
  touch(profile);
  return json({ showId: show.id, status: parsed.data.status, going: show.going });
}
