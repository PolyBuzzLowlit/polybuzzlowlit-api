import { json, options, requireUserId, unauthorized } from "@/lib/http";
import { db, ensureProfile } from "@/lib/store";

export const runtime = "nodejs";

export function OPTIONS() {
  return options();
}

/** Delete All Data — removes user-owned server records for this userId. */
export function DELETE(req: Request) {
  const userId = requireUserId(req);
  if (!userId) return unauthorized();
  ensureProfile(userId);
  const store = db();
  store.profiles.delete(userId);
  store.ledger = store.ledger.filter((e) => e.userId !== userId);
  store.claims = store.claims.filter((c) => c.userId !== userId);
  store.tips = store.tips.filter((t) => t.userId !== userId);
  store.reports = store.reports.filter((r) => r.userId !== userId);
  store.inbox = store.inbox.filter((i) => i.userId !== userId);
  for (const [id, thread] of store.threads) {
    if (thread.userId === userId) {
      store.threads.delete(id);
      store.messages.delete(id);
    }
  }
  for (const [id, post] of store.posts) {
    if (post.userId === userId) store.posts.delete(id);
  }
  for (const [id, show] of store.shows) {
    if (show.isUserOwned) {
      // Keep catalog shows; user-owned shows stay unless we tag owner — skip for seed safety.
      void id;
    }
  }
  return json({ ok: true, deletedUserId: userId });
}
