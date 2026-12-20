#!/usr/bin/env python3
"""Reproduce the Axion agent-ready repository census tables.

Download agent-ready-repositories-2026.json beside this script, then run:
    python3 agent-ready-repositories-analysis.py
It prints the comparison tables with Wilson 95% intervals and writes
agent-ready-repositories-2026.csv beside the script.

Census: https://axionventures.com.au/research/agent-ready-repositories

Methodology notes and known limits
----------------------------------
Replication: every table cell on /research/agent-ready-repositories and
/research/agent-ready-repositories-by-stars reproduces from this JSON. The
Wilson 95% intervals printed here are not shown on those pages, which quote
point estimates and counts only.

SIGNALS are presence checks on the root of the default branch, so they are
floors, not measures of whether a project really tests or runs CI:
  - root_test_dir misses tests kept under src/, tests/ inside packages, or the
    per-package layouts common in monorepos. 122 of 200 repositories have no
    root test directory, including 35 of the 74 with 30 or more root entries
    (for example openai/openai-go, 415 root entries).
  - ci_workflows only counts .github/workflows on the default branch. CI
    hosted elsewhere (GitLab, Jenkins, CircleCI, Buildkite) or workflows in a
    non-root path is missed: 17 repositories have a .github directory but no
    detected workflow. Excluding those 17 raises CI from 90% to 97% for the
    agent-file group and from 72% to 81% for the rest, so the gap does not
    depend on them, but the absolute rates are lower bounds.
  - env_committed is false for all 200 repositories, so it carries no
    information in this sample and its interval is essentially 0 to 4%.
  - Presence is not quality: a workflow file can check nothing, a docs
    directory can be empty, and a licence file says nothing about the licence.

AI_TOPICS is an exact-match allowlist of 13 topic strings, not a semantic
classifier. It misses clearly AI-adjacent topics that occur in this dataset,
such as claude-code (14), mcp-server (12), ai-agent (6), prompt-engineering
(6), multi-agent (3) and agentic-ai (3), and 59 repositories carry no topics
at all, so ai_topic is false by default for them. A broader keyword match
tags 76 instead of 66 repositories. The non-AI-topic subgroup result is
stable under that broader definition: CI 89% vs 69% with the allowlist,
90% vs 69% with the broader match.

wilson() is the standard score interval for one proportion. The "diff pp"
column is a difference of two independent proportions with no interval of its
own; for reference, a Newcombe interval for CI plus root tests (45/102 vs
22/98, +21.7 pp) is about +8.6 to +33.7 pp, and for CI alone (+17.7 pp) about
+7.0 to +28.3 pp.
"""
import csv, json, math, statistics
from pathlib import Path

BASE = Path(__file__).resolve().parent
records = [r for r in json.loads((BASE / "agent-ready-repositories-2026.json").read_text())
           if "error" not in r]

# Root-level presence checks (see the limits in the module docstring).
SIGNALS = ["ci_workflows", "root_test_dir", "license", "readme", "security_md_root",
           "contributing", "changelog", "lockfile", "env_example", "env_committed",
           "docker", "gitignore", "docs_dir", "examples_dir", "github_dir"]
# Exact-match topic allowlist, deliberately narrow: it undercounts AI projects
# (see the limits in the module docstring). Extend carefully; changing it moves
# the ai_topic split and the non-AI-topic subgroup.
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
