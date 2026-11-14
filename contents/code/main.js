var MONITOR_1_NAME = "HDMI-A-1";
var MONITOR_2_NAME = "DP-2";

// KWin resolves the "Switch to Screen N" shortcut with its own output order.
// That order is the output list sorted by output priority. The property
// "workspace.screens" is unsorted and can use a different order.
function orderedScreens() {
  if (workspace.screenOrder && workspace.screenOrder.length > 0) {
    return workspace.screenOrder;
  }
  return workspace.screens;
}

function outputByName(name) {
  var screens = orderedScreens();
  for (var index = 0; index < screens.length; ++index) {
    if (screens[index].name === name) {
      return screens[index];
    }
  }
  return null;
}

function windowIsOnDesktop(window, desktop) {
  if (window.onAllDesktops) {
    return true;
  }
  for (var index = 0; index < window.desktops.length; ++index) {
    if (window.desktops[index].id === desktop.id) {
      return true;
    }
  }
  return false;
}

function focusTopWindowOn(output, desktop) {
  for (var index = workspace.stackingOrder.length - 1; index >= 0; --index) {
    var window = workspace.stackingOrder[index];
    if (
      window.output === output &&
      !window.specialWindow &&
      window.wantsInput &&
      !window.minimized &&
      windowIsOnDesktop(window, desktop)
    ) {
      workspace.activeWindow = window;
      return true;
    }
  }
  return false;
}

function screenIndex(output) {
  var screens = orderedScreens();
  for (var index = 0; index < screens.length; ++index) {
    if (screens[index] === output) {
      return index;
    }
  }
  return -1;
}

function invokeKWinShortcut(name, callback) {
  callDBus(
    "org.kde.kglobalaccel",
    "/component/kwin",
    "org.kde.kglobalaccel.Component",
    "invokeShortcut",
    name,
    callback,
  );
}

function movePointerToActiveOutput() {
  invokeKWinShortcut("MoveMouseToCenter");
}

function focusOutputAndMovePointer(output, windowFocused) {
  // Activating a window makes its output the active output. "MoveMouseToCenter"
  // then warps the pointer to the center of the active output. This path uses
  // no screen index, so it cannot select the wrong monitor.
  if (windowFocused && workspace.activeScreen === output) {
    movePointerToActiveOutput();
    return;
  }

  // No window was activated on the target output. Use the index-based shortcut
  // as a fallback. The index must come from the same order that KWin uses.
  var index = screenIndex(output);
  if (index < 0 || index > 7) {
    print("Per-monitor desktops: cannot focus output index " + index);
    return;
  }

  invokeKWinShortcut("Switch to Screen " + index, function () {
    movePointerToActiveOutput();
  });
}

function selectDesktop(preferredOutputName, fallbackOutputName, desktopNumber) {
  var output =
    outputByName(preferredOutputName) || outputByName(fallbackOutputName);
  var desktop = workspace.desktops[desktopNumber - 1];

  if (!output) {
    print(
      "Per-monitor desktops: neither output is available: " +
        preferredOutputName +
        ", " +
        fallbackOutputName,
    );
    return;
  }
  if (!desktop) {
    print("Per-monitor desktops: desktop " + desktopNumber + " does not exist");
    return;
  }

  workspace.setCurrentDesktopForScreen(desktop, output);
  var windowFocused = focusTopWindowOn(output, desktop);
  focusOutputAndMovePointer(output, windowFocused);
}

function bind(
  name,
  description,
  sequence,
  preferredOutputName,
  fallbackOutputName,
  desktopNumber,
) {
  registerShortcut(name, description, sequence, function () {
    selectDesktop(preferredOutputName, fallbackOutputName, desktopNumber);
  });
}

bind(
  "per-monitor-desktop-1",
  "Monitor 1: switch to desktop 1",
  "Meta+1",
  MONITOR_1_NAME,
  MONITOR_2_NAME,
  1,
);
bind(
  "per-monitor-desktop-2",
  "Monitor 1: switch to desktop 2",
  "Meta+2",
  MONITOR_1_NAME,
  MONITOR_2_NAME,
  2,
);
bind(
  "per-monitor-desktop-3",
  "Monitor 1: switch to desktop 3",
  "Meta+3",
  MONITOR_1_NAME,
  MONITOR_2_NAME,
  3,
);
bind(
  "per-monitor-desktop-4",
  "Monitor 1: switch to desktop 4",
  "Meta+4",
  MONITOR_1_NAME,
  MONITOR_2_NAME,
  4,
);
bind(
  "per-monitor-desktop-5",
  "Monitor 2: switch to desktop 1",
  "Meta+Q",
  MONITOR_2_NAME,
  MONITOR_1_NAME,
  1,
);
bind(
  "per-monitor-desktop-6",
  "Monitor 2: switch to desktop 2",
  "Meta+W",
  MONITOR_2_NAME,
  MONITOR_1_NAME,
  2,
);
bind(
  "per-monitor-desktop-7",
  "Monitor 2: switch to desktop 3",
  "Meta+E",
  MONITOR_2_NAME,
  MONITOR_1_NAME,
  3,
);
bind(
  "per-monitor-desktop-8",
  "Monitor 2: switch to desktop 4",
  "Meta+R",
  MONITOR_2_NAME,
  MONITOR_1_NAME,
  4,
);
