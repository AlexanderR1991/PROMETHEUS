# PROMETHEUS

[**Spielplatz öffnen**](https://alexanderr1991.github.io/PROMETHEUS/) · [**English playground**](https://alexanderr1991.github.io/PROMETHEUS/?lang=en) · [Mitbauen / Contribute](CONTRIBUTING.md) · [Vera](https://github.com/AlexanderR1991/Vera)

## Singularity

**Wie würdest du einen Computer bedienen, wenn du noch nie einen Desktop gesehen hättest?**

Sieben Werkzeuge liegen um einen dunklen Mittelpunkt. Öffne die **Notizen**, schreib eine Idee auf und drücke **Esc**. Zurück im Orbit erkennst du das offene Fenster am farbigen Punkt. Klickst du darauf, bist du wieder bei deinem Gedanken.

[![Die Oberfläche Singularity mit sieben Werkzeugen auf einer Umlaufbahn](public/singularity.jpg)](https://alexanderr1991.github.io/PROMETHEUS/)

### Drei Formen

Ziehe die Grafik zum Drehen und Kippen. Das Mausrad oder die Tasten **+** und **−** ändern die Größe. Die Pfeiltasten ändern die Blickrichtung. Du kannst die Bewegung anhalten. Die Einstellung für reduzierte Bewegung deines Systems hat Vorrang.

- **Horizont** zeichnet Lichtspuren um ein dunkles Zentrum. Die Krümmung ist eine gestalterische Annäherung.
- **Resonanz** überlagert räumliche Kurven mit zwei Umläufen und drei Schwingungen.
- **Sphäre** verbindet 1.200 Punkte auf einer Kugel. Jeder Schritt springt um 37 Stellen weiter. Probiere im Terminal `36` und `37`. Warum erreicht eine Route nur 100 Punkte und die andere alle 1.200?

Die [Zeichenfunktionen](public/gravity.js) laufen lokal im Browser. Auf schmalen Bildschirmen findest du die Werkzeuge unter der Grafik.

## Mitmachen

| Ich möchte … | So geht es |
| --- | --- |
| Einen Desktop gestalten | In der Werkstatt Dock, Taskleiste oder Kacheln wählen. Drei Formen, drei Bilder, sechs Akzentfarben, Kontrast und Bewegung ergeben mit den drei Anordnungen 432 Kombinationen. |
| Einen Fehler provozieren | In Updates „Startfehler simulieren“ einschalten, ein Update vorbereiten und den Neustart testen. Bleibt die vorherige Version aktiv? |
| Privatsphäre testen | Unter App-Rechte einmalig Zugriff geben, erneut nachfragen lassen und eine Freigabe widerrufen. Nur Beispieldaten. |
| Linux-Varianten vergleichen | Im [Linux-Labor](https://alexanderr1991.github.io/PROMETHEUS/de/vera-os/) Plasma, GNOME und Sway gegeneinander ausprobieren. Die Zuordnung arbeitet mit Beispielprofilen. |
| An echtem Linux arbeiten | [In einer leeren VM bauen und booten](boot/README.md). Die Textkonsole nutzt GRUB, einen Ubuntu-Kernel und BusyBox. [BIOS- und UEFI-Protokoll](https://github.com/AlexanderR1991/PROMETHEUS/actions/runs/52732585424/job/163205577381). |

Der Desktop ist ein Browserprototyp. Er installiert keine Software und verändert keine Systemrechte. Die Linux-Konsole ist ein separater Startversuch. Ein grafisches Linux-Image für reale Rechner steht noch aus.

Klicke ins Zentrum oder drücke **Strg+K** für die App-Suche. Ziehe Fenster an der Titelleiste. **Esc** oder ein Klick auf **Singularity** bringt dich mit offenen Fenstern zurück in den Orbit. Auf großen Bildschirmen wechselst du mit Alt+1 bis Alt+3 die Arbeitsfläche. Jede App hat ein Fenster. Öffnest du sie in einem anderen Bereich, zieht sie mit. Auf kleinen Bildschirmen steht eine App im Vordergrund. Probiere im simulierten Terminal `help`, `36` und `37`.

Die fünf Einstellungen und die Notiz speichert der Browser lokal, sofern der Speicher verfügbar ist. Die beiden Simulationen merken sich ihren Stand im Tab. Nur die fünf Einstellungen kommen in den Link oder JSON-Export. Ein geteilter Entwurf bleibt in der Vorschau, bis du ihn in der Werkstatt übernimmst. Ältere Profil-Links funktionieren weiter. Ein Vorschlag wird öffentlich, wenn du ihn bei GitHub absendest. Verwende Beispieldaten und keine vertraulichen Notizen.

## English

**How would you use a computer if you had never seen a desktop?** Singularity arranges seven tools around a dark centre. Click the centre or press **Ctrl+K** to search. **Esc** returns you to the orbit with your windows intact. On smaller screens the tools appear below the drawing.

Drag or use the arrow keys to turn the view. Scroll or press **+** and **−** to zoom. Switch between a stylised horizon, a family of knotted curves and a sphere of 1,200 points. Pause the animation at any time. Compare `36` and `37` in the Terminal to see why the sphere uses a step of 37.

Choose a layout, open Notes and the Terminal, then swap layouts without losing your work. Share a profile and describe a task that got easier or harder. You can also try a failed update or revoke a mock permission without touching your system. Profile links include five display preferences only. Notes stay in browser storage. Shared designs are previews until you choose **Keep design** in Studio.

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
