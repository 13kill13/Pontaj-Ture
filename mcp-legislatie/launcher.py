"""Pornire locală pentru Linux, Termux și Windows. Fără dependențe globale pip."""
from contextlib import contextmanager
import os
from pathlib import Path
import re
import subprocess
import sys
import venv

SOURCE = Path(__file__).resolve().parent
HOME = SOURCE.parent.parent


def output_folder(root):
    config = root / ".env"
    pattern = r"[A-Za-z0-9][A-Za-z0-9_-]{0,47}"
    if not config.exists():
        print("Prima pornire. Datele rămân pe dispozitiv. Nu introduce parole sau tokenuri.")
        name = input("Numele dosarului de rezultate [sync]: ").strip() or "sync"
        if not re.fullmatch(pattern, name) or name.lower() in {"repo", "bin", "con", "aux", "nul", "prn"}:
            raise ValueError("Alege un nume simplu, de exemplu sync.")
        with config.open("x", encoding="utf-8") as f:
            f.write("SYNC_OUTPUT=" + name + "\n")
        if os.name != "nt":
            config.chmod(0o600)
    if config.is_symlink() or config.stat().st_size > 512:
        raise ValueError("Fișier .env invalid.")
    match = re.fullmatch(r"SYNC_OUTPUT=(" + pattern + r")", config.read_text(encoding="utf-8-sig").strip())
    if not match or match[1].lower() in {"repo", "bin", "con", "aux", "nul", "prn"}:
        raise ValueError("Fișierul .env trebuie să conțină exclusiv SYNC_OUTPUT=sync sau un nume de dosar similar.")
    out = root / match[1]
    if out.is_symlink() or (out.exists() and not out.is_dir()):
        raise ValueError("Dosarul de rezultate nu poate fi un fișier sau un link.")
    return out


@contextmanager
def single_run():
    # Blocarea la nivel de sistem se eliberează și după o oprire forțată.
    with (HOME / ".sync.lock").open("a+b") as lock:
        try:
            if os.name == "nt":
                import msvcrt
                lock.seek(0)
                msvcrt.locking(lock.fileno(), msvcrt.LK_NBLCK, 1)
            else:
                import fcntl
                fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except OSError:
            raise ValueError("O sincronizare rulează deja.") from None
        yield


def runtime():
    if sys.version_info < (3, 10):
        raise ValueError("Este necesar Python 3.10 sau mai nou.")
    android = sys.platform == "android" or "com.termux" in sys.executable
    folder = HOME / ".venv"
    exe = folder / ("Scripts/python.exe" if os.name == "nt" else "bin/python")
    if not exe.is_file():
        venv.create(folder, with_pip=True, system_site_packages=android)
    requirements = SOURCE / "requirements-sync.txt"
    check = "import requests, lxml.html; from zoneinfo import ZoneInfo; ZoneInfo('Europe/Bucharest')"
    stamp = folder / ".sync-deps"
    version = requirements.read_text(encoding="utf-8") + sys.version
    if (not stamp.is_file() or stamp.read_text(encoding="utf-8") != version
            or subprocess.run([exe, "-c", check], stderr=subprocess.DEVNULL).returncode):
        packages = ["-r", str(requirements)]
        if android:
            # lxml este instalat de pkg. O versiune PyPI ar necesita compilare pe Android.
            packages = [next(x for x in version.splitlines() if x.startswith("requests==")), "tzdata"]
        if not android:
            packages.append("tzdata")
        subprocess.run([exe, "-m", "pip", "install", "--disable-pip-version-check", *packages], check=True)
        subprocess.run([exe, "-c", check], check=True)
        stamp.write_text(version, encoding="utf-8")
    return exe


def main():
    with single_run():
        out = output_folder(HOME)
        exe = runtime()
        print(f"Rezultate în {out}", flush=True)
        code = subprocess.run([exe, SOURCE / "resync.py", "--out", out]).returncode
        if code:
            print("Verificare incompletă. Consultă raportul și data ultimei copii valide.")
        else:
            print("Sincronizare încheiată.")
        print(out / "report.md")
        return code


if __name__ == "__main__":
    os.environ["PYTHONUTF8"] = "1"
    try:
        sys.exit(main())
    except (OSError, ValueError, EOFError, subprocess.CalledProcessError) as error:
        print("Pornire oprită:", error, file=sys.stderr)
        sys.exit(1)
