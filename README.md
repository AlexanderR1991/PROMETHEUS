# Singularity

[**Singularity öffnen**](https://alexanderr1991.github.io/Singularity/) · [English](https://alexanderr1991.github.io/Singularity/?lang=en) · [Bauplan](https://alexanderr1991.github.io/Singularity/de/vera-os/) · [Mitbauen](CONTRIBUTING.md) · [Vera](https://github.com/AlexanderR1991/Vera)

**Wie bauen wir ein Linux, das Menschen verstehen, prüfen und reparieren können?**

Ein Update scheitert kurz vor einer Präsentation. Du willst weiterarbeiten. Kann das System die letzte funktionierende Version starten? Bleiben deine Dateien erhalten? Die erste Frage können wir im Modell prüfen. Die zweite ist für einen echten Rechner offen.

[![Singularity mit sieben Werkzeugen auf einer Umlaufbahn](public/singularity.jpg)](https://alexanderr1991.github.io/Singularity/)

## Was funktioniert heute?

| Stand | Was du tun kannst | Grenze |
| --- | --- | --- |
| [Linux in QEMU](boot/README.md) | Eine eigene ISO bauen, mit BIOS und UEFI starten und die Konsole bedienen. | Die VM arbeitet im RAM. Es gibt keinen Installer und keine grafische Linux-Sitzung. |
| [Singularity im Browser](https://alexanderr1991.github.io/Singularity/#studio) | Einen Fehlstart nachstellen, App-Rechte widerrufen und Beobachtungen notieren. | Beispieldaten und simulierte Systemstände. Der Browser steuert die VM nicht. |
| [Offener Vorschlag 0001](docs/0001-wayland.md) | Einen Test für eine Wayland-Sitzung ohne Root-Rechte entwerfen. | Ob die Konsole nach einem Ausfall der Grafik erreichbar bleibt, muss erst ein Versuch zeigen. |

## In fünf Minuten mitmachen

1. Öffne [App-Rechte](https://alexanderr1991.github.io/Singularity/#access). Wähle **Von vorn**, dann **Zugriff testen** und **Einmal**. Fragt die Galerie beim nächsten Zugriff wieder?
2. Öffne das [Labor](https://alexanderr1991.github.io/Singularity/#lab). Prüfe die Schritte einzeln im Ergebnis. Suche eine Ausnahme. Probiere zum Beispiel einen Wechsel der App und danach einen Widerruf.
3. Ergänze einen vorhandenen Bericht oder öffne über [Mitbauen](https://alexanderr1991.github.io/Singularity/#share) einen Entwurf. Eine zweite Person kann deine Schritte prüfen. Beschreibe auch mögliche Nachteile.

Mit **Strg+K** oder einem Klick ins Zentrum öffnest du die Suche. **Esc** führt zum Orbit zurück. Auf großen Bildschirmen merken sich die drei Arbeitsflächen jeweils das zuletzt gewählte Werkzeug. **Alt+1** bis **Alt+3** wechselt zwischen ihnen. Ziehen und Pfeiltasten drehen den Horizont. Mausrad, **+** und **−** ändern die Ansicht. Eine Pause bleibt lokal gespeichert. Frühere Designlinks öffnen den einheitlichen Orbit.

Notizen bleiben im lokalen Browserspeicher, sofern verfügbar. Die manuellen Simulationen nutzen Sitzungsspeicher. Automatische Prüfläufe beginnen unabhängig davon. Die GitHub-Entwürfe enthalten nur öffentliche Aufgaben und gegebenenfalls die Modellschritte. Erst wenn du den Entwurf auf GitHub abschickst, wird er veröffentlicht.

## English

**How can we build a Linux system people can understand, test and repair?** The [blueprint](https://alexanderr1991.github.io/Singularity/en/vera-os/) separates three things.

- The [Linux console](boot/README.md) boots in an empty x86-64 VM under BIOS and UEFI. It runs in RAM. We ship no installer.
- [Singularity](https://alexanderr1991.github.io/Singularity/?lang=en) is a browser prototype. Try a failed update and a one-time grant. Use the [lab](https://alexanderr1991.github.io/Singularity/?lang=en#lab) to repeat the checks in isolation. These models cannot change your computer or the VM.
- [Proposal 0001](docs/0001-wayland.md) asks how to test a graphical session without root privileges and preserve a working console if graphics fail. This remains open.

Click the centre or use **Ctrl+K** to search. **Esc** returns to the orbit. On larger screens **Alt+1** to **Alt+3** recall the last tool per workspace. A local note stays in your browser. The manual simulations use session storage. [Contribute](CONTRIBUTING.md#english) with steps another person can repeat, a trade-off and a way to undo the change. Drafts on GitHub use public tasks and model outcomes only. Check the draft before posting.

## Project map

| Path | Purpose |
| --- | --- |
| [boot/](boot/) | Linux console, build script and QEMU checks |
| [public/](public/) | Orbit, tools, [simulation rules](public/experiments.js) and [repeatable trials](public/trials.js) |
| [src/](src/) | Bilingual Astro handbook and stable URLs from Vera |
| [docs/](docs/) | Proposals and their test criteria |
| [tests/](tests/) and [scripts/](scripts/) | Model tests, negative cases and browser checks |
| [archive/vera/](archive/vera/) | Earlier experiments kept as source and excluded from the site |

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

Open the URL printed by Astro with the path `/Singularity/`. The desktop test uses Chrome or Chromium. [GitHub Actions](.github/workflows/playground.yml) builds the site and checks both firmware paths before publishing the web files from main. The virtual machine image stays on the temporary runner.

[Source history and licences](LICENSING.md) · [Try a first contribution](CONTRIBUTING.md) · [Open ideas](https://github.com/AlexanderR1991/Singularity/issues)
