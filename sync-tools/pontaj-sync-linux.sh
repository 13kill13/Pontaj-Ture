#!/usr/bin/env bash
set -euo pipefail
umask 077
if (( $# )); then
  [[ $# == 2 && $1 == --protocol && ( $2 == pontaj-sync://run || $2 == pontaj-sync://run/ ) ]] ||
    { echo "Adresă Pontaj Sync invalidă." >&2; exit 2; }
  read -r -p "Pornești sincronizarea legislației? [d/N] " confirm
  [[ $confirm == [dDyY] ]] || exit 0
  trap 'read -r -p "Enter pentru închidere…" _ || true' EXIT
fi
command -v git >/dev/null && command -v python3 >/dev/null &&
  python3 -c 'import sys, venv; sys.exit(sys.version_info < (3,10))' ||
  { echo "Instalează Git și Python 3.10+ cu venv. Pe Arch folosește sudo pacman -S --needed git python python-pip" >&2; exit 1; }

base="$HOME/.local/share/pontaj-sync"
repo="$base/repo"
remote=https://github.com/13kill13/Pontaj-Ture.git
mkdir -p "$base"
export GIT_TERMINAL_PROMPT=0 PYTHONUTF8=1
if [[ ! -d "$repo/.git" ]]; then
  git clone --depth 1 --sparse --filter=blob:none --single-branch --branch main --no-checkout "$remote" "$repo"
else
  [[ $(git -C "$repo" remote get-url origin) == "$remote" ]] ||
    { echo "Originea copiei locale nu corespunde." >&2; exit 1; }
  if ! git -C "$repo" fetch --depth 1 origin +refs/heads/main:refs/remotes/origin/main; then
    echo "GitHub indisponibil. Folosesc ultima versiune locală a programului." >&2
  fi
fi
git -C "$repo" sparse-checkout set --no-cone '/mcp-legislatie/'
git -C "$repo" checkout --quiet --detach origin/main
python3 "$repo/mcp-legislatie/launcher.py"
