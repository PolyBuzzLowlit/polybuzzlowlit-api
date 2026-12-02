import { z } from "zod";
import { badRequest, json, notFound, options, readJson, requireUserId, unauthorized } from "@/lib/http";
import { db, ensureProfile, randomUUID, recomputeFlares } from "@/lib/store";

export const runtime = "nodejs";

export function OPTIONS() {
  return options();
}

const schema = z.object({
  showId: z.string().min(1),
  hours: z.union([z.literal(24), z.literal(72)]),
});

export async function POST(req: Request) {
  const userId = requireUserId(req);
  if (!userId) return unauthorized();
  const body = await readJson<unknown>(req);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return badRequest("showId and hours (24|72) required");
  const show = db().shows.get(parsed.data.showId);
  if (!show) return notFound("Show not found");
  ensureProfile(userId);
  const cost = parsed.data.hours === 24 ? 6 : 14;
  const balance = recomputeFlares(userId);
  if (balance < cost) return json({ error: "Insufficient Flares", balance, needed: cost }, 402);
  db().ledger.push({
    id: randomUUID(),
    userId,
    amount: -cost,
    reason: `Boost ${parsed.data.hours}h`,
    transactionKey: null,
    createdAt: new Date().toISOString(),
  });
  const until = new Date(Date.now() + parsed.data.hours * 3600_000).toISOString();
  db().boostUntil.set(show.id, until);
  show.promoted = true;
  return json({ showId: show.id, boostUntil: until, balance: recomputeFlares(userId) });
}
