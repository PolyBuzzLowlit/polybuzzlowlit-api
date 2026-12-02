import { z } from "zod";
import { badRequest, json, options, readJson, requireUserId, unauthorized } from "@/lib/http";
import { db, ensureProfile, randomUUID, touch } from "@/lib/store";

export const runtime = "nodejs";

export function OPTIONS() {
  return options();
}

export function GET(req: Request) {
  const url = new URL(req.url);
  const showId = url.searchParams.get("showId");
  const userId = requireUserId(req);
  const blocked = userId ? new Set(ensureProfile(userId).blockedUserIds) : new Set<string>();
  let posts = [...db().posts.values()].filter((p) => !blocked.has(p.userId));
  if (showId) posts = posts.filter((p) => p.showId === showId);
  posts.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  const clusters: Record<string, typeof posts> = {};
  for (const p of posts) {
    (clusters[p.showId] ??= []).push(p);
  }
  return json({ posts, clusters, serverTime: new Date().toISOString() });
}

const postSchema = z.object({
  showId: z.string().min(1),
  text: z.string().max(2000).default(""),
  photoUrl: z.string().nullable().optional(),
  voiceUrl: z.string().nullable().optional(),
  stamped: z.boolean().optional(),
  name: z.string().optional(),
});

export async function POST(req: Request) {
  const userId = requireUserId(req);
  if (!userId) return unauthorized();
  const body = await readJson<unknown>(req);
  const parsed = postSchema.safeParse(body);
  if (!parsed.success) return badRequest("Invalid afterglow body");
  const profile = ensureProfile(userId);
  const post = {
    id: randomUUID(),
    showId: parsed.data.showId,
    userId,
    name: parsed.data.name ?? profile.displayName,
    createdAt: new Date().toISOString(),
    text: parsed.data.text,
    photoUrl: parsed.data.photoUrl ?? null,
    voiceUrl: parsed.data.voiceUrl ?? null,
    stamped: parsed.data.stamped ?? false,
    reactions: 0,
  };
  db().posts.set(post.id, post);
  if (post.stamped) profile.stampedShowIds = [...new Set([...profile.stampedShowIds, post.showId])];
  profile.attended[post.showId] = true;
  touch(profile);
  return json({ post }, 201);
}
