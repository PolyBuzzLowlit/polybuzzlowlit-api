import { z } from "zod";
import { badRequest, json, options, readJson, requireUserId, unauthorized } from "@/lib/http";
import { db, ensureProfile, randomUUID, recomputeFlares, touch } from "@/lib/store";

export const runtime = "nodejs";

export function OPTIONS() {
  return options();
}

export function GET(req: Request) {
  const userId = requireUserId(req);
  if (!userId) return unauthorized();
  const balance = recomputeFlares(userId);
  const ledger = db().ledger.filter((e) => e.userId === userId).slice(-50).reverse();
  return json({ balance, ledger });
}

const creditSchema = z.object({
  amount: z.number().int().positive(),
  reason: z.string().min(1),
  transactionKey: z.string().min(1),
});

const spendSchema = z.object({
  amount: z.number().int().positive(),
  reason: z.string().min(1),
});

export async function POST(req: Request) {
  const userId = requireUserId(req);
  if (!userId) return unauthorized();
  const url = new URL(req.url);
  const action = url.searchParams.get("action") ?? "credit";
  const body = await readJson<unknown>(req);
  ensureProfile(userId);

  if (action === "spend") {
    const parsed = spendSchema.safeParse(body);
    if (!parsed.success) return badRequest("amount and reason required");
    const balance = recomputeFlares(userId);
    if (balance < parsed.data.amount) return json({ error: "Insufficient Flares", balance }, 402);
    db().ledger.push({
      id: randomUUID(),
      userId,
      amount: -parsed.data.amount,
      reason: parsed.data.reason,
      transactionKey: null,
      createdAt: new Date().toISOString(),
    });
    return json({ balance: recomputeFlares(userId) });
  }

  const parsed = creditSchema.safeParse(body);
  if (!parsed.success) return badRequest("amount, reason, transactionKey required");
  if (db().creditedTx.has(parsed.data.transactionKey)) {
    return json({ balance: recomputeFlares(userId), deduped: true });
  }
  db().creditedTx.add(parsed.data.transactionKey);
  db().ledger.push({
    id: randomUUID(),
    userId,
    amount: parsed.data.amount,
    reason: parsed.data.reason,
    transactionKey: parsed.data.transactionKey,
    createdAt: new Date().toISOString(),
  });
  touch(ensureProfile(userId));
  return json({ balance: recomputeFlares(userId), deduped: false });
}
