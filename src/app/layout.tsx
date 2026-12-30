import type { Metadata } from "next";
import "./styles.css";
import "./theme.css";

export const metadata: Metadata = { title: "Server Creator — AI Discord Builder", description: "Plane eine Discord-Community mit Rollen, Channels und Rechten passend zu deiner Idee." };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="de"><body>{children}</body></html>;
}
