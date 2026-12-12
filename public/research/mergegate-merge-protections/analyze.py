#!/usr/bin/env python3
"""Analyse cached public data (see collect.py) for MergeGate research.

Two tiers, kept separate because visibility differs:
  A. Workflow-observable risk patterns in every repo with PR workflows:
     path-filtered PR workflows, aggregate gates that can pass or be
     skipped when dependencies fail, duplicate check names, job-level
     conditions that can skip a job, merge_group coverage.
  B. Ruleset-visible required checks (only where an active branch ruleset
     applying to the default branch declares required_status_checks):
     each required context audited against workflow-produced check names,
     reusing the MergeGate prototype's logic. Classic branch protection
     is not public, so tier B is a visible subset, not the population.
Outputs data/dataset.csv (one row per repo) and data/findings.json.
"""
import csv, json, math, re
from collections import Counter
from pathlib import Path
import yaml

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "data" / "raw"

EXTERNAL_HINTS = ["codecov", "cla", "dependabot", "vercel", "netlify", "circleci",
                  "buildkite", "azure", "appveyor", "travis", "sonar", "snyk",
                  "codeclimate", "gitguardian", "socket", "deepsource", "mergify",
                  "kodiak", "bulldozer", "graphite", "linear", "changeset",
                  "semantic", "commitlint", "dco", "signed-off", "license",
                  "renovate", "pre-commit", "all-contributors", "wip", "draft"]

def wilson(k, n):
    if n == 0: return (None, None)
    z = 1.96; p = k / n
    d = 1 + z * z / n
    c = (p + z * z / (2 * n)) / d
    m = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d
    return (round(max(0, c - m) * 100, 1), round(min(1, c + m) * 100, 1))

def load_workflows(dest):
    out = []
    wf_dir = dest / "workflows"
    if not wf_dir.exists(): return out
    for p in sorted(wf_dir.glob("*.y*ml")):
        try:
            doc = yaml.safe_load(p.read_text(errors="replace")) or {}
        except Exception:
            out.append({"file": p.name, "parse_error": True, "triggers": {}, "jobs": {}})
            continue
        if not isinstance(doc, dict):
            out.append({"file": p.name, "parse_error": True, "triggers": {}, "jobs": {}}); continue
        trig = doc.get("on", doc.get(True, {}))
        if isinstance(trig, str): trig = {trig: None}
        elif isinstance(trig, list): trig = {t: None for t in trig}
        out.append({"file": p.name, "name": doc.get("name", p.stem),
                    "triggers": trig or {}, "jobs": doc.get("jobs") or {}})
    return out

def produced_names(wf):
    """Static check names a workflow can produce: name -> [(job_id, job)]."""
    produced, dynamic = {}, 0
    for job_id, job in (wf["jobs"] or {}).items():
        job = job or {}
        base = str(job.get("name", job_id))
        if "${{" in base:
            dynamic += 1
            # record template prefix for approximate matching
            produced.setdefault(base, []).append((job_id, job)); continue
        matrix = ((job.get("strategy") or {}).get("matrix") or {})
        axes = {k: v for k, v in matrix.items() if k not in ("include", "exclude") and isinstance(v, list)}
        variants = [base]
        if len(axes) == 1:
            (axis, values), = axes.items()
            variants = [f"{base} ({v})" for v in values]
        elif axes or matrix.get("include"):
            variants = [base]  # matrix variants exist but not statically enumerable here
        for v in variants:
            produced.setdefault(v, []).append((job_id, job))
    return produced, dynamic

def is_pr_workflow(wf):
    return "pull_request" in wf["triggers"] or "pull_request_target" in wf["triggers"]

def path_filtered(wf):
    for key in ("pull_request", "pull_request_target"):
        cfg = wf["triggers"].get(key)
        if isinstance(cfg, dict) and (cfg.get("paths") or cfg.get("paths-ignore")):
            return True
    return False

def gate_class(job):
    """Classify an aggregate (needs:) job."""
    if not job.get("needs"): return None
    cond = str(job.get("if", ""))
    body = json.dumps(job)  # steps, env, outputs, with: needs.* may appear in any
    inspects = "needs." in body or "toJSON(needs)" in body or "failure()" in body
    if "always()" in cond and not inspects:
        return "unsafe_always"      # runs and can pass when dependencies failed
    if "always()" not in cond and "failure()" not in cond and "!cancelled()" not in cond:
        return "skipped_on_failure" # skipped when a dependency fails
    return "guarded"

def main():
    rows, tier_b = [], []
    for dest in sorted(p for p in RAW.iterdir() if p.is_dir()):
        if not (dest / "rulesets.json").exists() or not (dest / "workflows.json").exists():
            continue  # incomplete collection; rerun collect.py
        meta = json.loads((dest / "meta.json").read_text())
        wfs = load_workflows(dest)
        pr_wfs = [w for w in wfs if is_pr_workflow(w)]
        all_produced, dynamic_jobs = {}, 0
        for wf in pr_wfs:
            prod, dyn = produced_names(wf)
            dynamic_jobs += dyn
            for name, producers in prod.items():
                for job_id, job in producers:
                    all_produced.setdefault(name, []).append((wf, job_id, job))
        gates = Counter()
        conditional_jobs = 0
        for wf in pr_wfs:
            for job_id, job in (wf["jobs"] or {}).items():
                job = job or {}
                gc = gate_class(job)
                if gc: gates[gc] += 1
                if job.get("if") and not job.get("needs"):
                    conditional_jobs += 1
        duplicates = [n for n, ps in all_produced.items()
                      if len({(w["file"], j) for w, j, _ in ps}) > 1 and "${{" not in n]
        # rulesets
        rs = json.loads((dest / "rulesets.json").read_text())
        required, merge_queue, ruleset_applies = [], False, False
        for detail in rs.get("details", []):
            cond = ((detail.get("conditions") or {}).get("ref_name") or {})
            include = cond.get("include") or []
            applies = any(x in ("~DEFAULT_BRANCH", "~ALL", f"refs/heads/{meta['default_branch']}") for x in include)
            if not applies: continue
            ruleset_applies = True
            for rule in detail.get("rules", []):
                if rule.get("type") == "merge_queue": merge_queue = True
                if rule.get("type") == "required_status_checks":
                    for c in (rule.get("parameters") or {}).get("required_status_checks", []):
                        required.append(c.get("context"))
        required = sorted(set(r for r in required if r))
        # tier B audit
        b_findings = []
        for ctx in required:
            producers = all_produced.get(ctx)
            match = "exact" if producers else None
            if not producers:
                # matrix variant of a known base, or dynamic template
                for name, ps in all_produced.items():
                    prefix = name.split("${{")[0].strip()
                    if ctx.startswith(name + " (") or ("${{" in name and len(prefix) >= 3 and ctx.startswith(prefix)):
                        producers, match = ps, "matrix_or_dynamic"; break
            if not producers:
                ext = any(h in ctx.lower() for h in EXTERNAL_HINTS)
                code = ("no_workflow_producer_reusable_pattern" if " / " in ctx else
                        "no_workflow_producer_external_hint" if ext else
                        "no_workflow_producer_unexplained")
                b_findings.append({"context": ctx, "code": code})
                continue
            for wf, job_id, job in producers:
                if path_filtered(wf):
                    b_findings.append({"context": ctx, "code": "path_filtered_producer", "workflow": wf["file"]})
                if merge_queue and "merge_group" not in wf["triggers"]:
                    b_findings.append({"context": ctx, "code": "missing_merge_group", "workflow": wf["file"]})
                gc = gate_class(job)
                if gc in ("unsafe_always", "skipped_on_failure"):
                    b_findings.append({"context": ctx, "code": f"aggregate_gate_{gc}", "workflow": wf["file"], "job": job_id})
                if job.get("if") and not job.get("needs"):
                    b_findings.append({"context": ctx, "code": "conditional_producer_job", "workflow": wf["file"], "job": job_id})
        row = {
            "repo": meta["full_name"], "stars": meta["stars"], "language": meta["language"],
            "default_branch": meta["default_branch"],
            "workflows": len(wfs), "pr_workflows": len(pr_wfs),
            "path_filtered_pr_workflows": sum(1 for w in pr_wfs if path_filtered(w)),
            "merge_group_pr_workflows": sum(1 for w in pr_wfs if "merge_group" in w["triggers"]),
            "aggregate_gates": sum(gates.values()),
            "gates_unsafe_always": gates["unsafe_always"],
            "gates_skipped_on_failure": gates["skipped_on_failure"],
            "gates_guarded": gates["guarded"],
            "conditional_jobs": conditional_jobs,
            "duplicate_check_names": len(duplicates),
            "dynamic_job_names": dynamic_jobs,
            "active_branch_rulesets": len(rs.get("details", [])),
            "ruleset_applies_default": ruleset_applies,
            "merge_queue_rule": merge_queue,
            "required_checks_visible": len(required),
            "tier_b_findings": len(b_findings),
        }
        rows.append(row)
        if required:
            tier_b.append({"repo": meta["full_name"], "required": required,
                           "merge_queue": merge_queue, "findings": b_findings})
    # summary
    pr = [r for r in rows if r["pr_workflows"] > 0]
    def stat(label, subset, pred):
        k = sum(1 for r in subset if pred(r)); n = len(subset)
        return {"label": label, "k": k, "n": n,
                "pct": round(100 * k / n, 1) if n else None, "ci95": wilson(k, n)}
    summary = {
        "sample_repos": len(rows),
        "with_workflows": sum(1 for r in rows if r["workflows"] > 0),
        "with_pr_workflows": len(pr),
        "tier_a": [
            stat(">=1 path-filtered PR workflow", pr, lambda r: r["path_filtered_pr_workflows"] > 0),
            stat(">=1 aggregate gate job", pr, lambda r: r["aggregate_gates"] > 0),
            stat(">=1 unsafe always() gate", pr, lambda r: r["gates_unsafe_always"] > 0),
            stat(">=1 gate skipped on dependency failure", pr, lambda r: r["gates_skipped_on_failure"] > 0),
            stat(">=1 duplicate check name", pr, lambda r: r["duplicate_check_names"] > 0),
            stat(">=1 conditional (if:) job in PR workflows", pr, lambda r: r["conditional_jobs"] > 0),
            stat("any merge_group trigger on PR workflows", pr, lambda r: r["merge_group_pr_workflows"] > 0),
            stat("no merge_group trigger anywhere in PR workflows", pr, lambda r: r["merge_group_pr_workflows"] == 0),
        ],
        "rulesets": {
            "repos_with_active_branch_ruleset": sum(1 for r in rows if r["active_branch_rulesets"] > 0),
            "ruleset_applies_to_default": sum(1 for r in rows if r["ruleset_applies_default"]),
            "repos_with_visible_required_checks": len(tier_b),
            "total_visible_required_checks": sum(len(t["required"]) for t in tier_b),
            "merge_queue_repos": sum(1 for r in rows if r["merge_queue_rule"]),
        },
        "tier_b_finding_codes": Counter(f["code"] for t in tier_b for f in t["findings"]),
        "tier_b_repos_with_findings": sum(1 for t in tier_b if t["findings"]),
    }
    summary["tier_b_finding_codes"] = dict(summary["tier_b_finding_codes"])
    (ROOT / "data" / "findings.json").write_text(json.dumps(
        {"summary": summary, "tier_b": tier_b}, indent=1))
    with open(ROOT / "data" / "dataset.csv", "w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0].keys())); w.writeheader(); w.writerows(rows)
    print(json.dumps(summary, indent=1))

if __name__ == "__main__":
    main()
