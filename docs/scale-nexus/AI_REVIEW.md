# G7 — review of HCC Scale Nexus (v4.441) and Frontier II (v4.442)

**What this review is.** The repository owner directed, on 16 December 2026, that the review gate G7 be carried out by the AI that built the work, not by an independent human reviewer. This document is that review.
- It is labelled for what it is: **an AI review, not independent peer review.**
- Every status label in the reports stays as it was. Nothing in them becomes "peer-reviewed".

**Verdict: release, with the open items below kept visible.**

## What was checked, and how

1. **Re-run on the merged tree** (Scale Nexus + `main` v4.444):
   - `verify-the-scale-nexus` (13 checks)
   - `verify-the-constants-registry` (8)
   - `verify-the-scale-dynamics` (9)
   - `verify-codata-2022`
   - `verify-the-atlas-knows-its-own-shape`
   - the full suite and the release chain (see the pull request)
2. **Claims against evidence.** Each sentence in `SCIENTIFIC_AUDIT.md`, `FORMAL_VERIFICATION.md`, `STATISTICAL_REPLICATION.md` and `PUBLICATION_READINESS.md` was read against the file or the number it cites. No statement claims more than its evidence:
   - coordinate algebra is called algebra;
   - the S³ and FLRW parts are called conditional;
   - the golden lattice and √5 are reported as **not replicated**;
   - the observatory's slopes are called summaries of samples.
3. **Lean.** The 42 theorems, their standard-axiom audit and the clean rebuild are recorded with hashes. They prove coordinate mathematics, not physics, and the reports say so.
4. **Statistics.** The preregistration II order is in the git history: the protocol was committed before any statistic on `toi.csv`. The deviations (the selection-aware null, the richer mixtures, the period scan) are declared as post hoc. Their reading — a broad, non-periodic structure in planet radii, not a lattice — follows from the numbers.

## Findings of this review

These are not regressions; they are limits, recorded so a reader sees them.

1. **Literature values transcribed without a primary-source check.** These values were typed from the cited papers' published numbers, and in this review they could not be checked against the papers themselves:
   - the Chen & Kipping (2017) coefficients: 1.008, the transitions 2.04 M⊕, 0.414 M_J and 0.0800 M☉, the slopes 0.279, 0.589, −0.044, 0.881;
   - the white-dwarf values of Bond et al.;
   - the NICER values (Riley, Miller, Choudhury).

   They enter only the MODEL layer and the displayed compact objects, never the fitted planet and host slopes. The page and the JSON say "transcribed: verify against the paper". **Open.**
2. **Host-star relation.** The hosts' masses and radii come mostly from stellar models, so the S = 1.07 slope partly returns those models. This is stated wherever the slope is shown. Dynamical masses from eclipsing binaries (DEBCat) should replace them. **Open** (the catalogue was not reachable from the build environment).
3. **Normalisation window in replication II.** The models are normalised on the whole line, or on [−1, 2] for the selection model, rather than on the observed window 0.5–25 R⊕. The effect on the verdicts is negligible: ΔBIC ≈ −162 against an effect of order 1 in log L. A future protocol should still normalise on the window. Recorded in `STATISTICAL_REPLICATION.md` §4.
4. **The constants debt.** 244 duplicated literals remain, and 26 copies of a solar mass computed with the 1986 G. They are capped and named by `verify-the-constants-registry.mjs`; to be retired module by module.
5. **What is not done at all.**
   - The Lineweaver–Patel erratum: the full text was not accessible.
   - A real Quest 3 / XR hardware test.

   Both stay open.

## Merge

The work merges into `main` as **v4.445.0**. The version numbers 4.441 and 4.442 that the reports and the ledger carry are kept as the names of those two stages. Conflicts with v4.443–4.444 were resolved by keeping both sides. Every generated artifact is rebuilt by the release chain.
