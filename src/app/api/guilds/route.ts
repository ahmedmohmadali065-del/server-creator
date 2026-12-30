import { NextResponse } from "next/server";
import { botGuildIds, userGuilds } from "@/lib/discord";
import { session } from "@/lib/session";

export const runtime = "nodejs";

export async function GET() {
  const current = await session();
  if (!current.discordAccessToken) return NextResponse.json({ error: "Bitte melde dich mit Discord an." }, { status: 401 });
  try {
    const [mine, installed] = await Promise.all([userGuilds(current.discordAccessToken), botGuildIds()]);
    const guilds = mine.filter((g) => installed.has(g.id) && (g.owner || (BigInt(g.permissions) & 0x28n) !== 0n))
      .map(({ id, name, icon }) => ({ id, name, icon }));
    return NextResponse.json({ guilds, inviteUrl: guilds.length ? null : `${process.env.APP_URL}/api/auth/discord?action=invite` });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Server konnten nicht geladen werden" }, { status: 502 });
  }
}
