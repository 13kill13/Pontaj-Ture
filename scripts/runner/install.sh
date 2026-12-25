#!/usr/bin/env bash
# Instalare per utilizator. Rulează numai dintr-o copie verificată a proiectului.
set -euo pipefail
umask 077
cd -- "$(dirname -- "$0")"
[[ $(uname -m) == x86_64 && $EUID -ne 0 ]] || { echo "Folosește contul normal de pe Linux x64."; exit 1; }
for tool in /usr/bin/gh /usr/bin/docker /usr/bin/python3 /usr/bin/systemctl; do
  [[ -x $tool ]] || { echo "Lipsește $tool"; exit 1; }
done
docker info --format '{{.ServerVersion}}'
[[ $(gh api repos/13kill13/Pontaj-Ture --jq .permissions.admin) == true ]] ||
  { echo "Este necesar un cont GitHub autorizat pentru administrarea runnerilor."; exit 1; }
destination="$HOME/.local/share/pontaj-legislatie-runner"
units="$HOME/.config/systemd/user"
if systemctl --user is-active --quiet pontaj-legislatie.service; then
  echo "Verificare în desfășurare. Încearcă din nou după finalizare."
  exit 1
fi
install -d -m 700 "$destination"
mkdir -p "$units"
install -m 644 .dockerignore Dockerfile worker.py start.py proxy.py "$destination/"
/usr/bin/python3 -I -B "$destination/worker.py" --check
install -m 600 pontaj-legislatie.service pontaj-legislatie.timer "$units/"
systemctl --user daemon-reload
systemctl --user enable --now pontaj-legislatie.timer
systemctl --user start pontaj-legislatie.service
systemctl --user list-timers pontaj-legislatie.timer --no-pager
