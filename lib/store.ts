import { randomUUID } from "crypto";
import { BANDS, CITIES, GENRES, VENUES, buildShows, buildTrailPosts } from "./seed";
import type {
  ClaimRecord,
  FlareEntry,
  InboxItem,
  LighthouseMessage,
  LighthouseThread,
  Profile,
  ReportTicket,
  Show,
  TipItem,
  TrailPost,
} from "./types";

type Db = {
  shows: Map<string, Show>;
  posts: Map<string, TrailPost>;
  profiles: Map<string, Profile>;
  ledger: FlareEntry[];
  threads: Map<string, LighthouseThread>;
  messages: Map<string, LighthouseMessage[]>;
  claims: ClaimRecord[];
  tips: TipItem[];
  reports: ReportTicket[];
  inbox: InboxItem[];
  boostUntil: Map<string, string>;
  reacted: Map<string, Set<string>>;
  creditedTx: Set<string>;
};

declare global {
  // eslint-disable-next-line no-var
  var __polybuzzDb: Db | undefined;
}

function emptyProfile(userId: string): Profile {
  const now = new Date().toISOString();
  return {
    userId,
    displayName: "Nova",
    homeCity: "Berlin",
    genres: ["Punk", "DIY"],
    agreedToTerms: true,
    showRsvpToFriends: true,
    neon: { mode: "fixed", style: "cycle", fixedHex: "00E5FF" },
    flaresBalance: 0,
    followedBands: ["Velvet Static"],
    followedVenues: ["Keller Null"],
    followedUsers: ["milo", "luna"],
    nightPlans: ["s1", "s3", "s2"],
    plansDone: [],
    blockedUserIds: [],
    stampedShowIds: [],
    rsvp: { s1: "going", s2: "going", s3: "going" },
    inside: {},
    attended: {},
    createdAt: now,
    updatedAt: now,
  };
}

function createDb(): Db {
  const shows = new Map<string, Show>();
  for (const city of CITIES) {
    for (const show of buildShows(city)) {
      // Seed primary city Berlin as canonical ids; other cities get prefixed copies for discovery.
      if (city === "Berlin") shows.set(show.id, show);
      else shows.set(`${city.toLowerCase().replace(/\s+/g, "-")}-${show.id}`, { ...show, id: `${city.toLowerCase().replace(/\s+/g, "-")}-${show.id}` });
    }
  }
  const posts = new Map<string, TrailPost>();
  for (const p of buildTrailPosts()) posts.set(p.id, p);

  const db: Db = {
    shows,
    posts,
    profiles: new Map(),
    ledger: [],
    threads: new Map(),
    messages: new Map(),
    claims: [],
    tips: [],
    reports: [],
    inbox: [],
    boostUntil: new Map([["s1", new Date(Date.now() + 36e5).toISOString()], ["s2", new Date(Date.now() + 72e5).toISOString()]]),
    reacted: new Map(),
    creditedTx: new Set(),
  };
  return db;
}

export function db(): Db {
  if (!globalThis.__polybuzzDb) globalThis.__polybuzzDb = createDb();
  return globalThis.__polybuzzDb;
}

export function meta() {
  return { genres: GENRES, cities: CITIES, bands: BANDS, venues: VENUES };
}

export function ensureProfile(userId: string): Profile {
  const store = db();
  let p = store.profiles.get(userId);
  if (!p) {
    p = emptyProfile(userId);
    store.profiles.set(userId, p);
    const threadId = randomUUID();
    store.threads.set(threadId, {
      id: threadId,
      userId,
      title: "Tonight picks",
      updatedAt: new Date().toISOString(),
    });
    store.messages.set(threadId, [
      {
        id: randomUUID(),
        threadId,
        role: "companion",
        text: "Ask for tonight picks, venue heat, afterglow ritual, or secret supports.",
        createdAt: new Date().toISOString(),
      },
    ]);
  }
  return p;
}

export function touch(profile: Profile) {
  profile.updatedAt = new Date().toISOString();
}

export function listShows(opts: { city?: string; genres?: string[] }) {
  const store = db();
  const now = Date.now();
  let items = [...store.shows.values()];
  if (opts.city) items = items.filter((s) => s.city.toLowerCase() === opts.city!.toLowerCase());
  if (opts.genres?.length) {
    const set = new Set(opts.genres.map((g) => g.toLowerCase()));
    items = items.filter((s) => s.genres.some((g) => set.has(g.toLowerCase())));
  }
  const promoted = items
    .filter((s) => {
      const until = store.boostUntil.get(s.id);
      return s.promoted || (until ? Date.parse(until) > now : false);
    })
    .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
  const rest = items
    .filter((s) => !promoted.includes(s))
    .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
  return { promoted, shows: [...promoted, ...rest], serverTime: new Date().toISOString() };
}

export function companionReply(text: string): string {
  const q = text.toLowerCase();
  if (q.includes("tonight") || q.includes("pick")) return "Tonight: Velvet Static at Keller Null is mid-set energy; Night Coil still doors-up at Warehouse Ost.";
  if (q.includes("venue") || q.includes("heat")) return "Keller Null is running hot (82). Warehouse Ost follows for electronic bills.";
  if (q.includes("afterglow") || q.includes("stamp")) return "Afterglow ritual: I was there → one photo → short note → optional Stamp (3 Flares).";
  if (q.includes("secret") || q.includes("support")) return "Tape Wound often lists secret supports — ask at the Keller Null door.";
  return "Got it. Ask for tonight picks, venue heat, afterglow ritual, or secret supports.";
}

export function recomputeFlares(userId: string): number {
  const store = db();
  const sum = store.ledger.filter((e) => e.userId === userId).reduce((a, b) => a + b.amount, 0);
  const profile = ensureProfile(userId);
  profile.flaresBalance = Math.max(0, sum);
  touch(profile);
  return profile.flaresBalance;
}

export { randomUUID };
