# Historical research checkout record — 2026-12-23

This additive archival checkout preserves the 111 original tracked files from HCC PRs #515–#519, including the stacked lineage #515 → #516 → #517. Exact source heads and the base release are recorded in `SOURCE-AND-MANIFEST-AUDIT.json`. No production files were changed; original source bytes, including historical manifests, are unchanged. This record does not claim fresh scientific proof, experimental replication, Lean certification, peer review, or deployment.

## Exact tracked files
Run from the repository root:

```sh
sha256sum -c research/HCC_ARCHIVAL_CHECKOUT_20261223/ORIGINAL-TRACKED-SHA256SUMS.txt
```

This new manifest covers only the original tracked files of the five PRs. Inherited manifests were also checked for every available entry: 118 present entries matched, no mismatches; 18 historically listed paths are absent (see JSON for exact names). The following checkout-specific caveats supersede only stale reproduction/path instructions, not scientific source or older release evidence.

- **#515:** the root `research/fibonacci-toponet/SHA256SUMS.txt` covers 46/46 original v4 snapshot files. The nested v3 historical manifest includes 16 omitted paths from the earlier v3 release distribution. Its 12 present entries match. This archive is not the complete earlier v3 distribution.
- **#516:** all 14 entries in `research/fibonacci-toponet/v5/SHA256SUMS.txt` match. The synthetic marker-order results do not establish SOTA or broad language-model generalization.
- **#517:** the monograph's checkout manifest is `research/fibonacci-toponet/monograph/v5.1/GITHUB_MONOGRAPH_SHA256SUMS.txt` (9/9 match in the monograph directory), not `SHA256SUMS.txt`. Model code, benchmark report, test sources and checkpoints are stored under `research/fibonacci-toponet/v5/`, not under the monograph's `source/` directory. From `monograph/v5.1/` the benchmark JSON is `../../v5/ORDER_BENCHMARK.json`; the old original provenance ZIP described by the monograph README was not included in this tracked snapshot. The figure script may assume the old archive directory; reconcile that path explicitly before rerunning, without modifying original source. No additional training or proof run was performed.
- **#518:** all 11 entries in the standalone quantum-action manuscript manifest match. Conditional mathematical and finite-check results are not a numerical derivation of the physical value of Planck's constant.
- **#519:** 26 present entries in the old 28-entry manifest match. `figure_action_calibration.png` and `figure_twisted_lens_multiplicity.png` are absent; their corresponding PDFs are included and match. Do not silently substitute regenerated PNGs or claim the old full manifest passes. The two missing original binary artifacts remain unverified/unavailable in this checkout. The paper concerns conditional models; no new observed cosmic topology, gravitational polarization, or measured action scale is asserted.

All original public research files remain available in their immutable PR commits. No scientific scripts, model checkpoints, or manuscript build were executed as part of this byte-preserving archival integration. Separate verification and human review remain necessary before presenting scientific claims as final or peer-reviewed. This documentation is not authorization for new submissions or production changes.
