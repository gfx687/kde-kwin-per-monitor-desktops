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

function selectDesktop(outputName, desktopNumber) {
  var output = outputByName(outputName);
  var desktop = workspace.desktops[desktopNumber - 1];

  if (!output) {
    print("Per-monitor desktops: output is not available: " + outputName);
    return;
  }
  if (!desktop) {
    print(
      "Per-monitor desktops: desktop " +
        desktopNumber +
        " does not exist on " +
        outputName,
    );
    return;
  }

  workspace.setCurrentDesktopForScreen(desktop, output);
  var windowFocused = focusTopWindowOn(output, desktop);
  focusOutputAndMovePointer(output, windowFocused);
}

function outputLabel(output) {
  var model = output.model || output.manufacturer;
  if (model) {
    return model + " (" + output.name + ")";
  }
  return output.name;
}

function registerForOutput(output, desktopNumber) {
  var outputName = output.name;
  var description =
    "Per-monitor desktops: " +
    outputLabel(output) +
    ": Switch to desktop " +
    desktopNumber;
  var actionId =
    "per-monitor-desktop-" + outputName + "-" + desktopNumber;

  registerShortcut(actionId, description, "", function () {
    selectDesktop(outputName, desktopNumber);
  });
}

var screens = workspace.screens;
for (var screenIndexValue = 0; screenIndexValue < screens.length; ++screenIndexValue) {
  for (var desktopNumber = 1; desktopNumber <= 4; ++desktopNumber) {
    registerForOutput(screens[screenIndexValue], desktopNumber);
  }
}
