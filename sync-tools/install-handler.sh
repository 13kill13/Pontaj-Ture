#!/usr/bin/env bash
set -euo pipefail
umask 077
command -v xdg-mime >/dev/null || { echo "Instalează xdg-utils." >&2; exit 1; }
src="$(cd -- "$(dirname -- "$0")" && pwd)/pontaj-sync-linux.sh"
[[ -f "$src" ]] || { echo "Extrage tot pachetul lângă pontaj-sync-linux.sh." >&2; exit 1; }
app="$HOME/.local/share/pontaj-sync/bin"
desktop="$HOME/.local/share/applications"
[[ -z "${XDG_DATA_HOME:-}" ]] || desktop="$XDG_DATA_HOME/applications"
entry="$desktop/pontaj-sync.desktop"
if [[ -f "$entry" ]] && ! grep -Fxq 'X-Pontaj-Sync=true' "$entry"; then
  echo "Înregistrarea este deja folosită de o altă aplicație." >&2
  exit 1
fi
mkdir -p "$app" "$desktop"
if [[ "$src" != "$app/pontaj-sync-linux.sh" ]]; then
  install -m 700 "$src" "$app/pontaj-sync-linux.sh"
fi
case "$app" in *[!a-zA-Z0-9._/\ -]*) echo "Calea conține caractere neacceptate în fișierul desktop." >&2; exit 1;; esac
cat > "$entry" <<EOF
[Desktop Entry]
Type=Application
Name=Pontaj Sync
NoDisplay=true
Terminal=true
Exec="$app/pontaj-sync-linux.sh" --protocol %u
MimeType=x-scheme-handler/pontaj-sync;
X-Pontaj-Sync=true
EOF
if command -v update-desktop-database >/dev/null; then update-desktop-database "$desktop"; fi
xdg-mime default pontaj-sync.desktop x-scheme-handler/pontaj-sync
echo "Protocolul pontaj-sync://run este configurat pentru utilizatorul curent."
