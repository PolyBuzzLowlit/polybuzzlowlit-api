import { z } from "zod";
import { badRequest, json, options, readJson, requireUserId, unauthorized } from "@/lib/http";
import { db, ensureProfile, randomUUID, touch } from "@/lib/store";

export const runtime = "nodejs";

export function OPTIONS() {
  return options();
}

const schema = z.object({
  targetType: z.string().min(1),
  targetId: z.string().min(1),
  label: z.string().default(""),
  reason: z.string().default("Other"),
  authorId: z.string().optional(),
  blockAuthor: z.boolean().optional(),
});

export async function POST(req: Request) {
  const userId = requireUserId(req);
  if (!userId) return unauthorized();
  const body = await readJson<unknown>(req);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return badRequest("targetType and targetId required");
  const profile = ensureProfile(userId);
  const ticket = {
    id: randomUUID(),
    userId,
    targetType: parsed.data.targetType,
    targetId: parsed.data.targetId,
    label: parsed.data.label,
    reason: parsed.data.reason,
    createdAt: new Date().toISOString(),
  };
  db().reports.push(ticket);
  if (parsed.data.blockAuthor && parsed.data.authorId) {
    profile.blockedUserIds = [...new Set([...profile.blockedUserIds, parsed.data.authorId])];
    touch(profile);
  }
  return json({
    ticket,
    mailto: `mailto:PolyBuzzLowlit@gmail.com?subject=${encodeURIComponent(`Report ${ticket.id}`)}&body=${encodeURIComponent(
      `Ticket: ${ticket.id}\nType: ${ticket.targetType}\nTarget: ${ticket.targetId}\nReason: ${ticket.reason}\n`
    )}`,
  }, 201);
}
