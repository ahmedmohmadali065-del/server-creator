import { NextResponse } from "next/server";
import { discordClientId } from "@/lib/discord";
import { requireEnv, session } from "@/lib/session";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const current = await session();
  if (!code || !state || !current.oauthState || state !== current.oauthState) {
    return NextResponse.redirect(new URL("/?error=oauth", request.url));
  }
  const tokenResponse = await fetch("https://discord.com/api/v10/oauth2/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: discordClientId(), client_secret: requireEnv("DISCORD_CLIENT_SECRET"),
      grant_type: "authorization_code", code,
      redirect_uri: `${requireEnv("APP_URL")}/api/auth/callback`,
    }),
    cache: "no-store",
  });
  if (!tokenResponse.ok) return NextResponse.redirect(new URL("/?error=oauth", request.url));
  const token = await tokenResponse.json() as { access_token: string };
  const meResponse = await fetch("https://discord.com/api/v10/users/@me", {
    headers: { Authorization: `Bearer ${token.access_token}` }, cache: "no-store",
  });
  if (!meResponse.ok) return NextResponse.redirect(new URL("/?error=oauth", request.url));
  const me = await meResponse.json() as { id: string; username: string; avatar?: string | null };
  current.discordAccessToken = token.access_token;
  current.discordUser = { id: me.id, username: me.username, avatar: me.avatar };
  delete current.oauthState;
  await current.save();
  return NextResponse.redirect(new URL("/dashboard", request.url));
}
