import { requireEnv } from "@/lib/session";

const API = "https://discord.com/api/v10";

export async function discordFetch(path: string, token: string, init: RequestInit = {}) {
  return fetch(`${API}${path}`, {
    ...init,
    headers: { Authorization: `Bot ${token}`, "Content-Type": "application/json", ...init.headers },
    cache: "no-store",
  });
}

export function botToken() { return requireEnv("DISCORD_BOT_TOKEN"); }
export function discordClientId() { return requireEnv("DISCORD_CLIENT_ID"); }

export function inviteUrl() {
  // User supplied Discord install URL (requests Administrator permission).
  return `https://discord.com/oauth2/authorize?client_id=${discordClientId()}&permissions=8&integration_type=0&scope=bot+applications.commands`;
}

export async function userGuilds(accessToken: string) {
  const response = await fetch(`${API}/users/@me/guilds`, {
    headers: { Authorization: `Bearer ${accessToken}` }, cache: "no-store",
  });
  if (!response.ok) throw new Error("Discord konnte deine Serverliste nicht laden");
  return response.json() as Promise<Array<{ id: string; name: string; icon: string | null; owner: boolean; permissions: string }>>;
}

export async function botGuildIds() {
  const response = await discordFetch("/users/@me/guilds?limit=200", botToken());
  if (!response.ok) throw new Error("Bot-Serverliste konnte nicht geladen werden");
  const guilds = await response.json() as Array<{ id: string }>;
  return new Set(guilds.map((guild) => guild.id));
}
