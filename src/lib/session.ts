import { getIronSession, type IronSession } from "iron-session";
import { cookies } from "next/headers";

export type AppSession = {
  discordAccessToken?: string;
  discordUser?: { id: string; username: string; avatar?: string | null };
  oauthState?: string;
};

export async function session(): Promise<IronSession<AppSession>> {
  const password = process.env.SESSION_PASSWORD;
  if (!password || password.length < 32) throw new Error("SESSION_PASSWORD needs at least 32 characters");
  return getIronSession<AppSession>(await cookies(), {
    cookieName: "discord_creator_session",
    password,
    cookieOptions: { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/" },
  });
}

export function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing ${name}`);
  return value;
}
