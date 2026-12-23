#!/usr/bin/env python3
"""Tests for the matrix and reusable-workflow handling in analyze.py.

Runs against small synthetic workflow fixtures, not the cached sample.
Usage: python3 test_analyze.py
"""
import sys, tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from analyze import expand_matrix, matrix_suffix, produced_names, resolve_reusable

failures = []

def check(label, cond):
    if cond:
        print(f"ok   {label}")
    else:
        failures.append(label)
        print(f"FAIL {label}")

# --- expand_matrix: multi-axis cartesian product ---
m = {"python": ["3.10", "3.11"], "os": ["ubuntu-latest", "windows-latest"]}
combos = expand_matrix(m)
check("two-axis matrix expands to 4 combinations", len(combos) == 4)
check("cartesian product covers every axis pairing",
      {tuple(sorted(c.items())) for c in combos} ==
      {(("os", "ubuntu-latest"), ("python", "3.10")),
       (("os", "ubuntu-latest"), ("python", "3.11")),
       (("os", "windows-latest"), ("python", "3.10")),
       (("os", "windows-latest"), ("python", "3.11"))})

# --- exclude removes exact matches ---
m2 = dict(m, exclude=[{"python": "3.10", "os": "windows-latest"}])
combos2 = expand_matrix(m2)
check("exclude drops the matching combination", len(combos2) == 3)
check("exclude keeps other 3.10 combinations",
      any(c["python"] == "3.10" for c in combos2))

# --- include merges into matching combo / appends otherwise ---
m3 = {"python": ["3.11"], "include": [{"python": "3.11", "experimental": True},
                                       {"python": "3.12", "experimental": True}]}
combos3 = expand_matrix(m3)
check("include merges matching and appends new", len(combos3) == 2)
check("include merge carries the extra key",
      any(c.get("experimental") is True and c["python"] == "3.11" for c in combos3))

# --- expression-valued axes are not statically enumerable ---
m4 = {"python": ["3.11"], "ver": "${{ matrix.python }}"}
check("expression axis dropped from enumeration", len(expand_matrix(m4)) == 1)

# --- produced_names: multi-axis names match GitHub's rendering ---
wf = {"file": "ci.yml", "name": "CI", "triggers": {"pull_request": None},
      "jobs": {"test": {"name": "test", "strategy": {"matrix": dict(m)}}}}
prod, dyn = produced_names(wf)
check("multi-axis variant names produced",
      "test (3.10, ubuntu-latest)" in prod and "test (3.11, windows-latest)" in prod)
check("no dynamic names in a static matrix", dyn == 0)

wf_dyn = {"file": "ci.yml", "name": "CI", "triggers": {"pull_request": None},
          "jobs": {"build": {"name": "build (${{ matrix.os }})"}}}
prod2, dyn2 = produced_names(wf_dyn)
check("dynamic template name counted", dyn2 == 1)
check("dynamic template still indexed by template", "build (${{ matrix.os }})" in prod2)

# --- uses: jobs are skipped by produced_names (resolved separately) ---
wf_uses = {"file": "ci.yml", "name": "CI", "triggers": {"pull_request": None},
           "jobs": {"lint": {"uses": "./.github/workflows/reusable.yml"}}}
prod3, dyn3 = produced_names(wf_uses)
check("uses: job not double-counted as a direct producer", prod3 == {})

# --- resolve_reusable: local reference resolves to 'caller job / callee job' ---
with tempfile.TemporaryDirectory() as tmp:
    dest = Path(tmp)
    wf_dir = dest / "workflows"
    wf_dir.mkdir()
    (wf_dir / "reusable.yml").write_text(
        "name: Reusable\non:\n  workflow_call:\njobs:\n  lint:\n    name: Lint\n    steps: []\n")
    out = resolve_reusable(dest, wf_uses)
    check("local reusable workflow resolved under the caller job id", "lint / Lint" in out)
    callee_wf, cj_id, cj = out["lint / Lint"][0]
    check("producer is the callee job", cj_id == "lint" and callee_wf["file"] == "reusable.yml")

    # the caller's display name wins over its id, matching GitHub's rendering
    wf_named = {"file": "ci.yml", "name": "CI", "triggers": {"pull_request": None},
                "jobs": {"lint-call": {"name": "Lint caller", "uses": "./.github/workflows/reusable.yml"}}}
    out_named = resolve_reusable(dest, wf_named)
    check("caller job display name is used, not the workflow name",
          "Lint caller / Lint" in out_named and "CI / Lint" not in out_named)

    # nested chain: caller -> middle -> inner
    (wf_dir / "middle.yml").write_text(
        "name: Middle\non:\n  workflow_call:\njobs:\n  inner-call:\n    uses: ./.github/workflows/reusable.yml\n")
    wf_chain = {"file": "ci.yml", "name": "CI", "triggers": {"pull_request": None},
                "jobs": {"mid": {"uses": "./.github/workflows/middle.yml"}}}
    out_chain = resolve_reusable(dest, wf_chain)
    check("nested chain yields 'mid / inner-call / Lint'", "mid / inner-call / Lint" in out_chain)

    # cross-repo reference is unobservable: nothing resolved, no error
    wf_ext = {"file": "ci.yml", "name": "CI", "triggers": {"pull_request": None},
              "jobs": {"ext": {"uses": "owner/repo/.github/workflows/x.yml@main"}}}
    check("cross-repo reusable workflow left unresolved", resolve_reusable(dest, wf_ext) == {})

# --- recursion terminates on self-referencing loops ---
with tempfile.TemporaryDirectory() as tmp:
    dest = Path(tmp)
    wf_dir = dest / "workflows"
    wf_dir.mkdir()
    (wf_dir / "loop.yml").write_text(
        "name: Loop\non:\n  workflow_call:\njobs:\n  self:\n    uses: ./.github/workflows/loop.yml\n")
    wf_loop = {"file": "loop.yml", "name": "Loop", "triggers": {"pull_request": None},
               "jobs": {"self": {"uses": "./.github/workflows/loop.yml"}}}
    out_loop = resolve_reusable(dest, wf_loop)
    check("self-referencing chain terminates without findings beyond depth cap",
          isinstance(out_loop, dict))

print()
if failures:
    print(f"{len(failures)} failure(s)")
    sys.exit(1)
print("all tests passed")
