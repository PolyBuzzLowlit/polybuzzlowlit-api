import { z } from "zod";
import { badRequest, json, options, readJson, requireUserId, unauthorized } from "@/lib/http";
import { db, ensureProfile, randomUUID } from "@/lib/store";

export const runtime = "nodejs";

export function OPTIONS() {
  return options();
}

export function GET(req: Request) {
  const userId = requireUserId(req);
  if (!userId) return unauthorized();
  return json({ claims: db().claims.filter((c) => c.userId === userId) });
}

const schema = z.object({
  kind: z.string().min(1),
  targetName: z.string().min(1),
  proofURL: z.string().url().or(z.literal("")),
  note: z.string().default(""),
});

export async function POST(req: Request) {
  const userId = requireUserId(req);
  if (!userId) return unauthorized();
  ensureProfile(userId);
  const body = await readJson<unknown>(req);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return badRequest("kind and targetName required");
  const claim = {
    id: randomUUID(),
    userId,
    kind: parsed.data.kind,
    targetName: parsed.data.targetName,
    proofURL: parsed.data.proofURL,
    note: parsed.data.note,
    status: "pending" as const,
    createdAt: new Date().toISOString(),
  };
  db().claims.push(claim);
  db().inbox.push({
    id: randomUUID(),
    userId,
    title: "Claim received",
    body: `Your ${claim.kind} claim for ${claim.targetName} is pending review.`,
    action: "claim",
    target: claim.id,
    createdAt: claim.createdAt,
    read: false,
  });
  return json({ claim }, 201);
}
