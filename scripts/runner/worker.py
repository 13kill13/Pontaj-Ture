"""On-demand GitHub JIT controller. Runs locally, outside the job containers."""
from contextlib import contextmanager
import fcntl
import json
import os
from pathlib import Path
import re
import secrets
import subprocess as sp
import sys
import time

ROOT = Path(__file__).resolve().parent
REPO = "13kill13/Pontaj-Ture"
FLOW = "resync-legislatie.yml"
BASE = f"repos/{REPO}/actions/"
DOCKER = ["/usr/bin/docker"]
SAFE = ["--cap-drop=ALL", "--security-opt=no-new-privileges", "--read-only",
        "--log-driver=none", "--user=10001:10001", "--restart=no", "--ulimit=core=0",
        "--tmpfs=/tmp:rw,noexec,nosuid,nodev,size=128m,mode=1777"]
MONTH = time.strftime("%Y-%m")


def cmd(*args, data=None, timeout=60, check=True):
    p = sp.run(args, input=data, capture_output=True, timeout=timeout, text=True)
    if check and p.returncode:
        # Never include JIT configuration, session headers or job output in the journal.
        codes = re.findall(r"HTTP [1-5]\d\d", p.stderr)
        raise RuntimeError(f"{Path(args[0]).name} {args[1]} exited {p.returncode} " + " ".join(codes))
    return p.stdout.strip()


def api(path, body=None, *, remove=False):
    opts = ["--method", "DELETE"] if remove else (["--input", "-"] if body else [])
    raw = cmd("/usr/bin/gh", "api", "--hostname", "github.com", BASE+path, *opts,
              data=json.dumps(body) if body else None, timeout=35)
    return json.loads(raw) if raw else {}


def image():
    desc = next(d for d in api("runners/downloads") if d["os"] == "linux" and d["architecture"] == "x64")
    version = re.fullmatch(r"actions-runner-linux-x64-(\d+\.\d+\.\d+)\.tar\.gz", desc["filename"])[1]
    checksum = desc["sha256_checksum"]
    if not re.fullmatch(r"[a-f0-9]{64}", checksum):
        raise ValueError("Invalid official digest")
    tag = f"pontaj-legislatie:{version}-{MONTH}"
    print(f"Runner {version} · verifying image", flush=True)
    cmd(*DOCKER, "build", "--build-arg", "REFRESH="+MONTH, "--build-arg", "VERSION="+version,
        "--build-arg", "CHECKSUM="+checksum, "-t", tag, str(ROOT), timeout=900)
    return cmd(*DOCKER, "image", "inspect", "-f", "{{.Id}}", tag)


def job():
    runs = api("workflows/"+FLOW+"/runs?branch=main&per_page=20")["workflow_runs"]
    for run in runs:
        if (run["status"] not in ("queued", "in_progress", "pending", "waiting", "requested")
                or run["path"] != ".github/workflows/"+FLOW or run["head_branch"] != "main"
                or run["event"] not in ("schedule", "workflow_dispatch")
                or run["repository"]["full_name"] != REPO or (run.get("head_repository") or {}).get("full_name") != REPO):
            continue
        run_id = int(run["id"])
        label = f'pontaj-legislatie-{run_id}-{int(run["run_attempt"])}'
        for item in api(f"runs/{run_id}/jobs")["jobs"]:
            if (item["status"] == "queued" and item["name"] == "resync"
                    and item["labels"] == [label] and not item.get("runner_id")):
                return run_id, label
    return None


@contextmanager
def sandbox(img):
    prefix = "pt-jit-"+secrets.token_hex(6)
    network, proxy = prefix+"-net", prefix+"-proxy"
    cmd(*DOCKER, "network", "create", "--internal", "--opt",
        "com.docker.network.bridge.gateway_mode_ipv4=isolated", network)
    try:
        cmd(*DOCKER, "run", "-d", "--name", proxy, "--network", network, "--network-alias", "outbound",
            *SAFE, "--memory=128m", "--pids-limit=60", "--cpus=0.5",
            img, "timeout", "1700", "python", "/opt/proxy.py", "outbound")
        cmd(*DOCKER, "network", "connect", "bridge", proxy)
        ip = json.loads(cmd(*DOCKER, "inspect", "-f", "{{json .NetworkSettings.Networks}}", proxy))[network]["IPAddress"]
        time.sleep(1)
        if cmd(*DOCKER, "inspect", "-f", "{{.State.Running}}", proxy) != "true":
            raise RuntimeError("HTTPS proxy unavailable")
        endpoint = f"http://{ip}:8181"
        args = [*DOCKER, "run", "--rm", "-i", "--name", prefix, "--network", network, *SAFE,
                "--memory=2400m", "--memory-swap=2400m", "--pids-limit=384", "--cpus=2",
                "--tmpfs=/job:rw,exec,nosuid,nodev,size=1800m,mode=0700,uid=10001,gid=10001"]
        for key in ("http_proxy", "https_proxy", "HTTP_PROXY", "HTTPS_PROXY"):
            args.extend(["-e", key+"="+endpoint])
        yield [*args, img, "timeout", "-k", "10", "1650", "python", "/opt/start.py"]
    finally:
        cmd(*DOCKER, "rm", "-f", prefix, proxy, check=False)
        cmd(*DOCKER, "network", "rm", network, check=False)


def serve(target):
    img = image()
    with sandbox(img) as args:
        if target is None:
            sp.run([*args, "--check"], input="", text=True, timeout=90, check=True)
            return
        if job() != target:
            return
        run_id, label = target
        print(f"Starting isolated job {run_id}", flush=True)
        config = api("runners/generate-jitconfig",
                     {"name":"pt-"+str(run_id)+"-"+secrets.token_hex(3), "runner_group_id":1,
                      "labels":[label], "work_folder":"_work"})
        ident = int(config["runner"]["id"])
        try:
            p = sp.run(args, input=config["encoded_jit_config"]+"\n", timeout=1680, text=True,
                       stdout=sp.PIPE, stderr=sp.STDOUT)
            for marker in ["Connected to GitHub", "Listening for Jobs", "Running job: resync",
                           "result: Succeeded", "result: Failed", "result: Canceled"]:
                if marker in p.stdout:
                    print(marker)
            if p.returncode:
                raise RuntimeError(f"Runner exited {p.returncode}")
        finally:
            # Successful JIT jobs disappear automatically. Clean up failed registrations.
            active = api("runners")["runners"]
            if any(r["id"] == ident and not r["busy"] for r in active):
                api(f"runners/{ident}", remove=True)
        print(f"Job {run_id} finished")


def main():
    os.umask(0o077)
    with (ROOT/".lock").open("a") as f:
        try:
            fcntl.flock(f, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            return
        if sys.argv[1:] == ["--check"]:
            serve(None)
        elif target := job():
            serve(target)


if __name__ == "__main__":
    main()
