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

Static observability limits (documented in produced_names / resolve_reusable):
  - Multi-axis matrices with scalar values are expanded statically
    (cartesian product, then exclude/include), matching GitHub's
    'name (v1, v2, ...)' rendering order. Matrix values containing
    expressions (${{ ... }}) cannot be evaluated from YAML alone and
    fall back to prefix/template matching.
  - Reusable workflows referenced as './.github/workflows/x.yml' are
    resolved recursively (depth-capped) when the callee file is cached,
    producing 'caller / job' check contexts as shown in the GitHub UI.
  - Cross-repository reusable workflows (owner/repo/path@ref) and
    dynamic 'uses:' expressions are not observable from the caller's
    public YAML alone: their callee files are outside the sample.
Outputs data/dataset.csv (one row per repo) and data/findings.json.
"""
import csv, itertools, json, math, re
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

def _expand_matrix(matrix):
    """expand_matrix plus the count of leading cross-product combinations.

    The first returned count entries come from the cartesian product (with
    exclusions and include merges applied); any entries after it were
    appended by include matching no combination.
    """
    axes = {k: v for k, v in matrix.items()
            if k not in ("include", "exclude") and isinstance(v, list)
            and all(isinstance(x, (str, int, float, bool)) for x in v)}
    if not axes:
        return [], 0
    names = list(axes)
    combos = [dict(zip(names, vals)) for vals in itertools.product(*(axes[n] for n in names))]
    for exc in matrix.get("exclude") or []:
        if isinstance(exc, dict):
            combos = [c for c in combos
                      if not all(str(c.get(k)) == str(v) for k, v in exc.items())]
    original = [dict(c) for c in combos]
    appended = []
    for inc in matrix.get("include") or []:
        if not isinstance(inc, dict):
            continue
        merged = False
        for combo, base in zip(combos, original):
            # match against the original combination: added keys never block,
            # original axis values are never overwritten
            if all(k not in base or str(base[k]) == str(v) for k, v in inc.items()):
                combo.update(inc); merged = True
        if not merged:
            appended.append(dict(inc))
    return combos + appended, len(combos)

def expand_matrix(matrix):
    """Statically expand a job matrix to a list of combination dicts.

    Handles multi-axis cartesian products plus include/exclude entries:
      - start with the cartesian product of list-valued axes;
      - an exclude combination removes any combination it matches exactly
        on the keys it mentions;
      - an include combination is matched against the original combinations
        only: it merges into every match, overwriting values added by
        earlier includes but never an original axis value, and is appended
        as a new combination when it matches none. Appended combinations
        take no part in later include merging, matching GitHub's documented
        behaviour.
    Expressions inside matrix values (${{ ... }}) are not evaluable from
    static YAML; such axes are dropped from enumeration and their job
    names stay dynamic-template matches instead.
    """
    return _expand_matrix(matrix)[0]

def label_value(v):
    """Format a matrix value the way GitHub renders it in check names."""
    return str(v).lower() if isinstance(v, bool) else str(v)

def matrix_suffix(combo, axes_order, include_extras=False):
    """Render a matrix combination the way GitHub labels the check run:
    the values joined with ', ' inside parentheses, e.g. '(3.11, ubuntu-latest)'.
    Cross-product combinations carry only their axis values: include-added
    keys are not part of the runner's display name. Appended include entries
    keep every value in the include filter's own key order, so they pass
    include_extras=True; GitHub's MatrixBuilder preserves that order rather
    than re-sorting by axis.
    """
    if include_extras:
        vals = [label_value(v) for v in combo.values()]
    else:
        vals = [label_value(combo[k]) for k in axes_order if k in combo]
    return "(" + ", ".join(vals) + ")"

def matrix_labels(matrix):
    """Check-name suffixes for a static matrix, as GitHub renders them.

    Returns None when the matrix cannot be statically enumerated (an axis
    value is an expression, or the matrix is not a mapping). Cross-product
    combinations render their axis values in axis order; entries that
    include appends without matching a combination render all their values;
    an include-only matrix renders one suffix per include entry.
    """
    if not isinstance(matrix, dict):
        return None
    if any(not isinstance(v, list)
           for k, v in matrix.items()
           if k not in ("include", "exclude")):
        return None
    if any(k in matrix and matrix[k] is not None and not isinstance(matrix[k], list)
           for k in ("include", "exclude")):
        return None
    axes = {k: v for k, v in matrix.items()
            if k not in ("include", "exclude") and isinstance(v, list)}
    if not axes:
        return [matrix_suffix(inc, [], include_extras=True)
                for inc in matrix.get("include") or []
                if isinstance(inc, dict) and inc]
    if any(not isinstance(x, (str, int, float, bool))
           for v in axes.values() for x in v):
        return None
    order = list(axes)
    combos, cross_count = _expand_matrix(matrix)
    labels = []
    for i, combo in enumerate(combos):
        labels.append(matrix_suffix(combo, order, include_extras=i >= cross_count))
    return list(dict.fromkeys(labels))

def caller_labels(base, job):
    """Caller-side check-name labels for a reusable-workflow call job.

    GitHub renders a matrix caller as 'name (v1, v2)', so one caller job can
    produce several context prefixes. Matrices that cannot be statically
    enumerated fall back to the plain job name plus a template label: the
    real context carries an unknown matrix suffix between the caller name and
    the callee segment, and required-context matching must be able to find it
    without matching a bare 'name (' prefix.
    """
    if "${{" in base:
        return [base]
    labels = matrix_labels(((job.get("strategy") or {}).get("matrix") or {}))
    if not labels:
        matrix = (job.get("strategy") or {}).get("matrix")
        if matrix:
            return [base, f"{base} ${{{{ matrix }}}}"]
        return [base]
    return [f"{base} {label}" for label in labels]

def produced_names(wf):
    """Static check names a workflow can produce: name -> [(job_id, job)]."""
    produced, dynamic = {}, 0
    for job_id, job in (wf["jobs"] or {}).items():
        job = job or {}
        base = str(job.get("name", job_id))
        if job.get("uses"):
            # reusable-workflow call: resolved separately by resolve_reusable,
            # but its expression-valued display name still counts as dynamic
            if "${{" in base:
                dynamic += 1
            continue
        if "${{" in base:
            dynamic += 1
            # record template prefix for approximate matching
            produced.setdefault(base, []).append((job_id, job)); continue
        matrix = ((job.get("strategy") or {}).get("matrix") or {})
        if not isinstance(matrix, dict):
            matrix = {}
        axes = {k: v for k, v in matrix.items()
                if k not in ("include", "exclude") and isinstance(v, list)}
        variants = [base]
        labels = matrix_labels(matrix)
        if labels:
            variants = [f"{base} {label}" for label in labels]
            if len(axes) > 1:
                variants.append(base)  # umbrella name still appears before matrix expansion in some UI contexts
        for v in variants:
            produced.setdefault(v, []).append((job_id, job))
    return produced, dynamic

def split_template(template):
    """Split a job-name template into literal parts around ${{ }} spans.

    A span closes at the first }} outside a single-quoted expression string;
    two single quotes inside a string are an escaped quote. An unclosed span
    stays literal so a malformed name never becomes an all-matching wildcard.
    """
    parts = []
    i = 0
    while True:
        start = template.find("${{", i)
        if start < 0:
            parts.append(template[i:])
            return parts
        parts.append(template[i:start])
        j = start + 3
        quoted = False
        while j < len(template):
            if quoted:
                if template.startswith("''", j):
                    j += 2
                    continue
                if template[j] == "'":
                    quoted = False
            elif template[j] == "'":
                quoted = True
            elif template.startswith("}}", j):
                break
            j += 1
        if j >= len(template):
            parts.append(template[start:])
            return parts
        i = j + 2

def template_matches(template, ctx):
    """Match a check context against a job-name template.

    Each ${{ ... }} span is a wildcard, closed by the first }} outside a
    quoted expression string; the remaining literal text must match,
    including separators such as ' / unit'. A non-template name
    matches a matrix-expanded variant by its 'name (' prefix. A wildcard may
    match the empty string (an expression can evaluate to ''), and adjacent
    expressions collapse to one wildcard so an unmatched context cannot
    cause exponential backtracking.
    """
    if "${{" not in template:
        return ctx.startswith(template + " (")
    parts = split_template(template)
    if len("".join(parts).strip()) < 3:
        return False
    pattern = ".*".join(re.escape(part) for part in parts)
    pattern = re.sub(r"(?:\.\*)+", ".*", pattern)
    return re.fullmatch(pattern, ctx) is not None

def resolve_reusable(dest, wf, depth=0, seen=None, entry=None, chain=(), controls=()):
    """Resolve jobs.<id>.uses references to local reusable workflows.

    Only repository-local references ('./.github/workflows/x.yml') can be
    resolved from the cached files, and only when the callee itself was
    cached. Cross-repository reusable workflows (owner/repo/path@ref) are
    not observable from public workflow YAML of the caller alone: the
    callee repository's files are not part of the sample, so the check
    names those jobs produce remain unobservable and continue to surface
    as 'no_workflow_producer_reusable_pattern'. Returns a mapping of
    check-name context -> (callee_wf_dict, job_id, job, entry_wf, chain,
    controls)
    using GitHub's 'caller-job-name / callee-job-name' display convention:
    the left side is the calling job's display name (its `name`, falling
    back to its id), expanded per matrix combination when the caller has a
    static matrix, not the caller workflow's name. entry_wf is the
    workflow that received the event (its triggers carry merge_group and
    path filters), and chain is the caller path of (file, job id) pairs so
    sibling calls and same-named caller jobs stay distinct producers.
    controls is the parallel caller path of (file, job id, job) triples so
    each caller job's `if:` and `needs:` can be audited alongside the leaf.
    """
    out = {}
    if depth > 3:
        return out
    seen = seen or frozenset()
    entry = wf if entry is None else entry
    wf_dir = dest / "workflows"
    for job_id, job in (wf["jobs"] or {}).items():
        job = job or {}
        uses = job.get("uses")
        if not isinstance(uses, str):
            continue
        base_label = str(job.get("name", job_id))
        m = re.match(r"^\./\.github/workflows/([^@]+)$", uses)
        if not m:
            continue  # cross-repo reusable workflow: not observable here
        target = wf_dir / m.group(1)
        if str(target) in seen or not target.exists():
            continue
        try:
            doc = yaml.safe_load(target.read_text(errors="replace")) or {}
        except Exception:
            continue
        if not isinstance(doc, dict):
            continue
        callee = {"file": target.name, "name": doc.get("name", target.stem),
                  "triggers": {"workflow_call": None}, "jobs": doc.get("jobs") or {}}
        path = (*chain, (wf["file"], job_id))
        controls_path = (*controls, (wf["file"], job_id, job))
        # path-local cycle detection: siblings each keep their own path
        nested = resolve_reusable(dest, callee, depth + 1,
                                  seen | {str(target)}, entry, path, controls_path)
        produced, _ = produced_names(callee)
        for caller_label in caller_labels(base_label, job):
            for name, producers in produced.items():
                for cj_id, cj in producers:
                    out.setdefault(f"{caller_label} / {name}", []).append(
                        (callee, cj_id, cj, entry, path, controls_path))
            for ctx, producers in nested.items():
                for callee_wf, cj_id, cj, e, p, c in producers:
                    out.setdefault(f"{caller_label} / {ctx}", []).append(
                        (callee_wf, cj_id, cj, e, p, c))
    return out

def producer_identity(producer):
    """Hashable producer identity: caller path plus leaf source job.

    Two caller paths that render the same check name (same-named caller
    jobs calling different wrappers around one leaf) stay distinct.
    """
    wf, job_id, _job, _entry, chain, _controls = producer
    return (*chain, (wf["file"], job_id))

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
                    all_produced.setdefault(name, []).append((wf, job_id, job, wf, (), ()))
            for ctx, producers in resolve_reusable(dest, wf).items():
                for callee_wf, job_id, job, entry_wf, chain, controls in producers:
                    all_produced.setdefault(ctx, []).append(
                        (callee_wf, job_id, job, entry_wf, chain, controls))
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
                      if len({producer_identity(p) for p in ps}) > 1 and "${{" not in n]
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
                    if template_matches(name, ctx):
                        producers, match = ps, "matrix_or_dynamic"; break
            if not producers:
                ext = any(h in ctx.lower() for h in EXTERNAL_HINTS)
                code = ("no_workflow_producer_reusable_pattern" if " / " in ctx else
                        "no_workflow_producer_external_hint" if ext else
                        "no_workflow_producer_unexplained")
                b_findings.append({"context": ctx, "code": code})
                continue
            for wf, job_id, job, entry_wf, _chain, caller_jobs in producers:
                if path_filtered(entry_wf):
                    b_findings.append({"context": ctx, "code": "path_filtered_producer", "workflow": entry_wf["file"]})
                if merge_queue and "merge_group" not in entry_wf["triggers"]:
                    b_findings.append({"context": ctx, "code": "missing_merge_group", "workflow": entry_wf["file"]})
                # audit every job on the call chain, not only the leaf callee
                for path_file, path_job_id, path_job in (*caller_jobs, (wf["file"], job_id, job)):
                    gc = gate_class(path_job)
                    if gc in ("unsafe_always", "skipped_on_failure"):
                        b_findings.append({"context": ctx, "code": f"aggregate_gate_{gc}", "workflow": path_file, "job": path_job_id})
                    if path_job.get("if") and not path_job.get("needs"):
                        b_findings.append({"context": ctx, "code": "conditional_producer_job", "workflow": path_file, "job": path_job_id})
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
