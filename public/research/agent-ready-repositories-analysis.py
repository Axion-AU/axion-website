#!/usr/bin/env python3
"""Reproduce the Axion agent-ready repository census tables.

Download agent-ready-repositories-2026.json beside this script, then run:
    python3 agent-ready-repositories-analysis.py
It prints the comparison tables with Wilson 95% intervals and writes
agent-ready-repositories-2026.csv beside the script.

Census: https://axionventures.com.au/research/agent-ready-repositories
"""
import csv, json, math, statistics
from pathlib import Path

BASE = Path(__file__).resolve().parent
records = [r for r in json.loads((BASE / "agent-ready-repositories-2026.json").read_text())
           if "error" not in r]

SIGNALS = ["ci_workflows", "root_test_dir", "license", "readme", "security_md_root",
           "contributing", "changelog", "lockfile", "env_example", "env_committed",
           "docker", "gitignore", "docs_dir", "examples_dir", "github_dir"]
AI_TOPICS = {"ai", "llm", "ai-agents", "agents", "claude", "mcp", "chatgpt",
             "openai", "llms", "generative-ai", "ai-tools", "copilot", "codex"}

for r in records:
    r["ai_topic"] = bool(set(r.get("topics", [])) & AI_TOPICS)
    r["hygiene_score"] = sum(bool(r.get(s)) for s in
                             ["ci_workflows", "root_test_dir", "license", "readme",
                              "contributing", "changelog", "lockfile", "gitignore",
                              "docs_dir"])

def wilson(k, n):
    if n == 0: return (0.0, 0.0)
    p, z = k / n, 1.96
    d = 1 + z * z / n
    c = (p + z * z / (2 * n)) / d
    h = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d
    return (max(0, c - h), min(1, c + h))

def rate(group, signal):
    n = len(group); k = sum(bool(r.get(signal)) for r in group)
    lo, hi = wilson(k, n)
    return k, n, (100 * k / n if n else 0), (100 * lo, 100 * hi)

agent = [r for r in records if r["agent_file"]]
plain = [r for r in records if not r["agent_file"]]
print(f"n={len(records)} agent_file={len(agent)} ({100*len(agent)/len(records):.1f}%) "
      f"no_agent_file={len(plain)}")
for lang in sorted({r['language'] for r in records}):
    g = [r for r in records if r["language"] == lang]
    a = sum(r["agent_file"] for r in g)
    print(f"  {lang}: {a}/{len(g)} agent file ({100*a/len(g):.0f}%)")
print(f"median stars agent={statistics.median(r['stars'] for r in agent):.0f} "
      f"plain={statistics.median(r['stars'] for r in plain):.0f}")
print(f"ai_topic share agent={100*statistics.mean(r['ai_topic'] for r in agent):.0f}% "
      f"plain={100*statistics.mean(r['ai_topic'] for r in plain):.0f}%")
print(f"\n{'signal':<18} {'agent %':>8} {'95% CI':>14} {'plain %':>8} {'95% CI':>14} {'diff pp':>8}")
for s in SIGNALS:
    ka, na, pa, cia = rate(agent, s)
    kp, np_, pp, cip = rate(plain, s)
    print(f"{s:<18} {pa:>7.1f}% {cia[0]:>5.1f}-{cia[1]:<7.1f} {pp:>7.1f}% "
          f"{cip[0]:>5.1f}-{cip[1]:<7.1f} {pa-pp:>+7.1f}   ({ka}/{na} vs {kp}/{np_})")
for label, g in [("agent", agent), ("plain", plain)]:
    scores = [r["hygiene_score"] for r in g]
    print(f"hygiene score /9 {label}: mean {statistics.mean(scores):.2f} "
          f"median {statistics.median(scores):.0f}")
    wf = [r["workflow_count"] or 0 for r in g]
    print(f"workflow files {label}: mean {statistics.mean(wf):.2f} median {statistics.median(wf):.0f}")
# both CI and root tests
for label, g in [("agent", agent), ("plain", plain), ("all", records)]:
    k = sum(bool(r["ci_workflows"]) and bool(r["root_test_dir"]) for r in g)
    k2 = sum(not r["ci_workflows"] and not r["root_test_dir"] for r in g)
    print(f"{label}: CI+root tests {k}/{len(g)} ({100*k/len(g):.1f}%), "
          f"neither {k2}/{len(g)} ({100*k2/len(g):.1f}%)")
# non-AI-topic subgroup
for label, g in [("agent non-AI-topic", [r for r in agent if not r["ai_topic"]]),
                 ("plain non-AI-topic", [r for r in plain if not r["ai_topic"]])]:
    if g:
        k = sum(bool(r["ci_workflows"]) for r in g)
        t = sum(bool(r["root_test_dir"]) for r in g)
        print(f"{label}: n={len(g)} CI {100*k/len(g):.0f}% root tests {100*t/len(g):.0f}%")

cols = ["full_name", "html_url", "language", "stars", "forks", "open_issues",
        "created_at", "updated_at", "ai_topic", "agent_file", "agent_files",
        "hygiene_score", "workflow_count"] + SIGNALS + ["root_entries", "description_chars"]
with open(BASE / "agent-ready-repositories-2026.csv", "w", newline="") as f:
    w = csv.DictWriter(f, fieldnames=cols, extrasaction="ignore")
    w.writeheader()
    for r in records:
        row = dict(r); row["agent_files"] = ";".join(r.get("agent_files", []))
        w.writerow(row)
print("\nwrote agent-ready-repositories-2026.csv")
