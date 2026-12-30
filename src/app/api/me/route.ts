import { NextResponse } from "next/server";
import { session } from "@/lib/session";

export async function GET() {
  const current = await session();
  return NextResponse.json({ user: current.discordUser ?? null });
}
