# Mitbauen · Contribute

Eine Beobachtung genügt. Wähle eine alltägliche Aufgabe wie „Notiz neben dem Terminal behalten“. Probiere dieselbe Aufgabe in zwei Anordnungen. Wo musstest du suchen? Was wurde leichter und für wen könnte es schwerer werden?

1. Öffne den [Spielplatz](https://alexanderr1991.github.io/PROMETHEUS/), öffne **01 Werkstatt**, ändere eine Einstellung und wähle **Entwurf teilen**.
2. Schicke jemandem den Link oder öffne **Idee auf GitHub vorschlagen**. Ergänze einen Test und einen möglichen Nachteil. Prüfe den Text, bevor du ihn veröffentlichst.
3. Bei Problemen reicht ein [Issue](https://github.com/AlexanderR1991/PROMETHEUS/issues/new/choose) mit den Schritten zum Nachstellen. Verzichte auf persönliche Daten, private Dokumente und echte Berechtigungen.

## Ein erster Pull Request

- **Singularity**. Ändere eine Kurve in [public/gravity.js](public/gravity.js). Prüfe in [tests/gravity.test.mjs](tests/gravity.test.mjs), ob die Bahn schließt. Die sieben Werkzeuge müssen auch bei angehaltener Bewegung, mit Tastatur und auf dem Handy erreichbar bleiben.
- **Profil**. Ergänze in [public/profiles.js](public/profiles.js) einen Eintrag in `presets` mit einem deutschen und einem englischen Namen sowie einer neuen Kombination aus den zugelassenen Werten. Teste ihn im Fenster „Mitbauen“. Ein Profil enthält weder ausführbaren Code noch URLs.
- **Experiment**. Beschreibe zuerst, welche Handlung leichter werden soll. Lege in [public/experiments.js](public/experiments.js) eine unabhängige Zustandsfunktion an. Verwende Beispieldaten, biete einen Rückweg und einen Test für den Fehlerfall an. Binde den Versuch in [public/shell.js](public/shell.js) ein.
- **Linux**. Ändere einen kleinen Teil im [Boot-Versuch](boot/). Halte simulierte Ergebnisse, VM-Protokolle und Versuche auf Hardware auseinander.

## English

Pick a task. Try two designs and describe what changed, who benefits and what gets worse. **Share design** gives you a reproducible link and a draft issue. No code is required. Please check the draft for personal details before posting.

To contribute code, start from current main, use a small branch and open a pull request. Try a change to an orbit in [public/gravity.js](public/gravity.js) with a geometry test, a new bilingual profile in the presets array, an isolated experiment with a reset path, a keyboard improvement or a boot test. Keep German and English usable. Test narrow screens, keyboard access and reduced motion. Do not copy proprietary themes, icons or code. Include the sources and terms for new materials.

## Prüfung · Review

Run [the checks in the README](README.md#local-development). Include the steps to reproduce the change, at least one failure case and how to undo it. Tell us which checks you could not run. A maintainer weighs the evidence and decides whether to merge. Popularity alone cannot settle an accessibility trade-off.

[Code under MIT, text under CC BY-SA 4.0](LICENSING.md). Please submit only work you are entitled to contribute. Issues are proposals. We ask before adopting third-party content.
