# Server Creator — Discord Web-Dashboard

Web-App mit Discord-OAuth-Anmeldung, Serverauswahl und Prompt-Dashboard. Sie erstellt Rollen, Kategorien sowie Text- und Sprachkanäle im ausgewählten bestehenden Discord-Server. Es wird kein Python verwendet.

## Für den Onlinebetrieb

Die App muss auf einem Node.js-Host laufen (zum Beispiel Vercel oder Render). Das Dashboard kann nicht allein als lokale HTML-Datei Discord-Server ändern: OAuth-Geheimnis und Bot-Token gehören ausschließlich auf den Server, der diese Web-App hostet.

1. Im Discord Developer Portal die OAuth2-Redirect-URL `https://DEINE-DOMAIN/api/auth/callback` eintragen. Die übermittelte Bot-Einladungs-URL wird verwendet; sie fordert Administratorrechte (`permissions=8`) an.
2. Diese Umgebungsvariablen beim Host setzen: `APP_URL`, `DISCORD_CLIENT_ID`, `DISCORD_CLIENT_SECRET`, `DISCORD_BOT_TOKEN`, `SESSION_PASSWORD` (mindestens 32 zufällige Zeichen). `OPENAI_API_KEY` ist optional; ohne ihn verwendet das Dashboard eine feste Beispielstruktur.
3. Den Bot in die Server einladen, die Nutzer verwalten möchten. `DISCORD_CLIENT_ID` ist die Application ID. Die App erzeugt einen Einladungslink mit den Rechten „Kanäle verwalten“ und „Rollen verwalten“ sowie Slash Commands.
4. Build/Start auf dem Host: `npm install`, `npm run build`, `npm start`.

Für lokale Entwicklung kann `.env.example` in `.env.local` kopiert und mit Testwerten befüllt werden. `APP_URL` muss dann `http://localhost:3000` sein.

## Hinweise

- Ein Bot erstellt keine neue Discord-Guild. Er erstellt die Struktur in einer vorhandenen Guild, in die er eingeladen wurde.
- Die Website fordert OAuth-Scopes `identify` und `guilds` an. Sie zeigt Server, auf denen der angemeldete Nutzer Server verwalten darf und in denen der Bot bereits ist.
- Teamkanäle werden für `@everyone` verborgen und für die Teamrolle sowie den Bot freigegeben. Rollen werden nicht automatisch Mitgliedern zugewiesen.
- OpenAI-Aufrufe und Discord-API-Aufrufe laufen serverseitig. Secrets niemals in `src/` oder in öffentliche Frontend-Konfiguration eintragen.
- Discord und OpenAI können Gebühren, Limits oder Richtlinienänderungen haben; der Hostinganbieter kann ebenfalls Kosten berechnen.
