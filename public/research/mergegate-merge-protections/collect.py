#!/usr/bin/env python3
"""Collect public MergeGate research data from GitHub.

Sample frame: 100 most-starred, non-fork, non-archived repositories with
>20,000 stars and a push in the previous six months (GitHub repository
search, sorted by stars). For each repository we cache:
  - .github/workflows/*.{yml,yaml} from the default branch (contents API
    listing + raw download), and
  - repository rulesets and their details (publicly readable).
Classic branch protection is NOT publicly readable without admin access
(GET .../branches/{branch}/protection returns 401 unauthenticated), so
required checks are only observable where a ruleset declares them.

Polite by design: sequential requests, resumable cache, stops before the
rate limit is exhausted. Set GITHUB_TOKEN to raise the limit; the token is
only used to read public data. No writes are made.
"""
import json, os, sys, time, urllib.request, urllib.error
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "data" / "raw"
UA = "axion-mergegate-research/0.1 (public data; contact via axionventures.com.au)"
TOKEN = os.environ.get("GITHUB_TOKEN", "")

def fetch(url, accept="application/vnd.github+json"):
    headers = {"User-Agent": UA, "Accept": accept}
    if TOKEN:
        headers["Authorization"] = f"Bearer {TOKEN}"
    req = urllib.request.Request(url, headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            body = r.read()
            remaining = r.headers.get("X-RateLimit-Remaining")
            reset = r.headers.get("X-RateLimit-Reset")
            return r.status, body, remaining, reset
    except urllib.error.HTTPError as e:
        return e.code, e.read(), e.headers.get("X-RateLimit-Remaining"), e.headers.get("X-RateLimit-Reset")

def api(url):
    """GET a GitHub API URL; return (status, parsed_json_or_None)."""
    status, body, remaining, reset = fetch(url)
    if remaining is not None and int(remaining) < 3 and status == 200:
        wait = max(0, int(reset or 0) - int(time.time())) + 5
        print(f"  rate limit nearly exhausted; sleeping {wait}s", flush=True)
        time.sleep(min(wait, 3700))
    if status in (403, 429):
        print(f"  rate limited ({status}) on {url}; stopping collection (cache is resumable)", flush=True)
        sys.exit(3)
    try:
        return status, json.loads(body)
    except Exception:
        return status, None

def main():
    RAW.mkdir(parents=True, exist_ok=True)
    frame_path = RAW / "search-frame.json"
    if not frame_path.exists():
        q = "stars:>20000+fork:false+archived:false+pushed:>2026-06-12"
        status, data = api(f"https://api.github.com/search/repositories?q={q}&sort=stars&order=desc&per_page=100&page=1")
        assert status == 200, status
        frame_path.write_text(json.dumps(data))
    frame = json.loads(frame_path.read_text())
    repos = frame["items"]
    print(f"frame: {len(repos)} repos (total matching: {frame.get('total_count')})")
    for i, repo in enumerate(repos, 1):
        full = repo["full_name"]
        slug = full.replace("/", "__")
        dest = RAW / slug
        dest.mkdir(exist_ok=True)
        meta = {"full_name": full, "stars": repo["stargazers_count"],
                "language": repo.get("language"), "default_branch": repo["default_branch"],
                "pushed_at": repo["pushed_at"], "topics": repo.get("topics", []),
                "description": repo.get("description")}
        (dest / "meta.json").write_text(json.dumps(meta, indent=1))
        # workflows
        wf_dir = dest / "workflows"
        if not (dest / "workflows.json").exists():
            status, listing = api(f"https://api.github.com/repos/{full}/contents/.github/workflows?ref={repo['default_branch']}")
            time.sleep(0.4)
            files = []
            if status == 200 and isinstance(listing, list):
                wf_dir.mkdir(exist_ok=True)
                for entry in listing:
                    name = entry["name"]
                    if not name.endswith((".yml", ".yaml")) or entry.get("type") != "file":
                        continue
                    s2, body, _, _ = fetch(entry["download_url"], accept="text/plain")
                    if s2 == 200:
                        (wf_dir / name).write_bytes(body)
                        files.append(name)
                    time.sleep(0.1)
            (dest / "workflows.json").write_text(json.dumps({"status": status, "files": files}))
        # rulesets
        if not (dest / "rulesets.json").exists():
            status, rulesets = api(f"https://api.github.com/repos/{full}/rulesets")
            time.sleep(0.4)
            details = []
            if status == 200 and isinstance(rulesets, list):
                for rs in rulesets:
                    if rs.get("target") != "branch" or rs.get("enforcement") != "active":
                        continue
                    s2, detail = api(f"https://api.github.com/repos/{full}/rulesets/{rs['id']}")
                    time.sleep(0.4)
                    if s2 == 200:
                        details.append(detail)
            (dest / "rulesets.json").write_text(json.dumps({"status": status, "list": rulesets if isinstance(rulesets, list) else [], "details": details}))
        wf = json.loads((dest / "workflows.json").read_text())
        rs = json.loads((dest / "rulesets.json").read_text())
        print(f"[{i}/{len(repos)}] {full}: {len(wf['files'])} workflows, {len(rs['details'])} active branch rulesets", flush=True)
    print("collection complete")

if __name__ == "__main__":
    main()
