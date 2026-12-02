import { z } from "zod";
import { badRequest, json, options, readJson, requireUserId, unauthorized } from "@/lib/http";
import { db, ensureProfile, randomUUID, touch } from "@/lib/store";
import { listShows } from "@/lib/store";
import type { Show } from "@/lib/types";

export const runtime = "nodejs";

export function OPTIONS() {
  return options();
}

export function GET(req: Request) {
  const url = new URL(req.url);
  const city = url.searchParams.get("city") ?? undefined;
  const genres = url.searchParams.get("genres")?.split(",").map((s) => s.trim()).filter(Boolean);
  return json(listShows({ city, genres }));
}

const postSchema = z.object({
  headliner: z.string().min(1),
  city: z.string().min(1),
  showType: z.string().min(1),
  venue: z.string().min(1),
  age: z.string().default("18+"),
  genres: z.array(z.string()).default([]),
  lineup: z.array(z.string()).min(1),
  startsAt: z.string(),
  doorsAt: z.string().optional(),
  endsAt: z.string().optional(),
  entryNote: z.string().optional(),
  ticketURL: z.string().optional(),
  poster: z.string().optional(),
});

export async function POST(req: Request) {
  const userId = requireUserId(req);
  if (!userId) return unauthorized();
  const body = await readJson<unknown>(req);
  const parsed = postSchema.safeParse(body);
  if (!parsed.success) return badRequest(parsed.error.issues[0]?.message ?? "Invalid body");
  ensureProfile(userId);
  const start = Date.parse(parsed.data.startsAt);
  if (Number.isNaN(start)) return badRequest("startsAt must be ISO date");
  const doorsAt = parsed.data.doorsAt ?? new Date(start - 30 * 60_000).toISOString();
  const endsAt = parsed.data.endsAt ?? new Date(start + 4 * 3600_000).toISOString();
  const show: Show = {
    id: randomUUID(),
    headliner: parsed.data.headliner,
    city: parsed.data.city,
    showType: parsed.data.showType,
    genres: parsed.data.genres,
    promoted: false,
    venue: parsed.data.venue,
    age: parsed.data.age,
    going: 0,
    friendIds: [],
    poster: parsed.data.poster ?? "poster-velvet-static",
    band: parsed.data.headliner,
    entryNote: parsed.data.entryNote ?? "",
    ticketURL: parsed.data.ticketURL ?? "",
    lineup: parsed.data.lineup,
    dayOffset: 0,
    doorsAt,
    startsAt: new Date(start).toISOString(),
    endsAt,
    isUserOwned: true,
  };
  db().shows.set(show.id, show);
  const inbox = {
    id: randomUUID(),
    userId,
    title: "Show published",
    body: `${show.headliner} is live on Tonight.`,
    action: "show",
    target: show.id,
    createdAt: new Date().toISOString(),
    read: false,
  };
  db().inbox.push(inbox);
  touch(ensureProfile(userId));
  return json({ show }, 201);
}
