#!/bin/bash
# =============================================================================
# install_pkgs.sh — auto-install the optional pitch-deck dependency in cloud
# sessions, so a (non-technical) tester never has to run `npm install`.
#
# Wired as a SessionStart hook in .claude/settings.json. Design goals:
#   - Cloud only: no-op on a local machine (CLAUDE_CODE_REMOTE != "true").
#   - Idempotent & fast: skip if the dependency is already on disk.
#   - Never blocks the session: always exits 0, even if the install fails
#     (e.g. the environment's network access is set to "None").
#
# The only dependency is pptxgenjs, needed by `npm run deck`. The core intro
# flow (generate / guardian / bundle / logo) has no dependencies.
# =============================================================================

# Only run in Claude Code on the web; do nothing locally.
if [ "$CLAUDE_CODE_REMOTE" != "true" ]; then
  exit 0
fi

cd "$CLAUDE_PROJECT_DIR" 2>/dev/null || exit 0

# Already installed? Nothing to do.
if [ -d node_modules/pptxgenjs ]; then
  exit 0
fi

echo "[yd-playbook-intro] Installing the pitch-deck dependency (pptxgenjs)…"
# Never fail the session on a package-install hiccup (e.g. no network access).
npm install --no-audit --no-fund >/tmp/yd-npm-install.log 2>&1 || \
  echo "[yd-playbook-intro] npm install did not complete — the deck step will prompt for it if needed. (Check that the environment's network access is 'Trusted'.)"

exit 0
