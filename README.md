# Per-monitor desktop shortcuts for Plasma Wayland

KDE Plasma added per-monitor virtual desktops in 6.7+ but there is no built-in shortcut / setting to assign specific virtual desktops to specific monitors.

This script discovers all connected monitors when it loads. It registers four
unassigned shortcuts for each monitor:
`Per-monitor desktops: <model> (<connector>): Switch to desktop 1` through `4`.
Assign your own keys in KDE System Settings.

Tested with two monitors, including disconnecting and reconnecting one.

## Installation

1. In **System Settings → Window Management → Virtual Desktops**, create at
   least four virtual desktops, then enable **Switch desktops independently
   for each screen**.
2. Install the package from this directory:

   ```sh
   make install
   ```

   `make install` uses `kpackagetool6` to install a new copy or upgrade an
   existing copy. It then reloads the script.
3. In **KWin Scripts**, enable **Per-monitor desktop shortcuts** if it is not
   enabled. Log out and back in if it does not load immediately.
4. In **System Settings → Keyboard → Shortcuts**, search for
   `per-monitor-desktop`. Each connected monitor has four shortcuts. The
   shortcuts start with no key assignment. Assign the keys that you want.
   Before assigning them, remove any conflicting bindings, especially
   **Activate Task Manager Entry 1** through **4**.
5. Keep `DP-1`, `HDMI-A-1`, and similar connector names in mind. The action
   ID uses the connector name. Your assigned keys stay with that connector.

## Reload after a monitor change

The script discovers monitors only when it loads. If you connect a monitor
later, run:

```sh
make reload
```

This reloads the script without a reinstall. The new monitor gets four
unassigned shortcut entries. Existing key assignments stay if the action IDs
do not change. A new monitor needs its keys assigned one time.

## Uninstall

Run:

```sh
make uninstall
```

This unloads the script and removes the package. Old shortcut entries can stay
in System Settings until cleanup.

To remove stale KWin shortcut entries after an upgrade, run:

```sh
make shortcuts-cleanup
```

This also removes custom shortcuts from disabled KWin scripts.

## Other commands

You can also use `kpackagetool6` and `qdbus-qt6` directly:

```sh
kpackagetool6 --type KWin/Script --upgrade .
qdbus-qt6 org.kde.KWin /Scripting \
  org.kde.kwin.Scripting.unloadScript per-monitor-desktops
qdbus-qt6 org.kde.KWin /Scripting \
  org.kde.kwin.Scripting.start
```

If you installed an earlier copy without a package, use
`kpackagetool6 --type KWin/Script --upgrade .` instead of `--install .`.
