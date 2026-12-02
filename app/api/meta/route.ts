import { json, options } from "@/lib/http";
import { meta } from "@/lib/store";

export const runtime = "nodejs";

export function OPTIONS() {
  return options();
}

export function GET() {
  return json(meta());
}
