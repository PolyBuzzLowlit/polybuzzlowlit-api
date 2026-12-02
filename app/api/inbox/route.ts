import { json, options, requireUserId, unauthorized } from "@/lib/http";
import { db, ensureProfile } from "@/lib/store";

export const runtime = "nodejs";

export function OPTIONS() {
  return options();
}

export function GET(req: Request) {
  const userId = requireUserId(req);
  if (!userId) return unauthorized();
  ensureProfile(userId);
  const items = db().inbox.filter((i) => i.userId === userId).slice().reverse();
  return json({ inbox: items });
}
