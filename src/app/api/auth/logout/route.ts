import { NextResponse } from "next/server";
import { session } from "@/lib/session";

export async function POST() {
  const current = await session();
  current.destroy();
  return NextResponse.redirect(new URL("/", process.env.APP_URL || "http://localhost:3000"));
}
