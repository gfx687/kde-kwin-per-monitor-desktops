SCRIPT_ID := per-monitor-desktops
PACKAGE_TYPE := KWin/Script
QDBUS := $(shell command -v qdbus-qt6 2>/dev/null || command -v qdbus6 2>/dev/null || command -v qdbus 2>/dev/null)

.PHONY: install reload uninstall shortcuts-cleanup

install:
	@if kpackagetool6 --type $(PACKAGE_TYPE) --show $(SCRIPT_ID) >/dev/null 2>&1; then \
		kpackagetool6 --type $(PACKAGE_TYPE) --upgrade .; \
	else \
		kpackagetool6 --type $(PACKAGE_TYPE) --install .; \
	fi
	@$(MAKE) reload

reload:
	@if [ -z "$(QDBUS)" ]; then \
		echo "qdbus-qt6, qdbus6, or qdbus is required to reload the script." >&2; \
		exit 1; \
	fi
	@$(QDBUS) org.kde.KWin /Scripting \
		org.kde.kwin.Scripting.unloadScript $(SCRIPT_ID) >/dev/null 2>&1 || true
	@for attempt in $$(seq 1 50); do \
		loaded=$$($(QDBUS) org.kde.KWin /Scripting \
			org.kde.kwin.Scripting.isScriptLoaded $(SCRIPT_ID) 2>/dev/null || true); \
		case "$$loaded" in \
			true|1) sleep 0.1 ;; \
			*) break ;; \
		esac; \
	done
	@$(QDBUS) org.kde.KWin /Scripting org.kde.kwin.Scripting.start

uninstall:
	@if [ -n "$(QDBUS)" ]; then \
		$(QDBUS) org.kde.KWin /Scripting \
			org.kde.kwin.Scripting.unloadScript $(SCRIPT_ID) >/dev/null 2>&1 || true; \
	fi
	@kpackagetool6 --type $(PACKAGE_TYPE) --remove $(SCRIPT_ID)

shortcuts-cleanup:
	@echo "Cleaning up stale KWin shortcuts that are no longer registered."
	@echo "Warning: this also removes custom shortcuts from disabled KWin scripts."
	@if [ -z "$(QDBUS)" ]; then \
		echo "qdbus-qt6, qdbus6, or qdbus is required to clean up shortcuts." >&2; \
		exit 1; \
	fi
	@$(QDBUS) org.kde.kglobalaccel /component/kwin \
		org.kde.kglobalaccel.Component.cleanUp
