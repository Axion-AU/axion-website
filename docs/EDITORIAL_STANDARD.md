# Axion Editorial Standard

The version-controlled editorial standard lives in [packages/editorial-gate/EDITORIAL_STANDARD.md](../packages/editorial-gate/EDITORIAL_STANDARD.md) (currently **v1.0.0**) and is enforced across this site by `editorial-gate.config.mjs` via:

- `npm run qa:editorial` (deterministic source linting)
- `npm run qa:editorial:regression` (regression suite against real past bad copy and clean gold samples)
- `npm run qa:built` (deterministic built-site structured data, FAQ duplication, jargon, commercial consistency, link, and metadata checks)
- `npm run qa:review` / `npm run qa:review:verify` (cross-model rubric review attestation)
- `npm run build` and `.github/workflows/ci.yml`
