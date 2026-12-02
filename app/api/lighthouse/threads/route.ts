import { z } from "zod";
import { badRequest, json, options, readJson, requireUserId, unauthorized } from "@/lib/http";
import { companionReply, db, ensureProfile, randomUUID } from "@/lib/store";

export const runtime = "nodejs";

export function OPTIONS() {
  return options();
}

export function GET(req: Request) {
  const userId = requireUserId(req);
  if (!userId) return unauthorized();
  ensureProfile(userId);
  const threads = [...db().threads.values()]
    .filter((t) => t.userId === userId)
    .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));
  return json({ threads });
}

const schema = z.object({ title: z.string().min(1).max(80).default("New thread") });

export async function POST(req: Request) {
  const userId = requireUserId(req);
  if (!userId) return unauthorized();
  ensureProfile(userId);
  const body = await readJson<unknown>(req);
  const parsed = schema.safeParse(body ?? {});
  if (!parsed.success) return badRequest("Invalid title");
  const id = randomUUID();
  const now = new Date().toISOString();
  const thread = { id, userId, title: parsed.data.title, updatedAt: now };
  db().threads.set(id, thread);
  db().messages.set(id, [
    {
      id: randomUUID(),
      threadId: id,
      role: "companion",
      text: companionReply("hello"),
      createdAt: now,
    },
  ]);
  return json({ thread }, 201);
}
