import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { discordClientId, inviteUrl } from "@/lib/discord";
import { requireEnv, session } from "@/lib/session";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const url = new URL(request.url);
  if (url.searchParams.get("action") === "invite") return NextResponse.redirect(inviteUrl());
  const state = randomBytes(24).toString("hex");
  const current = await session();
  current.oauthState = state;
  await current.save();
  const params = new URLSearchParams({
    client_id: discordClientId(),
    redirect_uri: `${requireEnv("APP_URL")}/api/auth/callback`,
    response_type: "code",
    scope: "identify guilds",
    state,
  });
  return NextResponse.redirect(`https://discord.com/oauth2/authorize?${params}`);
}
