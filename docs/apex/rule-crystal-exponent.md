# The exact exponent of a constrained row

Laboratory `rules` (“The rule crystal”), v4.449.0. Checked by `docs/verify-the-rule-crystal.mjs`; sources pinned in
`docs/apex/rule-crystal-sources.json`.

**Status.** A paper proof with an exact computer check of all small cases. It is **not formalised in Lean**, it has **not been
reviewed**, and the literature outside the archive was not searched for it: **no claim of priority** is made. Both ingredients, the
transfer matrix and the Perron–Frobenius theorem, are textbook material.

## The question

A row has n sites; each site is in one of q states, the set Q. Two relations on Q make a rule:

- **R** says who may stand where: b may stand directly on the right of a when (a, b) ∈ R;
- **H** says what one site may become: a may change to b ≠ a when (a, b) ∈ H.

The *legal words* of n sites are those whose neighbours all obey R (on a ring also the last site and the first). A_n is the 0/1 matrix on
the legal words with a 1 where two words differ at exactly one site and the change is allowed by H. Tr A_nᵏ counts the closed walks of k
moves. T₀ is the q × q matrix of R and D(z) = det(1 − z T₀).

The FBS3R APEX Lean library (public archive, commit `da3c7fc`, namespace `APEX.Transfer.Universal`) proves for **every** such rule that

    D^{⌊k/2⌋+1} · Σₙ Tr A_nᵏ zⁿ

is a polynomial with whole coefficients (`chain_rational`, `ring_rational`), with a bound on its degree (`chain_rational_deg`), a smaller
exponent when a site needs g changes to come back (`chain_rational_girth`), and the exact exponent when R forbids nothing
(`free_chain_exact`). The APEX review of 5 December 2026 lists as open problem (b): “Exact denominator exponents for constrained
(non-total R) automata.”

## The answer for connected rules

In a closed walk of k ≥ 1 moves call a site *resting* if it never changes and *moving* otherwise. The resting sites stand in *blocks*:
the longest runs of neighbouring resting sites. Let **B** be the greatest number of separate blocks that one closed walk of k moves can
hold, over all lengths n; put B = 0 when no closed walk holds a block or when there is no closed walk at all.

**Theorem.**

1. For every rule, D^B · Σ Tr A_nᵏ zⁿ is a polynomial with whole coefficients on an open row. On a ring D^{B+1} · Σ Tr A_nᵏ zⁿ is one; if
   B = 0 the series itself is one.
2. If every state can be reached from every other by R (T₀ is irreducible), these exponents are the least possible: the exact exponent
   is **e = B on an open row, and on a ring e = B + 1 when B ≥ 1 and e = 0 when B = 0**.

Hence, for e ≥ 1, Tr A_nᵏ grows like n^{e−1}ρⁿ, ρ the greatest eigenvalue of T₀. When some power of T₀ has no zero entry,
Tr A_nᵏ = (c + o(1)) · C(n + e − 1, e − 1) · ρⁿ with one positive c; otherwise c depends on n modulo the period of T₀ and may vanish for
some remainders. For e = 0 there is no closed walk once n > ⌊k/2⌋.

## Proof

**Columns.** Write a closed walk w⁰ → w¹ → … → w^{k−1} → w⁰ as n columns, one for each site: column i is the cyclic list of the k states of
that site. The walk is legal exactly when at each of the k moments one and only one column changes, by a change in H, and neighbouring
columns obey R at every moment. A column that changes at all changes at least twice, because it is cyclic and H has no loops. So at most
⌊k/2⌋ columns move, and the row reads

    block₀ M₁ block₁ M₂ … M_m block_m ,   1 ≤ m ≤ ⌊k/2⌋,

with moving columns M_i and blocks that may be empty; when a block between two moving columns is empty, the two must obey R at every
moment (they *touch*). There are finitely many sequences M₁ … M_m, and they do not depend on n.

**One block.** For a moving column M let r(M) be the set of states that may stand on its right at all k moments, and l(M) the same on its
left. The number of ways to fill a block of s ≥ 1 sites between M and M′ is the number of R-paths of s states from r(M) to l(M′), that
is Σ_{p ∈ r(M), p′ ∈ l(M′)} (T₀^{s−1})_{pp′}. Summed over the length,

    g_{S,E}(z) = z · Σ_{p ∈ S, p′ ∈ E} [adj(1 − z T₀)]_{pp′} / D(z),   S = r(M), E = l(M′);

for the first block S = Q, for the last E = Q. Numerator and denominator have whole coefficients.

**Part 1, open row.** Σ Tr A_nᵏ zⁿ is a finite sum over the sequences M₁ … M_m and over the choice of the non-empty blocks; each term is
z^m times one factor g for every non-empty block. A term with j non-empty blocks is a polynomial over D^j, and a term that is not zero
belongs to closed walks that hold j blocks, so j ≤ B.

**Part 2, open row.** Let T₀ be irreducible with greatest eigenvalue ρ > 0. By Perron and Frobenius ρ is a simple eigenvalue with
positive right and left eigenvectors v and u. So 1/ρ is a simple zero of D, D has no zero nearer to 0, and near z = 1/ρ

    (1 − z T₀)⁻¹ = v uᵀ / (uᵀv) · 1/(1 − ρz) + (something regular).

Every entry of v uᵀ is positive: each g_{S,E} with S and E not empty has a simple pole at 1/ρ with a positive weight. A term with j
non-empty blocks is therefore C/(1 − ρz)^j + (poles of lower order) with C > 0. The terms with j = B exist; their positive weights
cannot cancel, and no other term has a pole of that order. The whole series has a pole of order exactly B at a simple zero of D: no
D^e with e < B can remove it. ∎

**The ring.** Exactly one site changes at the first moment; call it the root. Turning the ring brings the root to place 0, and the root
of a closed walk can have stood at any of the n places. So Tr A_nᵏ = n · r_n, where r_n counts the closed walks whose root is at place 0,
and Σ Tr A_nᵏ zⁿ = z d/dz Σ r_n zⁿ. The rooted series is a finite sum as before: M₁ is the root, and there are m gaps, one after each
moving column. So it is a polynomial over D^B, and z d/dz (P/D^B) = z (P′D − B P D′)/D^{B+1}. If T₀ is irreducible the rooted series has a
pole of order exactly B at 1/ρ with a positive weight, and z d/dz raises the order of a pole by exactly one when B ≥ 1. If B = 0 it is a
polynomial, and stays one. ∎

(On a ring of one site the site is its own neighbour. The empty row has no moves and contributes nothing.)

## Reading it

- **What e − 1 counts.** On an open row with e = B ≥ 2 the B − 1 groups of moving sites between the blocks can stand anywhere,
  independently: a closed walk may be active in e − 1 distant places at once. e = 1 means that only the last ⌊k/2⌋ sites at either end
  of the row can move; on a ring the same rule then has e = 0, because a block on the ring could be cut into two on a row.
- **It contains what was known.** B ≤ m + 1 ≤ ⌊k/2⌋ + 1 on a row and B ≤ m on a ring, and with at least g changes in every moving column
  m ≤ ⌊k/g⌋. When R forbids nothing, every gap can hold a block, and both forms give e = J + 1, J the greatest number of moving sites.
- **The exponent 1 never occurs on a ring** for a connected rule.

## Worked example: the Rydberg row

Two states, no two neighbours excited: R = {00, 01, 10}, H = {0 → 1, 1 → 0}, D = 1 − z − z². For k = 2 one site goes up and comes down, in
two orders; only 0 may rest beside it. With g = z(1 + z)/D for an end block, 1 + g = 1/D, and the series is 2z · (1 + g)²:

    Σ Tr A_n² zⁿ = 2z/(1 − z − z²)² = 2z + 4z² + 10z³ + 20z⁴ + …     (twice the edges of the Fibonacci cubes),

two blocks, exponent 2. On a ring the one gap gives g = z/D, the rooted series is 2z²/D, and

    Σ Tr A_n² zⁿ = z d/dz (2z²/D) = 2z²(2 − z)/(1 − z − z²)² = 4z² + 6z³ + 16z⁴ + … ,

one block, exponent 2.

Exponents of the rules that the laboratory opens with (· where there is no closed walk):

| rule | D | k = 2 row | k = 2 ring | k = 4 row | k = 4 ring | k = 6 row | k = 6 ring |
|---|---|---|---|---|---|---|---|
| Rydberg atoms | 1 − z − z² | 2 | 2 | 3 | 3 | 4 | 4 |
| free switches | 1 − 2z | 2 | 2 | 3 | 3 | 4 | 4 |
| three levels | 1 − z − 2z² | 2 | 2 | 3 | 3 | 4 | 4 |
| three colours | 1 − 3z² − 2z³ | 2 | 2 | 3 | 3 | 4 | 4 |
| one-way clock | 1 − 3z | · | · | · | · | 3 | 3 |
| shared halves | 1 − 2z | 1 | 0 | 1 | 0 | 1 | 0 |

The clock needs three changes to come back, so at k = 6 two sites move and not three. In the “shared halves” rule a site inside the row
is fixed by its two neighbours; only the ends can move, and on a ring nothing does, once there are two sites.

## The census

Every rule with two states (16 connected rules) and with three states (9216 connected rules), k = 1 … 6, open row and ring: the exponent is
found by exact division of whole-number polynomials, the number of blocks by a separate search over the moving columns. They agree
without exception. How many of the 9216 rules have which exponent:

| k | form | e = 0 | e = 1 | e = 2 | e = 3 | e = 4 |
|---|---|---|---|---|---|---|
| 1 | row | 9216 | · | · | · | · |
| 1 | ring | 9216 | · | · | · | · |
| 2 | row | 4241 | 1080 | 3895 | · | · |
| 2 | ring | 5321 | · | 3895 | · | · |
| 3 | row | 7761 | 540 | 915 | · | · |
| 3 | ring | 8301 | · | 915 | · | · |
| 4 | row | 4241 | 1080 | · | 3895 | · |
| 4 | ring | 5321 | · | · | 3895 | · |
| 5 | row | 7955 | 72 | 396 | 793 | · |
| 5 | ring | 8423 | · | · | 793 | · |
| 6 | row | 4047 | 1152 | · | 122 | 3895 |
| 6 | ring | 5199 | · | · | 122 | 3895 |

## Rules that fall into parts

Call a *part* a largest set of states that all reach one another by R, and ρ(C) the greatest eigenvalue of T₀ on the part C (0 for a
single state that may not stand beside itself). Read from left to right, a block of resting sites passes through parts one after another
and never returns to one that it has left. When there is more than one part the number of blocks is **only an upper bound** for the
exponent (part 1 of the theorem). The growth, however, is still a count.

**Theorem 2 (growth, every rule).** Let ρ be the greatest ρ(C) > 0 over the parts through which a block of some closed walk of k moves can
pass, and let P be the greatest number of passages through parts with ρ(C) = ρ that the blocks of one closed walk can make, all blocks
together. Then the pole of Σ Tr A_nᵏ zⁿ nearest to 0 lies at 1/ρ and has order **P on an open row and P + 1 on a ring**: Tr A_nᵏ grows
like n^{P−1}ρⁿ or nᴾρⁿ, up to the periods of the parts. If no block of any closed walk passes such a part, the series is a polynomial.

*Proof.* Order the states so that the parts come one after another; 1 − z T₀ is then block triangular, and an entry of its inverse is the
sum, over all chains of parts from the first state to the last, of the product of one entry of (1 − z T₀|_C)⁻¹ for every part C of the
chain and one factor z for every step between them. On 0 < z < 1/ρ all these factors are positive and finite. At z = 1/ρ the entry
for a part with ρ(C) = ρ has a simple pole with a positive weight (Perron–Frobenius, as above), and the entry for a part with a smaller
ρ(C) stays finite and positive. Parts with a larger ρ(C) do not occur in any closed walk. So each arrangement of moving columns and
chains has a pole at 1/ρ whose order is the number of passages, with a positive weight; nothing cancels, and P is the order of the sum. On
a ring z d/dz adds one, as before. ∎

For a connected rule there is one part, every block passes it once, P = B, and this is the theorem above.

**What follows for the exponent.** Let μ be the number of parts with ρ(C) = ρ; then 1/ρ is a zero of D of multiplicity μ, and

    ⌈P/μ⌉ ≤ e ≤ B   on an open row,      ⌈(P + 1)/μ⌉ ≤ e ≤ B + 1   on a ring.

For all rules of two and three states the lower bound is attained (census below). With four states it need not be: a slower part may ask
for a higher power than the fastest one.

| rule | D | k | form | walks grow like | blocks | exponent |
|---|---|---|---|---|---|---|
| a wall: R = {00, 01, 11}, 0 ↔ 1 | (1 − z)² | 2 | row | n | 2 | 1 |
| two free pairs side by side, no way across | (1 − 2z)² | 2 | ring | n · 2ⁿ | 1 | 1 |
| a free pair, then a second one, every change allowed | (1 − 2z)² | 6 | row | n⁴ · 2ⁿ | 4 | 3 |
| a free pair at rest, then a Rydberg pair that moves | (1 − 2z)(1 − z − z²) | 2 | row | 2ⁿ | 2 | 2 |
| the same on a ring | (1 − 2z)(1 − z − z²) | 2 | ring | n · 1.618ⁿ | 1 | 2 |

In the first row the words are 0…01…1, Tr A_n² = 2n and the series is 2z/(1 − z)²: two blocks rest, one on each side of the wall, and the
place of the wall is the one free length. In the third row a single block passes both pairs, so that five passages fit into four blocks.
In the fourth the fastest part is passed once and would be content with e = 1; the slower one is passed twice, and e = 2.

For the 32768 − 9216 = 23552 rules of three states that fall into parts, the table counts how often the number of blocks (one more on a ring)
is larger than the exponent. It is never smaller.

| k | too large on a row | too large on a ring |
|---|---|---|
| 1 | 0 | 0 |
| 2 | 3090 | 0 |
| 3 | 450 | 0 |
| 4 | 3090 | 0 |
| 5 | 390 | 0 |
| 6 | 3150 | 0 |

Theorem 2 is compared with the exact fractions for all 64 rules of two states and all 32768 of three, k = 1 … 6, row and ring, and for
rules of four states drawn at random: the order of the pole of N/Dᵉ at 1/ρ is the counted one in every case.

**On a ring the parts do not mix.** The states of a legal word on a ring are reachable from one another, so they lie in one part; and when
one of n ≥ 2 sites changes, another one stays and keeps the word in its part. Apart from the coefficient of z¹ the series of the ring is
the sum of the series of the parts, and the first theorem holds for each part with its own determinant.

What is left open here is the exact power of the whole determinant for rules that fall into parts: at the poles of the slower parts the
weights need not be positive, and terms may cancel.
