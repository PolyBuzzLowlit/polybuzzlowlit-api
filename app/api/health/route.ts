import { json, options } from "@/lib/http";

export const runtime = "nodejs";

export function OPTIONS() {
  return options();
}

export function GET() {
  return json({
    ok: true,
    service: "polybuzzlowlit-api",
    team: "polybuzzlowlit-backend",
    time: new Date().toISOString(),
  });
}
