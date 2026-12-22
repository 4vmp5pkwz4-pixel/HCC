# What uneven steps cost: three distinguishable states

Laboratory `nclock` (“The fastest clock”), station “uneven steps”, v4.450.0. Checked by `docs/verify-uneven-steps.mjs`.

**Status.** The theorem below has a proof on paper with one inequality checked by machine, box by box. It is **not in the paper** it
starts from, **not formalised in Lean** and **not reviewed**. The two papers of Margolus named below were read for it and one search of
the literature was made; **no claim of priority** is made. What is computed and not proved is marked as such.

## The question

A pure state evolves under a fixed Hamiltonian H ≥ 0 with energy distribution μ and mean energy ⟨E⟩. Its survival amplitude is
A(t) = ∫ e^{−iEt/ħ} dμ(E). Two states of the evolution are perfectly distinguishable when A vanishes at the time between them.

B. Batenin and A. Preece, *Proof of the quantum speed limit for N equally spaced orthogonal states with an arbitrary energy spectrum*
(preprint, version 1.0, 22 December 2026, [doi 10.5281/zenodo.25538209](https://doi.org/10.5281/zenodo.25538209), not peer-reviewed),
prove for N mutually orthogonal states at **equal** steps τ that τ⟨E⟩ ≥ πħ(N − 1)/N, for every spectrum. The bound itself goes back to
Margolus and Levitin (1998) and Margolus (arXiv:1109.4994, arXiv:2111.00297). The paper lists unequal time steps as open.

Take N = 3. The states are met at the times 0, sT and T, and all three are orthogonal to one another. So A vanishes at

    sT,   (1 − s)T,   T.

For s = ½ the first two conditions are the same one, and the bound above reads ⟨E⟩T ≥ ⅔ h. What is the price for other s?

## The answer

**Theorem.** If s ≠ ½, then ⟨E⟩T ≥ h.

So a middle state that misses the half-way point, by however little, raises the price of the whole way from ⅔ h to at least h.

*Proof.* Reversing time exchanges s and 1 − s; let s < ½ and σ = sT.

*A short step, σ ≤ T/4.* The Margolus–Levitin theorem for the first step alone gives σ⟨E⟩ ≥ h/4, hence ⟨E⟩T ≥ h/(4s) ≥ h.

*Otherwise.* Put θ = ET/(2ħ) and δ = 1 − 2s, so 0 < δ < ½. The three zeros say that the averages over μ of e^{−i(1−δ)θ}, e^{−i(1+δ)θ} and
e^{−2iθ} vanish. The sum and the difference of the first two are 2e^{−iθ}cos δθ and 2i e^{−iθ}sin δθ. Hence each of

    cos δθ cos θ,   cos δθ sin θ,   cos 2θ,   sin 2θ,   sin δθ cos θ,   sin δθ sin θ

averages to zero. Let

    f(θ, δ) = π + cos δθ · [(−2.80 + 0.42δ) cos θ + (−2.98 + 0.17δ) sin θ]
                + (−0.39 − 0.42δ) cos 2θ + (0.29 − 1.66δ) sin 2θ
                + (sin δθ / δ) · [(0.80 + 0.20δ) cos θ + (0.54 − 1.75δ) sin θ].

Every term of f but the constant averages to zero, so ⟨f⟩ = π. If f(θ, δ) ≤ θ for all θ ≥ 0, then ⟨θ⟩ ≥ π, which is
⟨E⟩T = 2ħ⟨θ⟩ ≥ 2πħ = h. ∎ up to the inequality.

*The inequality* f(θ, δ) ≤ θ for all θ ≥ 0 and 0 ≤ δ ≤ ½ is checked by machine. The part of the half-strip that matters is finite: the
coefficients of the last bracket have length κ(δ) < 1 for small δ, so f ≤ κθ + const < θ beyond some θ, and |sin δθ/δ| ≤ 1/δ does the
same for larger δ. That finite part is cut into boxes. On a box with half-widths a and b the function θ − f is at least its value at the
middle minus a·Lθ minus b·Lδ, with

    |∂f/∂θ| ≤ R₁(1 + δ) + 2R₂ + κ(1 + min(θ, 1/δ)),
    |∂f/∂δ| ≤ R₁ θ min(1, δθ) + r₁ + r₂ + κ min(θ³δ/3, 2θ/δ) + r₃ min(θ, 1/δ),

where R₁, R₂, κ are the lengths of the three pairs of coefficients and r₁, r₂, r₃ the lengths of their slopes in δ. A box that is not
settled is halved. All are settled after 77346 boxes; the least value met at a middle is 0.0405. The sums are ordinary double-precision
ones with a margin of 10⁻⁸, not interval arithmetic: rounding errors are of the order 10⁻¹³ here.

## What is computed

The least price at a given s is a linear programme: minimise ⟨θ⟩ over probability measures on [0, ∞) with the six averages zero. The
laboratory solves it with the simplex method and shows the cheapest state; the dual solution is the curve on which its levels stand.

| s | least ⟨E⟩T | |
|---|---|---|
| ½ | ⅔ h | the theorem of the paper, N = 3 |
| s → ½ | ⅔(1 + 1/√3) h = 1.0516 h | see below |
| ⅓ | 9/8 h | exact: the zeros are those of four equal steps, so the theorem for N = 4 applies and its state attains it |
| ¼ | 5/4 h | attained by two independent clocks that tick once each; that nothing is cheaper is computed |
| 1/(2k) | (¼ + k/2) h | the same: levels 0 and 2kπħ/T for one clock, 0 and πħ/T for the other |

**Beside the middle.** Start from the state of equal steps, weights ⅓ at θ = 0, 2π/3, 4π/3. If the middle moment moves by a little, its
amplitude no longer vanishes at both times: the difference is −2iδ⟨θe^{−iθ}⟩ to first order, and |⟨θe^{−iθ}⟩| = 2π/(3√3). A small weight w on a
very high level Θ can cancel it, because sin δΘ/δ is large there; since |sin δΘ|/δ ≤ Θ, this costs wΘ ≥ 2π/(3√3) in mean energy, and
arbitrarily little more. So the price just beside the middle is at most ⅔ h + (2/(3√3)) h = ⅔(1 + 1/√3) h. That it is not less is
computed: the programme of the limit gives 1.05157. The excess over the limit falls like the power 2/3 of the distance |½ − s|.

**Rulers.** If the differences of the moments measure every length 1, 2, …, L of a unit, as in {0, 1, 3} or {0, 1, 4, 6}, the zeros are
those of L + 1 equal steps and so is the price per unit, πħL/(L + 1).

## What was known

Margolus studied unequal separations numerically (arXiv:1109.4994, Figs. 3 and 9–12; arXiv:2111.00297, Fig. 7 and the text after
Proposition 5). Equal steps came out cheapest for a given average separation, and nearly equal ones dearer by a finite amount: “as we let
times between adjacent states converge, we get even-spacing constraints plus additional ones”. For three states with steps in the ratio
1 : 1.001 he prints a minimum of about .527 where equal steps give ⅓. The programme of the laboratory gives 0.5269 in the same units.

Added here: a proof that three states at uneven steps cost at least h whatever the spectrum, so that for three states equal steps are the
cheapest; the closed form of the price beside the middle, as an upper bound with a computed match; the values at ⅓ and 1/(2k).

## What is open

- Four and more states. In a sample of random moments, 24 sets for four states and 8 for five, none was cheaper than equal steps; the
  least ratio met was 2.018 and 2.672. That is a sample, not a proof.
- A formula for the least price between the special places, and a proof that ⅔(1 + 1/√3) h is the greatest lower bound for all s ≠ ½.
- A check in Lean.
