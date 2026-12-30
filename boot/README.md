# PROMETHEUS · Live 0.2

Ein erstes Stück Linux zum Selberbauen. In einer leeren x86-64-VM lädt GRUB einen Ubuntu-Kernel, ein kleines RAM-Dateisystem und die PROMETHEUS-Konsole. Die Änderungen im RAM gehen beim Ausschalten verloren. Das Profil in `prometheus.toml` beschreibt den Versuch. Die Desktop-Entwürfe aus dem Browser laufen bislang nur dort.

A small Linux console for a disposable x86-64 VM. GRUB loads an Ubuntu kernel and a BusyBox initramfs. The guest uses no hard drive or network. A shutdown discards its changes. There is no installer, graphical session, Secure Boot support claim or hardware release. Run the image only in an empty VM, never on a physical device.

## Ausprobieren · Try it

| Eingabe / Key | Ergebnis / Result |
| --- | --- |
| `36` | 100 von 1.200 Punkten pro Umlauf · 12 cycles |
| `37` | Alle 1.200 Punkte in einem Umlauf · 1 cycle |
| `p` | Profil lesen · Show profile |
| `i` | Linux-Version und Speicher · Kernel and memory |
| `0` | VM ausschalten · Power off the VM |

Zum Einstieg kannst du die Befehle ohne VM prüfen. Der Test spricht direkt mit der Befehlsauswertung und ersetzt Systemauskunft und Abschaltung. Beim Ausbau der Konsole ergänze den Test und die Abfrage im VM-Test gemeinsam.

From the repository root on Linux with Node.js, Bash and sh, test the command loop offline using simulated system info. This checks the console without booting a kernel.

```sh
node --test boot/check.test.cjs
```

## ISO bauen und starten · Build and boot

Use a fresh Ubuntu 24.04 amd64 development VM with standard authenticated package sources. Only dependency installation needs administrator privileges. Run from the repository root. Do not execute `boot/init` by hand.

```sh
sudo apt-get update
sudo apt-get install -y --no-install-recommends grub-pc-bin grub-efi-amd64-bin grub-common grub2-common xorriso mtools cpio fakeroot qemu-system-x86 seabios ovmf python3
bash boot/build.sh
python3 boot/smoke.py
```

The build downloads the current virtual kernel and static BusyBox using APT. See `boot/out/packages.txt` for the downloaded packages and checksums from your run. These inputs change over time. The smoke test checks the local ISO digest, boots that image under SeaBIOS and OVMF in QEMU, verifies firmware and kernel, sends all five commands over serial, and checks for power-off. A timeout fails the test. Read `boot/out/bios.log` and `boot/out/uefi.log` before reporting results.

Für eine interaktive Sitzung nach dem Bau · For an interactive session after the build

```sh
qemu-system-x86_64 -machine q35,accel=tcg -cpu max -m 768 -nic none -boot order=d -cdrom boot/out/PROMETHEUS-live.iso -monitor none -display none -serial stdio -no-reboot
```

## Herkunft und Nachweis · Provenance and evidence

[Alexander Radke, Vera OS Live 0.1, commit 5b830cd](https://github.com/AlexanderR1991/Vera/tree/5b830cd60df5d7911aa6afbbf8d7ff918889aa2f/vera-os) · [Original boot log](https://github.com/AlexanderR1991/Vera/actions/runs/51863129050/job/160342529993).

Am 25. Dezember 2026 startete die ursprüngliche Fassung in QEMU unter BIOS und UEFI mit Linux 6.8.0-163-generic. Beide Starts bestätigten die beiden Umläufe, den Profilwert `auto_reboot = false` und das Ausschalten. Dieses Ergebnis gilt für den verlinkten Stand von Vera.

The historical run covers Vera OS Live 0.1 only. In this port we renamed the image, profile, host and console markers, separated console logic from PID 1, added offline checks and extended the VM test to query system info. A new boot claim requires logs for that exact revision.

Original scripts and changes use the repository's [MIT licence](../LICENSE). Text adapted from the linked Vera README is [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Linux, GRUB and BusyBox retain their own licences. This source experiment ships no binaries. Before releasing an image, collect the corresponding source, licences and notices for the exact components and review the release separately.

[Linux initramfs](https://docs.kernel.org/filesystems/ramfs-rootfs-initramfs.html) · [GRUB](https://manpages.ubuntu.com/manpages/noble/man1/grub-mkrescue.1.html) · [QEMU](https://www.qemu.org/docs/master/system/invocation.html)
