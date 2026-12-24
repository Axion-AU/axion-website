#!/usr/bin/env python3
"""Tests for the matrix and reusable-workflow handling in analyze.py.

Runs against small synthetic workflow fixtures, not the cached sample.
Usage: python3 test_analyze.py
"""
import sys, tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from analyze import (expand_matrix, produced_names, resolve_reusable, producer_identity,
                     caller_labels, matrix_labels, template_matches)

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

# --- include is matched against the original combinations, not mutated ones ---
m_inc = {"fruit": ["apple", "pear"], "animal": ["cat", "dog"],
         "include": [{"color": "green"}, {"color": "pink", "animal": "cat"}]}
combos_inc = expand_matrix(m_inc)
check("include override keeps the original four combinations", len(combos_inc) == 4)
check("later include overwrites a value added by an earlier include",
      sum(1 for c in combos_inc if c.get("color") == "pink") == 2 and
      sum(1 for c in combos_inc if c.get("color") == "green") == 2)

# --- appended include combinations take no part in later merging ---
m_app = {"fruit": ["apple"],
         "include": [{"fruit": "banana"}, {"fruit": "banana", "animal": "cat"}]}
check("appended include combinations stay separate", len(expand_matrix(m_app)) == 3)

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
    callee_wf, cj_id, cj, entry_wf, chain, caller_jobs = out["lint / Lint"][0]
    check("producer is the callee job", cj_id == "lint" and callee_wf["file"] == "reusable.yml")
    check("entrypoint workflow carried separately from the callee",
          entry_wf is wf_uses and callee_wf["triggers"] == {"workflow_call": None})
    check("caller path starts at the entrypoint job", chain == (("ci.yml", "lint"),))
    check("caller job controls carried alongside the caller path",
          len(caller_jobs) == 1 and caller_jobs[0][:2] == ("ci.yml", "lint")
          and caller_jobs[0][2] is wf_uses["jobs"]["lint"])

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
    nested_controls = out_chain["mid / inner-call / Lint"][0][5]
    check("nested chain carries every caller job's controls in order",
          tuple(c[:2] for c in nested_controls) == (("ci.yml", "mid"), ("middle.yml", "inner-call")))

    # cross-repo reference is unobservable: nothing resolved, no error
    wf_ext = {"file": "ci.yml", "name": "CI", "triggers": {"pull_request": None},
              "jobs": {"ext": {"uses": "owner/repo/.github/workflows/x.yml@main"}}}
    check("cross-repo reusable workflow left unresolved", resolve_reusable(dest, wf_ext) == {})

    # matrix caller expands to one context per combination
    wf_matrix = {"file": "ci.yml", "name": "CI", "triggers": {"pull_request": None},
                 "jobs": {"lint": {"name": "lint", "uses": "./.github/workflows/reusable.yml",
                                    "strategy": {"matrix": {"python": ["3.11", "3.12"]}}}}}
    out_matrix = resolve_reusable(dest, wf_matrix)
    check("matrix caller expands to one context per combination",
          "lint (3.11) / Lint" in out_matrix and "lint (3.12) / Lint" in out_matrix)

    # expression-valued caller matrix is not a mapping: fall back, no crash
    wf_str_matrix = {"file": "ci.yml", "name": "CI", "triggers": {"pull_request": None},
                     "jobs": {"call": {"name": "Call", "uses": "./.github/workflows/reusable.yml",
                                       "strategy": {"matrix": "${{ fromJSON(needs.setup.outputs.m) }}"}}}}
    out_str = resolve_reusable(dest, wf_str_matrix)
    check("string matrix caller falls back to the plain label", "Call / Lint" in out_str)
    check("dynamic caller label is also a matchable template",
          "Call ${{ matrix }} / Lint" in out_str)
    check("dynamic caller template matches the rendered context",
          template_matches("Call ${{ matrix }} / Lint", "Call (3.11) / Lint"))
    check("dynamic caller template keeps the callee segment",
          not template_matches("Call ${{ matrix }} / Lint", "Call (3.11) / Other"))
    check("dynamic caller template does not match a bare prefix",
          not template_matches("Call ${{ matrix }} / Lint", "Call (3.11)"))

    # sibling calls to the same cached workflow both resolve
    (wf_dir / "shared.yml").write_text(
        "name: Shared\non:\n  workflow_call:\njobs:\n  inner:\n    name: Inner\n    steps: []\n")
    wf_siblings = {"file": "ci.yml", "name": "CI", "triggers": {"pull_request": None},
                   "jobs": {"a": {"name": "build-a", "uses": "./.github/workflows/shared.yml"},
                            "b": {"name": "build-b", "uses": "./.github/workflows/shared.yml"}}}
    out_sib = resolve_reusable(dest, wf_siblings)
    check("sibling calls to the same workflow both resolve",
          "build-a / Inner" in out_sib and "build-b / Inner" in out_sib)

    # same-named caller jobs through different wrappers stay distinct producers
    (wf_dir / "leaf.yml").write_text(
        "name: Leaf\non:\n  workflow_call:\njobs:\n  lint:\n    name: Lint\n    steps: []\n")
    for wrapper in ("wrapper-a.yml", "wrapper-b.yml"):
        (wf_dir / wrapper).write_text(
            f"name: {wrapper}\non:\n  workflow_call:\njobs:\n  invoke:\n    uses: ./.github/workflows/leaf.yml\n")
    wf_paths = {"file": "ci.yml", "name": "CI", "triggers": {"pull_request": None},
                "jobs": {"shared-a": {"name": "Shared", "uses": "./.github/workflows/wrapper-a.yml"},
                         "shared-b": {"name": "Shared", "uses": "./.github/workflows/wrapper-b.yml"}}}
    out_paths = resolve_reusable(dest, wf_paths)
    prods = out_paths["Shared / invoke / Lint"]
    check("same-named caller paths produce two producers", len(prods) == 2)
    check("producer identity keeps caller paths distinct",
          len({producer_identity(p) for p in prods}) == 2)

# --- single-axis include/exclude apply to caller labels ---
check("single-axis include adds a caller label",
      caller_labels("lint", {"strategy": {"matrix": {
          "python": ["3.11"], "include": [{"python": "3.13"}]}}}) == ["lint (3.11)", "lint (3.13)"])
check("single-axis exclude drops a caller label",
      caller_labels("lint", {"strategy": {"matrix": {
          "python": ["3.11", "3.12"], "exclude": [{"python": "3.11"}]}}}) == ["lint (3.12)"])

# --- boolean values render as GitHub does ---
check("boolean matrix values render lowercase",
      caller_labels("lint", {"strategy": {"matrix": {"experimental": [True, False]}}}) ==
      ["lint (true)", "lint (false)"])
wf_bool = {"file": "ci.yml", "name": "CI", "triggers": {"pull_request": None},
           "jobs": {"lint": {"name": "lint", "strategy": {"matrix": {"experimental": [True]}}}}}
prod_bool, _ = produced_names(wf_bool)
check("produced_names renders booleans lowercase", "lint (true)" in prod_bool and "lint (True)" not in prod_bool)

# --- dynamic reusable-caller names still count as dynamic ---
wf_uses_dyn = {"file": "ci.yml", "name": "CI", "triggers": {"pull_request": None},
               "jobs": {"lint": {"name": "Test ${{ matrix.py }}",
                                 "uses": "./.github/workflows/reusable.yml"}}}
prod_uses_dyn, dyn_uses_dyn = produced_names(wf_uses_dyn)
check("dynamic reusable caller name counted, not registered as producer",
      prod_uses_dyn == {} and dyn_uses_dyn == 1)

# --- cross-product names use axis values only; appended includes keep all ---
m_cross = {"fruit": ["apple", "pear"], "animal": ["cat", "dog"], "include": [{"color": "green"}]}
labels_cross = matrix_labels(m_cross)
check("cross-product labels omit include extras",
      len(labels_cross) == 4 and all("green" not in label for label in labels_cross))
check("appended include label keeps all values",
      "(banana, cat)" in matrix_labels({"fruit": ["apple"], "include": [{"fruit": "banana", "animal": "cat"}]}))
check("appended include label preserves include key order",
      matrix_labels({"os": ["ubuntu-latest"], "python": ["3.11"],
                     "include": [{"python": "3.12", "os": "windows"}]}) ==
      ["(ubuntu-latest, 3.11)", "(3.12, windows)"])

# --- include-only matrices expand per entry ---
check("include-only matrix expands one label per entry",
      caller_labels("lint", {"strategy": {"matrix": {"include": [{"python": "3.11"}, {"python": "3.12"}]}}}) ==
      ["lint (3.11)", "lint (3.12)"])

# --- expression wildcards accept empty strings and adjacent spans do not stall ---
check("expression matches an empty string",
      template_matches("Build${{ matrix.suffix }}Check", "BuildCheck"))
check("expression still matches a non-empty value",
      template_matches("Build${{ matrix.suffix }}Check", "Build-extra-Check"))
import time
twelve = "ab" + "${{ x }}" * 12 + "c"
start = time.monotonic()
adjacent = template_matches(twelve, "ab" + "z" * 53)
elapsed = time.monotonic() - start
check("adjacent expressions do not stall on an unmatched context",
      adjacent is False and elapsed < 2)
check("adjacent expressions match when the literals surround them",
      template_matches("ab${{ x }}${{ y }}${{ z }}c", "abXYZc"))

# --- non-mapping matrices never crash produced_names ---
wf_expr = {"file": "ci.yml", "name": "CI", "triggers": {"pull_request": None},
           "jobs": {"build": {"name": "build",
                              "strategy": {"matrix": "${{ fromJSON(needs.setup.outputs.m) }}"}}}}
prod_expr, _ = produced_names(wf_expr)
check("string matrix on a direct job falls back without crashing", "build" in prod_expr)

# --- templated caller names keep the callee segment when matched ---
check("caller template with expression falls back to the template",
      caller_labels("Test ${{ matrix.py }}", {"strategy": {"matrix": {"py": ["3.11"]}}}) ==
      ["Test ${{ matrix.py }}"])
check("template matching keeps the callee segment",
      template_matches("Test ${{ matrix.py }} / unit", "Test 3.11 / unit") and
      not template_matches("Test ${{ matrix.py }} / lint", "Test 3.11 / unit"))
check("non-template matching stays prefix-based",
      template_matches("lint", "lint (3.11)") and not template_matches("lint", "lint extra"))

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

# --- expression-valued matrix axes disable enumeration ---
m_expr_axis = {"python": "${{ fromJSON(needs.setup.outputs.versions) }}",
               "include": [{"python": "3.11"}]}
check("expression axis with include returns no labels",
      matrix_labels(m_expr_axis) is None)
wf_expr_inc = {"file": "ci.yml", "name": "CI", "triggers": {"pull_request": None},
               "jobs": {"build": {"name": "build", "strategy": {"matrix": m_expr_axis}}}}
prod_inc, _ = produced_names(wf_expr_inc)
check("expression axis with include keeps the plain job name",
      "build" in prod_inc and "build (3.11)" not in prod_inc)
check("expression axis with include keeps the caller template fallback",
      caller_labels("lint", {"strategy": {"matrix": m_expr_axis}}) ==
      ["lint", "lint ${{ matrix }}"])

# --- expressions do not close inside quoted strings ---
check("quoted closing delimiter does not end the expression",
      template_matches("Build ${{ '}}' }}", "Build }}"))
check("escaped single quote inside an expression is skipped",
      template_matches("Build ${{ 'it''s }}' }}", "Build it's }}"))
check("literal text after a quoted expression is still required",
      template_matches("Build ${{ '}}' }} end", "Build }} end") and
      not template_matches("Build ${{ '}}' }} end", "Build }} nope"))

# --- expression-valued include/exclude disables enumeration ---
m_expr_inc = {"python": ["3.11"], "include": "${{ fromJSON(needs.setup.outputs.extra) }}"}
m_expr_exc = {"python": ["3.11"], "exclude": "${{ fromJSON(needs.setup.outputs.skip) }}"}
check("expression-valued include returns no labels", matrix_labels(m_expr_inc) is None)
check("expression-valued exclude returns no labels", matrix_labels(m_expr_exc) is None)
wf_expr_inc2 = {"file": "ci.yml", "name": "CI", "triggers": {"pull_request": None},
                "jobs": {"build": {"name": "build", "strategy": {"matrix": m_expr_inc}}}}
prod_inc2, _ = produced_names(wf_expr_inc2)
check("expression-valued include keeps the plain job name",
      "build" in prod_inc2 and "build (3.11)" not in prod_inc2)
check("expression-valued include keeps the caller template fallback",
      caller_labels("lint", {"strategy": {"matrix": m_expr_inc}}) ==
      ["lint", "lint ${{ matrix }}"])

print()
if failures:
    print(f"{len(failures)} failure(s)")
    sys.exit(1)
print("all tests passed")
