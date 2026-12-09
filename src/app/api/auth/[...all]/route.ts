import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/auth";
import { ensureAuthReady } from "@/lib/seed";

export const runtime = "nodejs";

const handler = toNextJsHandler(auth);

async function withSeed(
  method: typeof handler.GET,
  request: Request,
): Promise<Response> {
  await ensureAuthReady();
  return method(request);
}

export async function GET(request: Request) {
  return withSeed(handler.GET, request);
}

export async function POST(request: Request) {
  return withSeed(handler.POST, request);
}
