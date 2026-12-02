import { z } from "zod";
import { badRequest, json, notFound, options, readJson, requireUserId, unauthorized } from "@/lib/http";
import { companionReply, db, ensureProfile, randomUUID } from "@/lib/store";

export const runtime = "nodejs";

export function OPTIONS() {
  return options();
}

export function GET(req: Request) {
  const userId = requireUserId(req);
  if (!userId) return unauthorized();
  const threadId = new URL(req.url).searchParams.get("threadId");
  if (!threadId) return badRequest("threadId required");
  const thread = db().threads.get(threadId);
  if (!thread || thread.userId !== userId) return notFound("Thread not found");
  return json({ messages: db().messages.get(threadId) ?? [] });
}

const schema = z.object({
  threadId: z.string().min(1),
  text: z.string().min(1).max(2000),
});

export async function POST(req: Request) {
  const userId = requireUserId(req);
  if (!userId) return unauthorized();
  ensureProfile(userId);
  const body = await readJson<unknown>(req);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return badRequest("threadId and text required");
  const thread = db().threads.get(parsed.data.threadId);
  if (!thread || thread.userId !== userId) return notFound("Thread not found");
  const now = new Date().toISOString();
  const userMsg = {
    id: randomUUID(),
    threadId: thread.id,
    role: "user" as const,
    text: parsed.data.text,
    createdAt: now,
  };
  const botMsg = {
    id: randomUUID(),
    threadId: thread.id,
    role: "companion" as const,
    text: companionReply(parsed.data.text),
    createdAt: new Date().toISOString(),
  };
  const list = db().messages.get(thread.id) ?? [];
  list.push(userMsg, botMsg);
  db().messages.set(thread.id, list);
  thread.updatedAt = botMsg.createdAt;
  return json({ messages: [userMsg, botMsg] }, 201);
}
