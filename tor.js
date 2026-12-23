// Passwortschutz: Dieses Programm läuft bei Cloudflare vor jeder Datei der Seite.
// Hier steht nur ein Prüfwert. Das Passwort lässt sich daraus nicht ablesen.
// Neues Passwort: lang und zufällig wählen, denn das Repository ist öffentlich.
const PRUEFWERT = "826bb9477ce0ab58f49eaf8f9d2fc4e81dfc43e0c86cb3b2ff4ccc40ada158eb";
const COOKIE = "__Host-zugang";
const DAUER = 60 * 60 * 24 * 90; // 90 Tage angemeldet bleiben

async function sha256(text) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

// Der Ausweis im Cookie folgt aus dem Passwort, der Prüfwert aus dem Ausweis.
const ausweisAus = (passwort) => sha256("meinburgund:" + passwort.toLowerCase().replace(/[^a-z]/g, ""));
const gueltig = async (ausweis) => (await sha256(ausweis)) === PRUEFWERT;

function cookieLesen(anfrage) {
  for (const teil of (anfrage.headers.get("Cookie") || "").split(";")) {
    const [name, wert] = teil.trim().split("=");
    if (name === COOKIE) return wert || "";
  }
  return "";
}

function anmeldeseite(falsch) {
  const html = `<!doctype html>
<html lang="de">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <title>Anmelden</title>
    <style>
      :root { color-scheme: light dark; }
      body { font: 18px/1.5 system-ui, sans-serif; margin: 15vh auto; max-width: 24em; padding: 0 16px; }
      label { display: block; margin-bottom: 6px; }
      input, button { box-sizing: border-box; width: 100%; min-height: 48px; font: inherit; border-radius: 6px; padding: 8px 12px; }
      input { border: 1px solid #888; }
      button { margin-top: 12px; border: 0; background: #7a1730; color: #fff; cursor: pointer; }
      .fehler { color: light-dark(#a3202c, #ff9a9a); }
    </style>
  </head>
  <body>
    <p>Diese Seite ist nur für eingeladene Gäste.</p>
    ${falsch ? '<p class="fehler" role="alert">Das Passwort stimmt nicht. Versuch es noch einmal.</p>' : ""}
    <form method="post">
      <label for="passwort">Passwort</label>
      <input id="passwort" name="passwort" type="password" autocomplete="current-password" required autofocus />
      <button>Anmelden</button>
    </form>
  </body>
</html>`;
  return new Response(html, {
    status: 401,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" },
  });
}

export default {
  async fetch(anfrage, umgebung) {
    if (await gueltig(cookieLesen(anfrage))) {
      const datei = await umgebung.ASSETS.fetch(anfrage);
      const antwort = new Response(datei.body, datei);
      antwort.headers.set("Cache-Control", "private, no-cache");
      antwort.headers.set("X-Robots-Tag", "noindex");
      return antwort;
    }
    if (anfrage.method !== "POST") return anmeldeseite(false);

    const formular = await anfrage.formData().catch(() => new FormData());
    const ausweis = await ausweisAus(String(formular.get("passwort") || ""));
    if (!(await gueltig(ausweis))) return anmeldeseite(true);
    return new Response(null, {
      status: 303,
      headers: {
        Location: new URL(anfrage.url).pathname,
        "Set-Cookie": `${COOKIE}=${ausweis}; Path=/; Max-Age=${DAUER}; HttpOnly; Secure; SameSite=Lax`,
        "Cache-Control": "no-store",
      },
    });
  },
};
