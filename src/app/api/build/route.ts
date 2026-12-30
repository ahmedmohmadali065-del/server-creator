import { NextResponse } from "next/server";
import { botToken, discordFetch, userGuilds, botGuildIds } from "@/lib/discord";
import { session } from "@/lib/session";

export const runtime = "nodejs";

type Plan = { roles: Array<{ name: string; kind: string }>; categories: Array<{ name: string; channels: Array<{ name: string; type: string; kind: string }> }> };

async function createPlan(prompt: string, style: string): Promise<Plan> {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return {
    roles: [{ name: "Admin", kind: "admin" }, { name: "Moderator", kind: "staff" }, { name: "Mitglied", kind: "member" }],
    categories: [
      { name: "START HIER", channels: [{ name: "ankündigungen", type: "text", kind: "public" }, { name: "regeln", type: "text", kind: "public" }] },
      { name: style.toUpperCase(), channels: [{ name: "allgemein", type: "text", kind: "public" }, { name: "Lounge", type: "voice", kind: "public" }] },
      { name: "TEAM", channels: [{ name: "team-chat", type: "text", kind: "staff" }, { name: "Team Sprachraum", type: "voice", kind: "staff" }] },
    ],
  };
  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model: process.env.OPENAI_MODEL || "gpt-4o-mini", response_format: { type: "json_object" },
      messages: [
        { role: "system", content: "Entwirf eine passende Discord-Serverstruktur aus dem Prompt. Antworte nur als JSON: {roles:[{name,kind}],categories:[{name,channels:[{name,type,kind}]}]}. role kind: admin, staff oder member. channel type: text oder voice; kind: public oder staff. Maximal 8 Rollen, 8 Kategorien und insgesamt 30 Kanäle. Administratorrechte nur der Rolle Admin geben. Teamkanäle staff." },
        { role: "user", content: `Vorlage: ${style}\nWunsch: ${prompt.slice(0, 3500)}` },
      ] }), cache: "no-store",
  });
  if (!response.ok) throw new Error("Der KI-Plan konnte nicht erstellt werden.");
  const data = await response.json();
  return JSON.parse(data.choices?.[0]?.message?.content || "{}");
}

function name(value: unknown, channel = false) {
  const clean = String(value || (channel ? "neuer-kanal" : "Neue Rolle")).trim().toLowerCase()
    .replace(/[^\p{L}\p{N}_ -]/gu, "").replace(/\s+/g, channel ? "-" : " ").slice(0, 90);
  return clean || (channel ? "neuer-kanal" : "Neue Rolle");
}

export async function POST(request: Request) {
  const current = await session();
  if (!current.discordAccessToken) return NextResponse.json({ error: "Bitte melde dich zuerst an." }, { status: 401 });
  const body = await request.json() as { guildId?: string; prompt?: string; style?: string };
  const prompt = body.prompt?.trim();
  const guildId = body.guildId;
  if (!guildId || !prompt || prompt.length > 3500) return NextResponse.json({ error: "Bitte Server und Prompt auswählen." }, { status: 400 });
  try {
    const [guilds, installed] = await Promise.all([userGuilds(current.discordAccessToken), botGuildIds()]);
    const guild = guilds.find((g) => g.id === guildId);
    if (!guild || (!guild.owner && (BigInt(guild.permissions) & 0x28n) === 0n)) return NextResponse.json({ error: "Du darfst diesen Server nicht verwalten." }, { status: 403 });
    if (!installed.has(guildId)) return NextResponse.json({ error: "Der Bot ist noch nicht in diesem Server." }, { status: 400 });

    const plan = await createPlan(prompt, body.style || "Community");
    const token = botToken();
    const roleMap = new Map<string, string>();
    for (const role of (plan.roles || []).slice(0, 8)) {
      const roleName = name(role.name);
      const permissions = role.kind === "admin" && roleName.toLowerCase() === "admin" ? "8" : "0";
      const result = await discordFetch(`/guilds/${guildId}/roles`, token, { method: "POST", body: JSON.stringify({ name: roleName, permissions }) });
      if (!result.ok) throw new Error(`Rolle konnte nicht erstellt werden (${result.status}).`);
      const created = await result.json();
      roleMap.set(role.kind, created.id);
    }
    const botUserResponse = await discordFetch("/users/@me", token);
    const botUser = await botUserResponse.json();
    let channelCount = 0;
    let categoryCount = 0;
    for (const categoryPlan of (plan.categories || []).slice(0, 8)) {
      const categoryResponse = await discordFetch(`/guilds/${guildId}/channels`, token, { method: "POST", body: JSON.stringify({ name: name(categoryPlan.name), type: 4 }) });
      if (!categoryResponse.ok) throw new Error(`Kategorie konnte nicht erstellt werden (${categoryResponse.status}).`);
      const category = await categoryResponse.json();
      categoryCount++;
      for (const channel of (categoryPlan.channels || []).slice(0, 30)) {
        if (channelCount >= 30) break;
        const staffRoleId = roleMap.get("staff") || roleMap.get("admin");
        const overwrites = channel.kind === "staff" ? [
          { id: guildId, type: 0, deny: "1024" },
          ...(staffRoleId ? [{ id: staffRoleId, type: 0, allow: "3148800" }] : []),
          { id: botUser.id, type: 1, allow: "3148800" },
        ] : [];
        const type = channel.type === "voice" ? 2 : 0;
        const result = await discordFetch(`/guilds/${guildId}/channels`, token, { method: "POST", body: JSON.stringify({ name: name(channel.name, true), type, parent_id: category.id, permission_overwrites: overwrites }) });
        if (!result.ok) throw new Error(`Kanal konnte nicht erstellt werden (${result.status}).`);
        channelCount++;
      }
    }
    return NextResponse.json({ ok: true, roles: (plan.roles || []).slice(0, 8).length, categories: categoryCount, channels: channelCount });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Erstellen fehlgeschlagen." }, { status: 500 });
  }
}
