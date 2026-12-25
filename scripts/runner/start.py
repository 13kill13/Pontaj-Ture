"""One job only. No configuration is sent via Docker arguments, mounts or logs."""
import os
import shutil
import sys
import venv

if os.getuid() == 0 or os.path.exists("/var/run/docker.sock"):
    raise SystemExit("Unsafe container")
if sys.argv[1:] == ["--check"]:
    import socket
    import urllib.request
    for target in ("https://api.github.com", "https://legislatie.just.ro/apiws/FreeWebService.svc?wsdl"):
        req = urllib.request.Request(target, headers={"User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/133.0.0.0 Safari/537.36"})
        with urllib.request.urlopen(req, timeout=30) as r:
            print(target.split("/")[2], r.status)
    try:
        socket.create_connection(("1.1.1.1",443), timeout=1).close()
    except OSError:
        pass
    else:
        raise SystemExit("Unexpected direct connectivity")
    try:
        urllib.request.urlopen("https://127.0.0.1/", timeout=3)
    except OSError as err:
        if "403" not in str(err):
            raise
    else:
        raise SystemExit("Proxy allowed loopback")
    print("Network isolation OK")
    sys.exit(0)

secret = sys.stdin.readline(131072).strip()
if not secret:
    raise SystemExit("Missing JIT configuration")
venv.create("/job/.venv", with_pip=True)
os.environ["PATH"] = "/job/.venv/bin:" + os.environ["PATH"]
shutil.copytree("/opt/runner", "actions", symlinks=True)
os.chdir("actions")
os.environ["ACTIONS_RUNNER_INPUT_JITCONFIG"] = secret
os.execv("bin/Runner.Listener", ["Runner.Listener", "run"])
