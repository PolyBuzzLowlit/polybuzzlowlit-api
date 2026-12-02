import type { Band, Show, TrailPost, Venue } from "./types";

const anchor = Date.now();

function iso(offsetMinutes: number): string {
  return new Date(anchor + offsetMinutes * 60_000).toISOString();
}

function clock(dayOffset: number, hour: number, minute: number): { doorsAt: string; startsAt: string; endsAt: string } {
  const base = new Date(anchor);
  base.setHours(0, 0, 0, 0);
  base.setDate(base.getDate() + dayOffset);
  const start = new Date(base);
  start.setHours(hour, minute, 0, 0);
  const doors = new Date(start.getTime() - 30 * 60_000);
  const end = new Date(start.getTime() + 4 * 3600_000);
  return { doorsAt: doors.toISOString(), startsAt: start.toISOString(), endsAt: end.toISOString() };
}

export const GENRES = ["Punk", "DIY", "Electronic", "Noise", "Jazz", "Hardcore", "Ambient", "Metal"];
export const CITIES = ["Berlin", "Brooklyn", "Osaka", "London", "Chicago", "Los Angeles", "Mexico City", "Melbourne"];

export const BANDS: Band[] = [
  { name: "Velvet Static", meta: "Punk / DIY", genres: ["Punk", "DIY"], image: "band-velvet", similar: ["Tape Wound", "Brake Light"], bio: "Basement punk · side-door queues · sticky floors." },
  { name: "Night Coil", meta: "Electronic", genres: ["Electronic"], image: "band-night-coil", similar: ["Static Garden", "Ash Parade"], bio: "Warehouse low-end · fog + neon bleed." },
  { name: "Ash Parade", meta: "Noise", genres: ["Noise", "Hardcore"], image: "band-ash", similar: ["Static Garden", "Brake Light"], bio: "Bar-stage chaos · noise wall, then silence." },
  { name: "Brake Light", meta: "Hardcore", genres: ["Hardcore", "Punk"], image: "band-brake", similar: ["Velvet Static", "Ash Parade"], bio: "DIY hardcore matinees · cash only doors." },
  { name: "Tape Wound", meta: "DIY", genres: ["DIY", "Punk"], image: "band-tape", similar: ["Velvet Static", "Night Coil"], bio: "Cassette-era DIY · secret supports." },
  { name: "Static Garden", meta: "Noise", genres: ["Noise", "Electronic"], image: "band-static", similar: ["Night Coil", "Ash Parade"], bio: "Club noise · modular bloom." },
];

export const VENUES: Venue[] = [
  { name: "Keller Null", meta: "4 bills · DIY", heat: 82, genres: ["DIY", "Punk"], image: "venue-keller-null", address: "Linienstr. basement, Berlin" },
  { name: "Warehouse Ost", meta: "2 bills · Electronic", heat: 70, genres: ["Electronic"], image: "venue-warehouse-ost", address: "Osthafen warehouse, Berlin" },
  { name: "Bar Signal", meta: "3 bills · Noise", heat: 58, genres: ["Noise", "Hardcore"], image: "venue-bar-signal", address: "Neukoelln bar stage, Berlin" },
  { name: "Attic 7", meta: "1 bill · Jazz", heat: 36, genres: ["Jazz"], image: "venue-attic-7", address: "Buzz 7 · Kreuzberg loft, Berlin" },
  { name: "DIY Hall", meta: "Hardcore nights", heat: 64, genres: ["Hardcore", "Punk"], image: "venue-diy-hall", address: "Wedding hall, Berlin" },
  { name: "Club Residual", meta: "Noise / electro", heat: 61, genres: ["Noise", "Electronic"], image: "venue-club-residual", address: "Residual alley, Berlin" },
  { name: "Cafe Relay", meta: "Afternoon sets", heat: 28, genres: ["Jazz", "Electronic"], image: "venue-cafe-relay", address: "Relay cafe, Berlin" },
];

export function buildShows(city: string): Show[] {
  const c1 = clock(1, 20, 0);
  const c2 = clock(1, 23, 0);
  const c3 = clock(2, 21, 30);
  return [
    {
      id: "s1", headliner: "Velvet Static", city, showType: "Basement DIY", genres: ["Punk", "DIY"], promoted: true,
      venue: "Keller Null", age: "18+", going: 42, friendIds: ["milo", "luna", "pip"], poster: "poster-velvet-static",
      band: "Velvet Static", entryNote: "Side door on Linienstr. · no bag check after 21:30", ticketURL: "https://ra.co/events",
      lineup: ["Velvet Static", "Tape Wound", "Brake Light"], dayOffset: 0,
      doorsAt: iso(-50), startsAt: iso(-30), endsAt: iso(150), isUserOwned: false,
    },
    {
      id: "s2", headliner: "Night Coil", city, showType: "Warehouse All-Ages", genres: ["Electronic"], promoted: true,
      venue: "Warehouse Ost", age: "All ages", going: 88, friendIds: ["milo", "luna", "pip", "rusty"], poster: "poster-night-coil",
      band: "Night Coil", entryNote: "All-ages until 00:00 · earplugs at the bar", ticketURL: "https://ra.co/events",
      lineup: ["Night Coil", "Static Garden"], dayOffset: 0,
      doorsAt: iso(84), startsAt: iso(105), endsAt: iso(345), isUserOwned: false,
    },
    {
      id: "s3", headliner: "Ash Parade", city, showType: "Bar Stage 18+", genres: ["Noise", "Hardcore"], promoted: false,
      venue: "Bar Signal", age: "18+", going: 19, friendIds: ["rusty"], poster: "poster-ash-parade",
      band: "Ash Parade", entryNote: "Tight room — arrive early for rail", ticketURL: "",
      lineup: ["Ash Parade", "Static Garden"], dayOffset: 0,
      doorsAt: iso(-420), startsAt: iso(-400), endsAt: iso(-220), isUserOwned: false,
    },
    {
      id: "s4", headliner: "Low Voltage Trio", city, showType: "Loft Jazz", genres: ["Jazz"], promoted: false,
      venue: "Attic 7", age: "21+", going: 11, friendIds: [], poster: "poster-low-voltage",
      band: "Low Voltage Trio", entryNote: "Buzz 7 · bring cash for tip jar", ticketURL: "",
      lineup: ["Low Voltage Trio"], dayOffset: 0,
      doorsAt: iso(200), startsAt: iso(220), endsAt: iso(400), isUserOwned: false,
    },
    {
      id: "s5", headliner: "Brake Light", city, showType: "DIY Hardcore", genres: ["Punk", "Hardcore"], promoted: true,
      venue: "DIY Hall", age: "18+", going: 56, friendIds: ["pip"], poster: "poster-brake-light",
      band: "Brake Light", entryNote: "Matinee energy · doors 19:30", ticketURL: "https://ra.co/events",
      lineup: ["Brake Light", "Velvet Static"], dayOffset: 1, ...c1, isUserOwned: false,
    },
    {
      id: "s6", headliner: "Static Garden", city, showType: "Club Noise", genres: ["Electronic", "Noise"], promoted: false,
      venue: "Club Residual", age: "18+", going: 34, friendIds: ["luna"], poster: "poster-static-garden",
      band: "Static Garden", entryNote: "Guest list closes 22:40", ticketURL: "",
      lineup: ["Static Garden", "Night Coil"], dayOffset: 1, ...c2, isUserOwned: false,
    },
    {
      id: "s7", headliner: "Tape Wound", city, showType: "Basement DIY", genres: ["DIY", "Punk"], promoted: false,
      venue: "Keller Null", age: "All ages", going: 27, friendIds: ["milo", "rusty"], poster: "poster-tape-wound",
      band: "Tape Wound", entryNote: "Secret support — ask at door", ticketURL: "",
      lineup: ["Tape Wound", "Velvet Static"], dayOffset: 2, ...c3, isUserOwned: false,
    },
    {
      id: "s8", headliner: "Amber Circuit", city, showType: "Afternoon Jazz", genres: ["Jazz", "Electronic"], promoted: false,
      venue: "Cafe Relay", age: "All ages", going: 9, friendIds: [], poster: "poster-amber-circuit",
      band: "Amber Circuit", entryNote: "Afternoon set · quiet room", ticketURL: "",
      lineup: ["Amber Circuit"], dayOffset: -3,
      doorsAt: iso(-4400), startsAt: iso(-4380), endsAt: iso(-4200), isUserOwned: false,
    },
  ];
}

export function buildTrailPosts(): TrailPost[] {
  const now = Date.now();
  const mk = (id: string, showId: string, userId: string, name: string, ageMin: number, text: string, photo: string, stamped: boolean): TrailPost => ({
    id, showId, userId, name,
    createdAt: new Date(now - ageMin * 60_000).toISOString(),
    text, photoUrl: photo, voiceUrl: null, stamped, reactions: stamped ? 3 : 1,
  });
  return [
    mk("t1", "s1", "milo", "Milo", 120, "Bass cabinet ate the room. Left ringing. Stamp worthy.", "glow-velvet-crowd", true),
    mk("t1b", "s1", "luna", "Luna", 60, "Side door queue was the show. Velvet hit like concrete.", "glow-velvet-stairs", false),
    mk("t1c", "s1", "pip", "Pip", 45, "Caught the last chorus from the stairs. Still buzzing.", "glow-velvet-doorway", false),
    mk("t2", "s2", "luna", "Luna", 1500, "Warehouse fog + neon bleed. Friends held the front rail.", "glow-coil-rail", false),
    mk("t2b", "s2", "rusty", "Rusty", 1500, "All-ages floor was kind. Coil's low end lived in my ribs.", "glow-coil-fog", true),
    mk("t3", "s3", "pip", "Pip", 150, "Bar stage almost tipped. Perfect chaos.", "glow-ash-stage", false),
    mk("t3b", "s3", "rusty", "Rusty", 130, "Noise wall, then silence. Ash Parade knew the room.", "glow-ash-bar", false),
    mk("t8", "s8", "demo", "Nova", 4300, "Afternoon jazz at Cafe Relay — soft doors, hard swing.", "glow-amber-cafe", false),
  ];
}

export function showPhase(show: Show, now = Date.now()): "before" | "during" | "after" {
  const t = now;
  if (t < Date.parse(show.doorsAt)) return "before";
  if (t <= Date.parse(show.endsAt)) return "during";
  return "after";
}
