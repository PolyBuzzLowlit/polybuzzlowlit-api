import { z } from "zod";
import { badRequest, json, options, readJson, requireUserId, unauthorized } from "@/lib/http";
import { db, ensureProfile, randomUUID } from "@/lib/store";

export const runtime = "nodejs";

export function OPTIONS() {
  return options();
}

export function GET() {
  return json({ tips: db().tips.slice().reverse().slice(0, 100) });
}

const schema = z.object({
  headliner: z.string().min(1),
  city: z.string().min(1),
  showType: z.string().min(1),
  venue: z.string().default(""),
  note: z.string().default(""),
});

export async function POST(req: Request) {
  const userId = requireUserId(req);
  if (!userId) return unauthorized();
  ensureProfile(userId);
  const body = await readJson<unknown>(req);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return badRequest("Invalid tip");
  const dayStart = new Date();
  dayStart.setHours(0, 0, 0, 0);
  const todayCount = db().tips.filter(
    (t) => t.userId === userId && Date.parse(t.createdAt) >= dayStart.getTime()
  ).length;
  if (todayCount >= 3) return json({ error: "Tip rate limit: max 3 per day" }, 429);
  const tip = {
    id: randomUUID(),
    userId,
    ...parsed.data,
    createdAt: new Date().toISOString(),
  };
  db().tips.push(tip);
  return json({ tip }, 201);
}
