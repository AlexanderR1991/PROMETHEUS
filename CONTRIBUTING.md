# Mitbauen · Contribute

[Deutsch](#deutsch) · [English](#english) · [Issues](https://github.com/AlexanderR1991/Singularity/issues) · [Pull requests](https://github.com/AlexanderR1991/Singularity/pulls)

## Deutsch

**Ein guter erster Beitrag ist ein Versuch, den jemand anderes wiederholen kann.** Du kannst ihn ohne Programmierkenntnisse machen. Beide Beispiele laufen im Browser mit Beispieldaten. Die [Linux-Konsole](boot/README.md) startet separat in einer leeren VM. App-Rechte und Systemupdates auf einem echten Linux-System sind noch offene Entwicklungsaufgaben.

### Zwei Versuche für den Einstieg

- **[App-Rechte](https://alexanderr1991.github.io/Singularity/#access)**. Wähle **Von vorn**. Teste den Zugriff der Galerie auf Fotos und wähle **Einmal**. Beim zweiten Zugriff muss die Frage erneut erscheinen. Wähle **Ablehnen**. Sind die Beispielnamen jetzt verschwunden?
- **[Updates](https://alexanderr1991.github.io/Singularity/#updates)**. Wähle **Von vorn**, aktiviere **Startfehler simulieren** und wähle **Update auf B**, dann **Neustart testen**. A muss aktiv bleiben. Wiederhole das Update ohne Fehler. Jetzt sollte B laufen und **Zurück zu A** den alten Stand wiederherstellen.

Was war unklar? Wiederhole den Versuch zum Beispiel nur mit der Tastatur. **Von vorn** setzt den jeweiligen Versuch zurück. Ergänze einen vorhandenen Bericht oder öffne über [Mitbauen](https://alexanderr1991.github.io/Singularity/#share) einen Entwurf. Prüfe ihn vor dem öffentlichen Absenden auf persönliche Daten.

### Wie aus einem Vorschlag eine Änderung wird

1. **Beschreiben.** Welche Aufgabe scheitert für wen? Nenne Schritte, Umgebung, Erwartung und Beobachtung. Eine verständlichere Formulierung zählt genauso wie ein Fehlerbericht.
2. **Gegenprüfen.** Eine zweite Person kann den Versuch wiederholen und einen Nachteil suchen. Halte abweichende Ergebnisse im selben Issue fest. Wenn der Fehler auch im ursprünglichen Linux-Projekt auftritt, verlinke dessen Bericht und arbeite dort an der gemeinsamen Lösung.
3. **Ändern.** Starte vom aktuellen `main` mit einem kleinen Branch. Lege dem Pull Request den Test für den Fehlerfall, das Ergebnis und einen Rückweg bei. Trenne Browserbeobachtungen von VM-Protokollen. Benenne ungeprüfte Fälle.
4. **Entscheiden.** Die Projektpflege hält im Issue oder Pull Request fest, was übernommen, verändert, vertagt oder verworfen wurde und warum. Bleibt ein Einwand offen, nenne den nächsten Versuch. Prüfe nach dem Merge die ursprüngliche Aufgabe erneut. Bei einem Rückschritt hilft der dokumentierte Rückweg.

## English

**A useful first contribution is a test someone else can repeat.** No programming experience is needed. Both examples simulate behaviour in a browser using sample data. The [Linux console](boot/README.md) boots separately in an empty VM. Enforcing app permissions and updating an installed Linux system are future work.

### Two tests to try

- **[Permissions](https://alexanderr1991.github.io/Singularity/?lang=en#access)**. Choose **Reset lab**. Test Gallery access to Photos and choose **Once**. The second request should ask again. Choose **Deny**. Have the sample filenames disappeared?
- **[Updates](https://alexanderr1991.github.io/Singularity/?lang=en#updates)**. Choose **Reset lab**, enable **Simulate startup failure**, then select **Update slot B** and **Test restart**. A should stay active. Retry without the fault. B should become active and **Roll back to A** should restore the previous version.

What was unclear? Try again with just a keyboard. **Reset lab** clears that experiment. Add your findings to an existing issue or open a draft through [Contribute](https://alexanderr1991.github.io/Singularity/?lang=en#share). Remove personal details before posting publicly.

### How proposals become changes

1. **Describe the problem.** Who struggles with which task? List the steps, environment, expected result and observation. Clearer wording is a useful contribution too.
2. **Cross-check.** Another person can repeat the test and look for a downside. Record conflicting results in the same issue. If the problem also occurs upstream, link the upstream report and collaborate there on a shared fix.
3. **Make a small change.** Branch from current `main`. Include a test for the failure, results and a reversal plan in the pull request. Keep browser observations separate from VM logs. State what remains untested.
4. **Decide.** Maintainers explain in the issue or pull request what they accepted, revised, deferred or declined and why. For unresolved concerns, name the next test. After merging, repeat the original task. Use the documented reversal plan if the change causes a regression.

## Code und Tests · Code and tests

[Lokale Einrichtung und Prüfungen · Local setup and checks](README.md#local-development) · [Modelle · Models](public/experiments.js) · [Tests](tests/experiments.test.cjs) · [Boot](boot/README.md)

```sh
node --test tests/experiments.test.cjs tests/trials.test.cjs
```

Nenne Quellen und Lizenzen. Reiche nur Inhalte ein, die du beitragen darfst. Credit sources and licences. Submit only material you are entitled to contribute. [MIT · CC BY-SA 4.0](LICENSING.md)
