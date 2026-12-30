import Link from "next/link";
import { redirect } from "next/navigation";
import { session } from "@/lib/session";
import Dashboard from "@/components/dashboard";

export default async function DashboardPage() {
  const current = await session();
  if (!current.discordUser) redirect("/");
  return <main className="dashboardPage"><nav className="nav"><Link href="/" className="brand"><span className="brandIcon">✦</span> Server Creator</Link><span className="profile">{current.discordUser.username}<form action="/api/auth/logout" method="post"><button className="logout">Abmelden</button></form></span></nav><Dashboard /></main>;
}
