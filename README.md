# PROMETHEUS

[**Spielplatz öffnen**](https://alexanderr1991.github.io/PROMETHEUS/) · [**English playground**](https://alexanderr1991.github.io/PROMETHEUS/?lang=en) · [Mitbauen / Contribute](CONTRIBUTING.md) · [Vera](https://github.com/AlexanderR1991/Vera)

**Wie würde dein Linux aussehen, wenn du eine einzige Sache ändern könntest?**

Probier es aus. Öffne zwei Fenster, wechsle von einem Dock zu Kacheln und schau, ob du deine Arbeit schneller wiederfindest. Unter **Entwurf teilen** kannst du anderen genau diese Anordnung als Ausgangspunkt schicken. Beschreib uns auch, wann sie im Weg steht.

![Glühende Sonnenfinsternis über einer dunklen Berglandschaft](public/eclipse.webp)

## Zwei Wege zum Mitmachen

| Ich möchte … | So geht es |
| --- | --- |
| Einen Desktop gestalten | In der Werkstatt Dock, Taskleiste oder Kacheln wählen. Drei Hintergründe, sechs Akzentfarben, Kontrast und Bewegung ergeben 216 Kombinationen. |
| Einen Fehler provozieren | In Updates „Startfehler simulieren“ einschalten, ein Update vorbereiten und den Neustart testen. Bleibt die vorherige Version aktiv? |
| Privatsphäre testen | Unter App-Rechte einmalig Zugriff geben, erneut nachfragen lassen und eine Freigabe widerrufen. Nur Beispieldaten. |
| Linux-Varianten vergleichen | Im [Linux-Labor](https://alexanderr1991.github.io/PROMETHEUS/de/vera-os/) Plasma, GNOME und Sway gegeneinander ausprobieren. Die Zuordnung arbeitet mit Beispielprofilen. |
| An echtem Linux arbeiten | [In einer leeren VM bauen und booten](boot/README.md). Die Textkonsole nutzt GRUB, einen Ubuntu-Kernel und BusyBox. [BIOS- und UEFI-Protokoll](https://github.com/AlexanderR1991/PROMETHEUS/actions/runs/52732585424/job/163205577381). |

Der Desktop ist ein Browserprototyp. Er installiert keine Software und verändert keine Systemrechte. Die Linux-Konsole ist ein separater Startversuch. Ein grafisches Linux-Image für reale Rechner steht noch aus.

**Bedienung.** Ziehe Fenster an der Titelleiste. Mit Strg+K öffnest du die App-Suche, mit Esc minimierst du ein Fenster. Auf großen Bildschirmen wechselst du mit Alt+1 bis Alt+3 die Arbeitsfläche. Jede App hat ein Fenster. Öffnest du sie in einem anderen Bereich, zieht sie mit. Auf kleinen Bildschirmen steht eine App im Vordergrund. Probiere im simulierten Terminal `help`, `36` und `37`.

Die fünf Einstellungen und die Notiz speichert der Browser lokal, sofern der Speicher verfügbar ist. Die beiden Simulationen merken sich ihren Stand im Tab. Nur die fünf Einstellungen kommen in den Link oder JSON-Export. Ein Vorschlag wird öffentlich, wenn du ihn bei GitHub absendest. Verwende Beispieldaten und keine vertraulichen Notizen.

## English

**What one thing would you change about your desktop?** Choose a layout, open Notes and the Terminal, then swap layouts without losing your work. Share a profile and describe a task that got easier or harder. You can also try a failed update or revoke a mock permission without touching your system. Profile links include five display preferences only. Notes stay in browser storage.

The [Linux lab](https://alexanderr1991.github.io/PROMETHEUS/en/vera-os/) continues the previous experiments from [Vera](https://alexanderr1991.github.io/Vera/en/). The [boot project](boot/README.md) runs a separate Linux text console under QEMU. The browser desktop has no access to the VM. We do not distribute an installer or desktop ISO.

## Local development

Use Node.js 24 and Python 3 on Linux. Run the following in a fresh checkout.

```sh
npm ci --ignore-scripts
npm test
node --test boot/check.test.cjs
npm run build
npm run test:desktop
npm run preview
```

Open the URL printed by Astro with the path `/PROMETHEUS/`. The desktop test uses Chrome or Chromium. [GitHub Actions](.github/workflows/playground.yml) builds the site and checks both firmware paths before publishing the web files from main. The virtual machine image stays on the temporary runner.

[Source history and licences](LICENSING.md) · [Try a first contribution](CONTRIBUTING.md) · [Open ideas](https://github.com/AlexanderR1991/PROMETHEUS/issues)
