import { json, notFound, options } from "@/lib/http";
import { db } from "@/lib/store";
import { showPhase } from "@/lib/seed";

export const runtime = "nodejs";

export function OPTIONS() {
  return options();
}

export function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  return ctx.params.then(({ id }) => {
    const show = db().shows.get(id);
    if (!show) return notFound("Show not found");
    const boostUntil = db().boostUntil.get(id) ?? null;
    return json({ show, phase: showPhase(show), boostUntil, serverTime: new Date().toISOString() });
  });
}
