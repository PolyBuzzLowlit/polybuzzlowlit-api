export type ShowPhase = "before" | "during" | "after";

export interface Show {
  id: string;
  headliner: string;
  city: string;
  showType: string;
  genres: string[];
  promoted: boolean;
  venue: string;
  age: string;
  going: number;
  friendIds: string[];
  poster: string;
  band: string;
  entryNote: string;
  ticketURL: string;
  lineup: string[];
  dayOffset: number;
  doorsAt: string;
  startsAt: string;
  endsAt: string;
  isUserOwned: boolean;
}

export interface Band {
  name: string;
  meta: string;
  genres: string[];
  image: string;
  similar: string[];
  bio: string;
}

export interface Venue {
  name: string;
  meta: string;
  heat: number;
  genres: string[];
  image: string;
  address: string;
}

export interface Profile {
  userId: string;
  displayName: string;
  homeCity: string | null;
  genres: string[];
  agreedToTerms: boolean;
  showRsvpToFriends: boolean;
  neon: { mode: string; style: string; fixedHex: string };
  flaresBalance: number;
  followedBands: string[];
  followedVenues: string[];
  followedUsers: string[];
  nightPlans: string[];
  plansDone: string[];
  blockedUserIds: string[];
  stampedShowIds: string[];
  rsvp: Record<string, "going" | "interested" | "none">;
  inside: Record<string, boolean>;
  attended: Record<string, boolean>;
  createdAt: string;
  updatedAt: string;
}

export interface TrailPost {
  id: string;
  showId: string;
  userId: string;
  name: string;
  createdAt: string;
  text: string;
  photoUrl: string | null;
  voiceUrl: string | null;
  stamped: boolean;
  reactions: number;
}

export interface LighthouseMessage {
  id: string;
  threadId: string;
  role: "user" | "companion";
  text: string;
  createdAt: string;
}

export interface LighthouseThread {
  id: string;
  userId: string;
  title: string;
  updatedAt: string;
}

export interface ClaimRecord {
  id: string;
  userId: string;
  kind: string;
  targetName: string;
  proofURL: string;
  note: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
}

export interface TipItem {
  id: string;
  userId: string;
  headliner: string;
  city: string;
  showType: string;
  venue: string;
  note: string;
  createdAt: string;
}

export interface ReportTicket {
  id: string;
  userId: string;
  targetType: string;
  targetId: string;
  label: string;
  reason: string;
  createdAt: string;
}

export interface FlareEntry {
  id: string;
  userId: string;
  amount: number;
  reason: string;
  transactionKey: string | null;
  createdAt: string;
}

export interface InboxItem {
  id: string;
  userId: string;
  title: string;
  body: string;
  action: string;
  target: string;
  createdAt: string;
  read: boolean;
}
