# 0001 · Wayland in QEMU

**Offener Vorschlag · Open proposal**
[Deutsch](#deutsch) · [English](#english) · [Boot](../boot/README.md) · [Tests](../boot/smoke.py) · [Diskussion / Discussion](https://github.com/AlexanderR1991/Singularity/issues?q=0001+Wayland)

## Deutsch

**Bleibt die Konsole bedienbar, wenn die Grafik abstürzt?** Die VM startet heute eine Linux-Textkonsole, die wir über die serielle Verbindung prüfen. Singularity läuft im Browser. Eine Wayland-Sitzung in der VM fehlt. Der folgende Versuch steht zur Diskussion.

Wir schlagen vor, einen bestehenden Wayland-Compositor und einen kleinen Testclient zu nutzen. So können wir die Sitzungsgrenzen prüfen, bevor wir eine eigene Oberfläche entwickeln. Zusätzliche Pakete, Speicherbedarf und Geräterechte erschweren den bisher kleinen Startversuch. Die Wahl des Compositors ist offen.

### Ein begrenzter Versuch

Nur eine leere VM mit Testdaten verwenden. Keine Festplatte, kein Netzwerk, keine Hostfreigaben. Der grafische Start ist optional.

1. **Ausgangslage.** Den bisherigen Konsolentest unter BIOS und UEFI ohne grafische Sitzung ausführen. Beide Läufe müssen weiterhin bestehen.
2. **Erfolg.** Im Gast Compositor und Client unter einem unprivilegierten Testkonto starten. Effektive Benutzer-IDs und benötigte Gerätezugriffe festhalten. Ein Tastendruck soll einen sichtbaren Zähler von 0 auf 1 setzen. Dann die Sitzung regulär beenden.
3. **Gegenprobe.** Die Sitzung erneut starten und nur den Compositor im Gast abrupt beenden. Ohne Neustart muss die serielle Konsole auf `i` mit der Kernelversion antworten. Kein verwaister Testclient darf weiterlaufen. Mit `0` die VM ausschalten.

**Mitprüfen.** Beschreibe ohne Code, woran du den Ausfall erkennst und wie du die Konsole wiederfindest. Für einen Testbericht nenne Commit, VM-Konfiguration, Ablauf und bereinigtes Protokoll. Benötigt die Sitzung Root-Rechte oder bleibt die Konsole stumm, ist der Vorschlag in dieser Form gescheitert. Bis zur Klärung bleibt der reine Konsolenstart der Rückweg.

## English

**Does the console still respond when graphics crash?** The VM currently boots a Linux text console tested over a serial connection. Singularity runs in a browser. The VM has no Wayland session yet. This experiment is open for discussion.

We propose reusing an existing Wayland compositor and a small test client to check session boundaries before building a custom interface. Extra packages, memory use and device permissions complicate the small boot image. The choice of compositor is open.

### A bounded experiment

Use an empty VM with synthetic data only. No hard disk, networking or host shares. Starting graphics is optional.

1. **Baseline.** Run the existing console test under BIOS and UEFI without a graphical session. Both runs must still pass.
2. **Success.** Start the compositor and client inside the guest under an unprivileged test account. Record effective user IDs and required device access. A keypress should change a visible counter from 0 to 1. End the session normally.
3. **Failure case.** Start the session again and abruptly terminate only the guest compositor. Without rebooting, the serial console must answer `i` with the kernel version. No orphaned test client should remain. Enter `0` to power off the VM.

**Help test the idea.** Without writing code, explain how you would recognise the crash and find the console again. For a test report, include the commit, VM configuration, steps and a sanitised log. If the session requires root or the console stops responding, the proposed approach fails. Booting directly to the console remains the fallback.
