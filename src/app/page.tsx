import Link from "next/link";
import { session } from "@/lib/session";

export default async function Home() {
  const current = await session();
  return <main className="landing">
    <nav className="nav"><Link href="/" className="brand"><span className="brandIcon">✦</span> Server Creator</Link><span className="navTag">AI SERVER BUILDER</span></nav>
    <section className="hero">
      <div className="eyebrow"><span className="dot" /> AI-POWERED COMMUNITY BUILDER</div>
      <h1>Dein Server.<br /><em>Deine Welt.</em></h1>
      <p className="heroText">Vom ersten Prompt zur fertigen Community. Plane Channels, Rollen und Rechte passend zu deiner Idee.</p>
      {current.discordUser ? <Link className="primary" href="/dashboard">Zum Dashboard <span>↗</span></Link> : <a className="primary" href="/api/auth/discord">Mit Discord verbinden <span>↗</span></a>}
      <p className="smallNote">Du behältst die Kontrolle. Der Bot arbeitet nur in Servern, in die du ihn einlädst.</p>
    </section>
    <section className="steps"><div><b>01</b><strong>Verbinden</strong><span>Melde dich sicher mit Discord an.</span></div><div><b>02</b><strong>Server wählen</strong><span>Wähle einen Server mit dem Bot.</span></div><div><b>03</b><strong>Idee beschreiben</strong><span>Erhalte eine Struktur passend zu deinem Vorhaben.</span></div></section>
    <footer>SERVER CREATOR <span>Build your community universe</span></footer>
  </main>;
}
