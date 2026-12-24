#!/data/data/com.termux/files/usr/bin/bash
set -euo pipefail
command -v pkg >/dev/null || { echo "Rulează acest fișier în Termux." >&2; exit 1; }
if ! command -v git >/dev/null || ! python3 -c 'import lxml.html, venv, pip' 2>/dev/null; then
  read -r -p "Instalez în Termux Git, Python, pip și lxml? [d/N] " confirm
  [[ $confirm == [dDyY] ]] || exit 1
  pkg install -y git python python-pip python-lxml
fi
exec bash "$(dirname "$0")/pontaj-sync-linux.sh"
