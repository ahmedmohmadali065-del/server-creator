"use client";

import { useEffect, useState } from "react";

type Guild = { id: string; name: string; icon: string | null };
const templates = ["Gaming", "Shop", "Creator", "Lernen", "Community", "Eigene Idee"];

export default function Dashboard() {
  const [guilds, setGuilds] = useState<Guild[]>([]);
  const [inviteUrl, setInviteUrl] = useState<string | null>(null);
  const [guildId, setGuildId] = useState("");
  const [style, setStyle] = useState("Gaming");
  const [prompt, setPrompt] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => { fetch("/api/guilds").then((r) => r.json()).then((data) => {
    if (data.error) setMessage(data.error);
    setGuilds(data.guilds || []); setInviteUrl(data.inviteUrl || null);
  }).catch(() => setMessage("Serverliste konnte nicht geladen werden.")); }, []);

  async function submit(event: React.FormEvent) {
    event.preventDefault(); setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/build", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ guildId, style, prompt }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Erstellen fehlgeschlagen.");
      setMessage(`Fertig: ${data.roles} Rollen, ${data.categories} Bereiche und ${data.channels} Kanäle erstellt.`);
    } catch (error) { setMessage(error instanceof Error ? error.message : "Erstellen fehlgeschlagen."); }
    finally { setBusy(false); }
  }

  return <section className="workbench">
    <div className="dashIntro"><div className="eyebrow"><span className="dot" /> WORKSPACE</div><h1>Was bauen wir heute?</h1><p>Wähle deinen Server und erzähle uns, wie deine Community aussehen soll.</p></div>
    <div className="panel">
      <label className="fieldLabel" htmlFor="guild">DEIN SERVER</label>
      {guilds.length ? <select id="guild" value={guildId} onChange={(e) => setGuildId(e.target.value)}><option value="">Server auswählen …</option>{guilds.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}</select> : <div className="empty">{inviteUrl ? <>Noch kein Server verbunden. <a href={inviteUrl}>Bot zu Discord hinzufügen ↗</a></> : "Lade deine Server …"}</div>}
      <label className="fieldLabel spaceTop">WÄHLE EINEN STARTPUNKT</label>
      <div className="templates">{templates.map((item) => <button type="button" key={item} className={style === item ? "template active" : "template"} onClick={() => setStyle(item)}>{item}</button>)}</div>
      <form onSubmit={submit}>
        <label className="fieldLabel spaceTop" htmlFor="prompt">DEINE IDEE</label>
        <textarea id="prompt" value={prompt} onChange={(e) => setPrompt(e.target.value)} maxLength={3500} placeholder="Zum Beispiel: Eine gemütliche Minecraft-Community mit Kanälen für Updates, Bauprojekte, Hilfe und Sprachrunden. Ein privater Bereich fürs Team wäre auch super." />
        <div className="formBottom"><span>Bis zu 3.500 Zeichen</span><button className="primary" disabled={busy || !guildId || !prompt.trim()}>{busy ? "Wird erstellt …" : "Struktur erstellen　↗"}</button></div>
      </form>
      {message && <p className="status" role="status">{message}</p>}
    </div>
    <p className="permissionNote">Der Bot erstellt Inhalte nur in Servern, die du verwalten darfst und zu denen du ihn hinzugefügt hast. Team-Kanäle werden privat angelegt.</p>
  </section>;
}
