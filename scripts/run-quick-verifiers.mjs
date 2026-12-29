#!/usr/bin/env node
/*
  HCC verifier router.

  Default mode is change-aware: keep ordinary development fast by running a small
  permanent smoke set plus only the scientific/structural verifiers implicated by
  the current diff. Set HCC_VERIFY_ALL=1 for the complete source verifier census.

  Heavy rendered self-tests, liveness and Docker remain in the manual Computational
  core workflow; they are deliberately not part of either path here.
*/
import { availableParallelism } from 'node:os';
import { spawn, spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';

const allChecks = [
  "docs/verify-capacity-selector-sign.cjs",
  "docs/verify-visual-kernel.mjs",
  "docs/verify-linked-cycle-views.cjs",
  "docs/verify-multiphase-solar-control.cjs",
  "docs/verify-scale-continuity.cjs",
  "docs/verify-semantic-reconciliation-stage1.cjs",
  "docs/verify-semantic-reconciliation-stage2.cjs",
  "docs/verify-world-lab-routing.cjs",
  "docs/verify-chronometry-atlas-contract.cjs",
  "docs/verify-chronometry-visual-contract.cjs",
  "docs/verify-bus-readers.cjs",
  "docs/verify-galactic-butterfly-explorer.cjs",
  "docs/verify-agent-connections.cjs",
  "docs/verify-refusals-are-visible.cjs",
  "docs/verify-agent-measurements.cjs",
  "docs/verify-nexus-carries-every-kind.cjs",
  "docs/verify-source-reader.cjs",
  "docs/verify-wheels-of-time.cjs",
  "docs/verify-cycles-are-ordered.cjs",
  "docs/verify-cycles-frames-are-uniform.cjs",
  "docs/verify-resonance-is-surprising.cjs",
  "docs/verify-bus-publications-are-routable.cjs",
  "docs/verify-quantity-kinds-are-counted.cjs",
  "docs/verify-unit-fields-hold-units.cjs",
  "docs/verify-galaxies-are-placed.cjs",
  "docs/verify-one-length-one-authority.cjs",
  "docs/verify-local-group-timing.cjs",
  "docs/verify-local-flow.cjs",
  "docs/verify-shell-tomography.cjs",
  "docs/verify-unit-vocabulary.cjs",
  "docs/verify-one-coordinate-one-spelling.cjs",
  "docs/verify-starlight.cjs",
  "docs/verify-no-void-past-the-last-structure.cjs",
  "docs/verify-hopf-bundle.cjs",
  "docs/verify-the-sun.cjs",
  "docs/verify-planetary-atmospheres.cjs",
  "docs/verify-the-camera.cjs",
  "docs/verify-camera-limit-authority.cjs",
  "docs/verify-riding-the-photon.cjs",
  "docs/verify-harmonices-mundi.cjs",
  "docs/verify-the-ladder-is-not-a-law.cjs",
  "docs/verify-the-galaxy-is-an-integral.cjs",
  "docs/verify-the-seam-lands-at-the-observer.cjs",
  "docs/verify-the-orbit-carries-its-speed.cjs",
  "docs/verify-free-flight.cjs",
  "docs/verify-the-holographic-palette.cjs",
  "docs/verify-dimension-space.cjs",
  "docs/verify-twenty-nine-directions.cjs",
  "docs/verify-the-blast-wave.cjs",
  "docs/verify-the-solvers-own-diffusion.cjs",
  "docs/verify-the-scaling-bench.cjs",
  "docs/verify-the-conditional-reconstruction.cjs",
  "docs/verify-the-global-inventory.cjs",
  "docs/verify-controls-where-they-act.cjs",
  "docs/verify-every-formula-has-an-address.cjs",
  "docs/verify-one-galaxy-one-model.cjs",
  "docs/verify-a-stage-that-shows-everything.cjs",
  "docs/verify-a-framing-is-not-a-gesture.cjs",
  "docs/verify-the-time-machine.cjs",
  "docs/verify-time-domain-passport.cjs",
  "docs/verify-poinsot-phase-family.cjs",
  "docs/verify-the-belt-has-gaps.cjs",
  "docs/verify-every-object-can-be-asked.cjs",
  "docs/verify-everything-says-what-it-is.cjs",
  "docs/verify-a-touch-target-is-two-dimensional.cjs",
  "docs/verify-the-phone-is-one-stack.cjs",
  "docs/verify-between-neptune-and-the-cloud.cjs",
  "docs/verify-the-curl-shells-of-the-round-sphere.cjs",
  "docs/verify-the-torus-that-solves-completely.cjs",
  "docs/verify-where-the-curvature-enters.cjs",
  "docs/verify-no-finite-sector-can-hold-it.cjs",
  "docs/verify-the-sphere-had-only-half-a-spectrum.cjs",
  "docs/verify-the-chiral-law.cjs",
  "docs/verify-the-paired-hopf-lock.cjs",
  "docs/verify-the-zodiac-has-depth.cjs",
  "docs/verify-a-star-is-a-point.cjs",
  "docs/verify-no-star-in-the-oort-cloud.cjs",
  "docs/verify-the-phone-keeps-its-scene.cjs",
  "docs/verify-the-arms-have-their-stars.cjs",
  "docs/verify-every-object-opens-its-pictures.cjs",
  "docs/verify-the-giant-structures-are-made-of-galaxies.cjs",
  "docs/verify-the-earth-stands-true.cjs",
  "docs/verify-the-sky-turns-with-the-day.cjs",
  "docs/verify-the-light-has-its-sources.cjs",
  "docs/verify-the-measured-universe-on-the-ladder.cjs",
  "docs/verify-every-object-has-its-rung.cjs",
  "docs/verify-the-labs-read-the-atlas.cjs",
  "docs/verify-what-the-catalogues-say.cjs",
  "docs/verify-every-laboratory-has-its-parameter-space.cjs",
  "docs/verify-every-laboratory-keeps-its-invariants.cjs",
  "docs/verify-the-atlas-of-invariants.cjs",
  "docs/verify-the-census-at-fresh-points.mjs",
  "docs/verify-the-nexus-is-a-structure.cjs",
  "docs/verify-the-hierarchy-of-every-invariant.cjs",
  "docs/verify-the-endpoint-on-trial.cjs",
  "docs/verify-every-laboratory-obeys-its-laws.cjs",
  "docs/verify-the-shape-of-a-field.cjs",
  "docs/verify-the-laws-of-a-field.cjs",
  "docs/verify-the-headset-is-usable.cjs",
  "docs/verify-the-map-of-the-universe.cjs",
  "docs/verify-the-only-possible-laws.cjs",
  "docs/verify-the-controls-are-rubber.cjs",
  "docs/verify-the-law-one-variable-at-a-time.cjs",
  "docs/verify-the-galaxy-turns.cjs",
  "docs/verify-the-cosmic-web.cjs",
  "docs/verify-the-laboratory-audit.cjs",
  "docs/verify-the-stars-ride-the-galaxy.cjs",
  "docs/verify-the-axis-keeps-precessing.cjs",
  "docs/verify-topology-made-visible.cjs",
  "docs/verify-the-laboratory-bar.cjs",
  "docs/verify-the-milky-way-is-alive.cjs",
  "docs/verify-the-trisphere.cjs",
  "docs/verify-andromeda-is-alive.cjs",
  "docs/verify-the-card-never-blankets.cjs",
  "docs/verify-where-the-arms-may-live.cjs",
  "docs/verify-navier-stokes-on-s3-integrated.cjs",
  "docs/verify-the-filter-folds-into-one-key.cjs",
  "docs/verify-the-atlas-knows-its-own-shape.cjs",
  "docs/verify-the-black-holes-are-traced.cjs",
  "docs/verify-deep-time.cjs",
  "docs/verify-spacetime-boosted-live.cjs",
  "docs/verify-the-last-merger.cjs",
  "docs/verify-the-merger-on-the-clock.cjs",
  "docs/verify-one-clock-for-the-laboratories.cjs",
  "docs/verify-the-fluid-modes-are-spins.cjs",
  "docs/verify-the-web-has-relief.cjs",
  "docs/verify-the-cmb-sky.cjs",
  "docs/verify-the-real-local-web.cjs",
  "docs/verify-back-is-always-there.cjs",
  "docs/verify-the-local-group-future.cjs",
  "docs/verify-the-discovery-ledger.cjs",
  "docs/verify-the-colour-of-cosmic-time.cjs",
  "docs/verify-the-space-forms.cjs",
  "docs/verify-the-circles-in-the-sky.cjs",
  "docs/verify-the-ladder-audit.cjs",
  "docs/verify-the-wiener-filter.cjs",
  "docs/verify-the-ghost-sky.cjs",
  "docs/verify-the-hypothesis-engine.cjs",
  "docs/verify-the-reproducibility-tracks.cjs",
  "docs/verify-the-fluid-of-the-three-sphere.cjs",
  "docs/verify-the-hunt-for-a-hidden-law.cjs",
  "docs/verify-the-anatomy-of-a-forced-blow-up.cjs",
  "docs/verify-the-cycles-in-order.cjs",
  "docs/verify-the-stroboscope.cjs",
  "docs/verify-vortex-stretching-is-vandermonde.cjs",
  "docs/verify-the-formula-portal.cjs",
  "docs/verify-the-display-is-a-stroboscope.cjs",
  "docs/verify-the-oracle.cjs",
  "docs/verify-the-tennis-racket-inside-the-fluid.cjs",
  "docs/verify-the-stroboscope-of-everything.cjs",
  "docs/verify-the-grips.cjs",
  "docs/verify-a-sky-you-can-see.cjs",
  "docs/verify-the-sky-at-every-scale.cjs",
  "docs/verify-the-merger-by-law.cjs",
  "docs/verify-the-second-tap.cjs",
  "docs/verify-the-fluid-answers-the-hand.cjs",
  "docs/verify-the-universe-is-a-resonator.cjs",
  "docs/verify-the-four-laboratories-redrawn.cjs",
  "docs/verify-the-unified-fundamental-atlas.cjs",
  "docs/verify-the-knots-of-light.cjs",
  "docs/verify-the-horizons-follow-the-clock.cjs",
  "docs/verify-the-laboratories-in-the-headset.cjs",
  "docs/verify-one-model-of-the-horizons.cjs",
  "docs/verify-the-causal-calendar.cjs",
  "docs/verify-the-web-without-cages.cjs",
  "docs/verify-the-real-flow.cjs",
  "docs/verify-the-surveys.cjs",
  "docs/verify-the-real-sky.cjs",
  "docs/verify-the-neighbourhood.cjs",
  "docs/verify-nothing-under-the-clock.cjs",
  "docs/verify-the-true-orbits.cjs",
  "docs/verify-the-way-back-in.cjs",
  "docs/verify-the-agora.cjs",
  "docs/verify-handles-a-finger-can-take.cjs",
  "docs/verify-null-beltrami-geometry.cjs",
  "docs/verify-order-sync-and-light.cjs",
  "docs/verify-everything-moves-with-the-clock.cjs",
  "docs/verify-the-research-chapter.cjs",
  "docs/verify-the-living-ladder.cjs",
  "docs/verify-the-fluid-computer.cjs",
  "docs/verify-critical-curves.cjs",
  "docs/verify-the-frontier-observatory.cjs",
  "docs/verify-the-haldane-gap.mjs",
  "docs/verify-the-haldane-proof.mjs",
  "docs/verify-the-fibonacci-cube.mjs",
  "docs/verify-the-hopf-insulator.mjs",
  "docs/verify-the-hopf-triad.mjs",
  "docs/verify-the-yang-mills-threshold.mjs",
  "docs/verify-gauss-on-s3.mjs",
  "docs/verify-certified-reachability.mjs",
  "docs/verify-no-nan-into-the-bloom.mjs",
  "docs/verify-the-fourth-language.mjs",
  "docs/verify-the-glow-waits-to-be-asked.mjs",
  "docs/verify-the-phone-upright-is-one-row.mjs",
  "docs/verify-codata-2022.mjs",
  "docs/verify-the-arrival-defers-the-heavy-checks.mjs",
  "docs/verify-the-flagged-fibonacci-qubit.mjs",
  "docs/verify-the-sphere-ai-records.mjs",
  "docs/verify-the-primordial-quantum.mjs",
  "docs/verify-the-hawking-page-transition.mjs",
  "docs/verify-every-laboratory-fits-its-stage.mjs",
  "docs/verify-the-ladder-is-a-clock.mjs",
  "docs/verify-the-reversible-euclid.mjs",
  "docs/verify-the-stage-holds-still.mjs",
  "docs/verify-the-sky-of-a-closed-universe.mjs",
  "docs/verify-the-shape-of-a-closed-universe.mjs",
  "docs/verify-circles-in-the-sky.mjs",
  "docs/verify-the-render-diet.mjs",
  "docs/verify-hearing-the-shape.mjs",
  "docs/verify-the-clean-view.mjs",
  "docs/verify-the-cosmic-string-loop.mjs",
  "docs/verify-the-clock-at-its-limits.mjs",
  "docs/verify-what-moves-with-the-clock.mjs",
  "docs/verify-the-meta-laws.mjs",
  "docs/verify-the-dark-diamond.mjs",
  "docs/verify-the-cool-frame.mjs",
  "docs/verify-the-expanding-closed-sky.mjs",
  "docs/verify-the-caption-clears-the-dock.mjs",
  "docs/verify-the-laboratories-on-the-map.mjs",
  "docs/verify-sharp-and-real.mjs",
  "docs/verify-the-reader-does-not-wait.mjs",
  "docs/verify-the-ladder-has-no-door.mjs",
  "docs/verify-the-flagellar-motor.mjs",
  "docs/verify-the-ladders-own-measures.mjs",
  "docs/verify-the-scale-nexus.mjs",
  "docs/verify-the-constants-registry.mjs",
  "docs/verify-the-scale-dynamics.mjs",
  "docs/verify-the-release-history.mjs",
  "docs/verify-the-distance-sum-rule.mjs",
  "docs/verify-the-sounds-of-s3.mjs",
  "docs/verify-toward-the-singularity.mjs",
  "docs/verify-the-fastest-clock.mjs",
  "docs/verify-the-calendar-of-permutations.mjs",
  "docs/verify-the-beam-in-the-chain.mjs",
  "docs/verify-the-rule-crystal.mjs",
  "docs/verify-the-electroweak-descent.mjs",
  "docs/verify-the-precious-metals.mjs",
  "docs/verify-the-interface-metals.mjs",
  "docs/verify-one-hand-one-language.mjs",
  "docs/verify-what-the-rooms-show.mjs",
  "docs/verify-the-spin-and-the-wind.mjs",
  "docs/verify-the-great-chronometer.mjs",
  "docs/verify-the-ancient-ages.mjs",
  "docs/verify-the-knots-of-time.mjs",
  "docs/verify-the-hall-of-the-ages.mjs",
  "docs/verify-the-sieve-of-time.mjs",
  "docs/verify-the-field-around-any-body.mjs",
  "docs/verify-gravitation-around-any-body.mjs",
  "docs/verify-the-sky-keeps-its-time.mjs",
  "docs/verify-the-exposure-and-the-lives.mjs",
  "docs/verify-the-measure-and-its-keys.mjs",
  "docs/verify-the-layers-and-the-order.mjs",
  "docs/verify-the-fields-in-their-places.mjs",
  "docs/verify-the-moons-stand-where-they-are.mjs",
  "docs/verify-the-search-opens-what-it-names.mjs",
  "docs/verify-the-published-schema-and-sources.mjs",
  "docs/verify-the-windows-by-day.mjs",
  "docs/verify-a-field-takes-its-letters.mjs",
  "docs/verify-formulas-are-set.mjs",
  "docs/verify-uneven-steps.mjs",
  "docs/verify-the-flat-universes.mjs",
  "docs/verify-the-exhibits-in-the-headset.mjs",
  "docs/verify-the-apex-review.mjs",
  "docs/verify-the-level-passages.mjs",
  "docs/verify-the-critical-strip.mjs",
  "docs/verify-the-mahler-volume-product.mjs",
  "docs/verify-the-irrationality-exponent-of-pi.mjs",
  "docs/verify-round-stars-and-star-hopping.cjs",
  "docs/verify-the-universe-seen-from-outside.cjs",
  "docs/verify-the-phase-transition-of-a-level.cjs",
  "docs/verify-the-trisphere-at-every-scale.mjs",
  "docs/verify-double-tap-resets-the-world.cjs",
  "docs/verify-the-fractal-scale.cjs",
  "docs/verify-the-ladder-everywhere.cjs",
  "docs/verify-the-universe-on-the-spheres.cjs",
  "docs/verify-the-descent.cjs",
  "docs/verify-the-fibration-at-the-edge.cjs",
  "docs/verify-the-energy-density-scale.cjs",
  "docs/verify-the-lens-space-circles.cjs",
  "docs/verify-the-hopf-raymarch.cjs",
  "docs/verify-the-causal-memory.cjs",
  "docs/verify-the-fibre-is-oriented.cjs",
  "docs/verify-the-lens-catalogue.cjs",
  "docs/verify-no-whiteout-no-shrink.cjs",
  "docs/verify-the-elements.cjs",
  "docs/verify-the-fibres-across-scales.cjs",
  "docs/verify-the-solid-scenes.cjs",
  "docs/verify-the-information-spectrum.cjs",
  "docs/verify-the-catalogue-is-a-tree.cjs",
  "docs/verify-the-cockpit.cjs",
  "docs/verify-depth-census.cjs",
  "docs/verify-the-deferred-suite.cjs",
  "docs/verify-the-fractal-levels.cjs",
  "docs/verify-the-sweep-leaves-no-trace.cjs",
  "docs/verify-every-word-in-three-languages.cjs",
  "docs/verify-self-description-authority.mjs"
];

const agentJob = { args: ['--test', 'test/forecast-audit.test.mjs', 'test/agent-client.test.mjs',
  'test/agent-discovery.test.mjs',
  'test/s3-geometry.test.mjs', 'test/live-agent-bridge.test.mjs', 'test/geometry-evidence.test.mjs', 'test/math-atlas.test.mjs'], label: 'agent unit tests' };
const known = new Set(allChecks);
const selected = new Set();

const add = (...paths) => paths.forEach(path => {
  if (known.has(path)) selected.add(path);
});

const smoke = [
  "docs/verify-capacity-selector-sign.cjs",
  "docs/verify-visual-kernel.mjs",
  'docs/verify-scale-continuity.cjs',
  'docs/verify-world-lab-routing.cjs',
  'docs/verify-the-global-inventory.cjs',
  'docs/verify-self-description-authority.mjs',
];
add(...smoke);

const fullMode = process.env.HCC_VERIFY_ALL === '1';
let includeAgent = fullMode;

function git(args) {
  const r = spawnSync('git', args, { encoding: 'utf8' });
  return r.status === 0 ? r.stdout : '';
}

const files = git(['diff', '--name-only', 'HEAD^', 'HEAD'])
  .split(/\r?\n/).map(s => s.trim()).filter(Boolean);
const patch = git(['diff', '--unified=0', 'HEAD^', 'HEAD']);
const signal = (files.join('\n') + '\n' + patch).toLowerCase();
let domainMatches = 0;

function route(re, paths) {
  if (!re.test(signal)) return;
  domainMatches += 1;
  add(...paths);
}

if (fullMode) {
  add(...allChecks);
} else {
  /* A verifier that is edited must prove its own assertions. */
  for (const file of files) if (/^docs\/verify-[\w.-]+\.(?:cjs|mjs)$/.test(file)) add(file);

  /* The S³ Navier–Stokes half of the atlas: the curl shells, the torus sector,
     the geodesic-axis chart, the escape bounds and the half-spectrum application
     all read ONE construction, so a change to any of its names has to prove all
     five. Their own file names are routed by the rule above; these are the
     SUBJECT words, which is what a change to the laboratories looks like. */
  route(/\b(s3ns|s3shell|s3torus|s3tube|s3escape|s3kb|curl shell|beltrami|killing|chiral|casimir|grassmann|band rank|clebsch|jacobi|frobenius|ebin|deformation tensor)\b/, [
    'docs/verify-the-curl-shells-of-the-round-sphere.cjs',
    'docs/verify-the-torus-that-solves-completely.cjs',
    'docs/verify-where-the-curvature-enters.cjs',
    'docs/verify-no-finite-sector-can-hold-it.cjs',
    'docs/verify-the-sphere-had-only-half-a-spectrum.cjs',
    'docs/verify-the-chiral-law.cjs',
    'docs/verify-the-paired-hopf-lock.cjs',
    'docs/verify-hopf-bundle.cjs',
  ]);

  route(/\b(poin|poinsot|dzhanib|euler[ -]?top|poinomega|poinsolve|polhode|herpolhode)\b/, [
    'docs/verify-poinsot-phase-family.cjs',
    'docs/verify-hopf-bundle.cjs',
  ]);

  route(/\b(camera|setcontroldistancelimits|scale_seams|hcc_zoom|far[- ]?plane|near[- ]?plane|observer seam|black void)\b/, [
    'docs/verify-the-fractal-levels.cjs',
    'docs/verify-the-camera.cjs',
    'docs/verify-camera-limit-authority.cjs',
    'docs/verify-scale-continuity.cjs',
    'docs/verify-the-seam-lands-at-the-observer.cjs',
    'docs/verify-no-void-past-the-last-structure.cjs',
    'docs/verify-a-framing-is-not-a-gesture.cjs',
    'docs/verify-wheels-of-time.cjs',
    'docs/verify-cycles-frames-are-uniform.cjs',
  ]);

  route(/\b(time machine|time passport|time-domain|atlastime|setatlastime|setatlasepoch|epochdays|chronometr|j2000|cosmic age|lookback|phi-time)\b/, [
    'docs/verify-the-time-machine.cjs',
    'docs/verify-time-domain-passport.cjs',
    'docs/verify-chronometry-atlas-contract.cjs',
    'docs/verify-chronometry-visual-contract.cjs',
  ]);

  route(/\b(cycle|cycframe|cycpair|resonance|multiphase|metonic|rabjung)\b/, [
    'docs/verify-linked-cycle-views.cjs',
    'docs/verify-multiphase-solar-control.cjs',
    'docs/verify-wheels-of-time.cjs',
    'docs/verify-cycles-are-ordered.cjs',
    'docs/verify-cycles-frames-are-uniform.cjs',
    'docs/verify-resonance-is-surprising.cjs',
  ]);

  route(/\b(solar|planet|orbit|kuiper|oort|neptune|asteroid|atmosphere|ephemeris)\b/, [
    'docs/verify-multiphase-solar-control.cjs',
    'docs/verify-the-sun.cjs',
    'docs/verify-planetary-atmospheres.cjs',
    'docs/verify-the-orbit-carries-its-speed.cjs',
    'docs/verify-the-belt-has-gaps.cjs',
    'docs/verify-between-neptune-and-the-cloud.cjs',
  ]);

  route(/\b(hopf|bloch|spin|reeb|contact form|momentum map)\b/, [
    'docs/verify-hopf-bundle.cjs',
    'docs/verify-the-hopf-raymarch.cjs',
    'docs/verify-the-fibre-is-oriented.cjs',
  ]);

  route(/\b(obsfib|dscsky|skytrue|handedness|orientation|beyond|dscs2|radecdir|scenetosky|galacticbasis|obliq)\b/, [
    'docs/verify-the-fibre-is-oriented.cjs',
    'docs/verify-the-fibration-at-the-edge.cjs',
  ]);

  route(/\b(lpq|lens space|lens spaces|matched circle|matched circles|s3gamma|space form|space forms|lenscat|lensclasses|lensdnc|lensmult)\b/, [
    'docs/verify-the-lens-space-circles.cjs',
    'docs/verify-the-causal-memory.cjs',
    'docs/verify-the-lens-catalogue.cjs',
  ]);

  route(/\b(sunproximityscale|sunscale|premiumbloomprofile|whiteout|descentexit|obsfibbuild)\b/, [
    'docs/verify-no-whiteout-no-shrink.cjs',
  ]);

  route(/\b(pt_rows|ptconfig|ptslater|ptshells|ptnucleus|dscelem[a-z]*|dscpt[a-z]*|dscatomlevel|dsccorelevel|dscnucleuslevel|periodic table|element)\b/, [
    'docs/verify-the-elements.cjs',
    'docs/verify-the-descent.cjs',
  ]);

  route(/\b(obsfibscaleshtml|obsfibtwistat|clifford|twist ladder)\b/, [
    'docs/verify-the-fibres-across-scales.cjs',
  ]);

  route(/\b(ois[a-z0-9_]*|information spectrum|hermite|orbit tensor|reference frame|preece|batenin)\b/, [
    'docs/verify-the-information-spectrum.cjs',
  ]);

  route(/\b(labcatalogue[a-z]*|labsection[a-z]*|labnamesplit|labnamein|labrowdress|labbrowser[a-z]*|labbar[a-z]*|lab_parts|lab_elsewhere|lab_start|sxobs[a-z]*|tsscross|tssband|catalogue)\b/, [
    'docs/verify-the-catalogue-is-a-tree.cjs',
    'docs/verify-the-laboratory-bar.cjs',
    'docs/verify-the-grips.cjs',
  ]);

  route(/\b(hcc_flat_by_design|depth census|flat by design|position\.set)\b/, [
    'docs/verify-depth-census.cjs',
    'docs/verify-the-deferred-suite.cjs',
  ]);

  route(/\b(nexusadjacency|nexusstructuralcalibration|nexus_relations|invariant_thread|scalesstack[a-z]*|stack_n|tq_eval_cache|everys3|hubble_constant_(late|early)|fulltests|defer\()\b/, [
    'docs/verify-the-deferred-suite.cjs',
  ]);

  route(/\b(cockpit|phonelandscape|landscapecolumnlayout|hccstageshift|hcclandstage|hcclandframescale|griphint|hcclandtoggle|hcclandcaption|mvstage|tmmore|tmbreak|land-col|tm-more|hcc-land-cockpit)\b/, [
    'docs/verify-the-cockpit.cjs',
  ]);

  route(/\b(mv_links|mvlinkapply|mvlink[a-z]*|clab|centre lab|center lab|labchia|linked parameters?)\b/, [
    'docs/verify-the-sweep-leaves-no-trace.cjs',
  ]);

  route(/\b(hccseam[a-z]*|seamdoor|hcccamerarestore|navunifiedback|navback|sxs3[a-z]*|sxmetersperunit|autoscalehandoff|autohandoff|fractal levels?)\b/, [
    'docs/verify-the-fractal-levels.cjs',
    'docs/verify-the-seam-lands-at-the-observer.cjs',
    'docs/verify-the-way-back-in.cjs',
    'docs/verify-the-catalogue-is-a-tree.cjs',
  ]);

  route(/\b(dscsolids[a-z]*|dscgaslevel|dscheshare|dsc_solid_[vf]|dsctunneltick|dropfield|xtal|crystals|van der waals)\b/, [
    'docs/verify-the-solid-scenes.cjs',
    'docs/verify-the-descent.cjs',
  ]);

  route(/\b(chmem|chm|causal memory|holonomy memory|berger|kubo|semiclassical)\b/, [
    'docs/verify-the-causal-memory.cjs',
  ]);

  route(/\b(fbs_rho|fbsrho|energy density|density law|casimir|planck density|bloom)\b/, [
    'docs/verify-the-energy-density-scale.cjs',
  ]);

  route(/\b(obsfib|antipode|fibration|horizons|zonal mode|eigenmode|lens space)\b/, [
    'docs/verify-the-fibration-at-the-edge.cjs',
    'docs/verify-scale-continuity.cjs',
    'docs/verify-the-seam-lands-at-the-observer.cjs',
    'docs/verify-controls-where-they-act.cjs',
  ]);

  route(/\b(hcc_s3r|conditional reconstruction|shell tomography|s3 radius|s³ radius|omega_k|curvature radius)\b/, [
    'docs/verify-the-conditional-reconstruction.cjs',
    'docs/verify-shell-tomography.cjs',
    'docs/verify-one-length-one-authority.cjs',
  ]);

  route(/\b(galaxy|galactic|local group|hubble|starlight)\b/, [
    'docs/verify-galactic-butterfly-explorer.cjs',
    'docs/verify-galaxies-are-placed.cjs',
    'docs/verify-one-galaxy-one-model.cjs',
    'docs/verify-the-galaxy-is-an-integral.cjs',
    'docs/verify-local-group-timing.cjs',
    'docs/verify-local-flow.cjs',
    'docs/verify-starlight.cjs',
  ]);

  route(/\b(quantity bus|quantity-bus|typed refusal|instrument|manifest|reach\.json|source reader|mcp)\b/, [
    'docs/verify-bus-readers.cjs',
    'docs/verify-refusals-are-visible.cjs',
    'docs/verify-bus-publications-are-routable.cjs',
    'docs/verify-quantity-kinds-are-counted.cjs',
    'docs/verify-the-global-inventory.cjs',
    'docs/verify-every-object-can-be-asked.cjs',
    'docs/verify-everything-says-what-it-is.cjs',
    'docs/verify-self-description-authority.mjs',
  ]);

  route(/\b(css|portrait|landscape|touch target|coarse pointer|mobile|panel|viewport|overflow)\b/, [
    'docs/verify-a-touch-target-is-two-dimensional.cjs',
    'docs/verify-a-framing-is-not-a-gesture.cjs',
    'docs/verify-the-time-machine.cjs',
    'docs/verify-the-phone-is-one-stack.cjs',
    'docs/verify-the-phone-keeps-its-scene.cjs',
  ]);

  route(/\b(zodiac|constellation|constellations|parallax|proper motion|gaia|hipparcos|simbad|starpm|space motion|ecliptic|star|stars|psf|point.spread|twinkle|scintillation|airmass|glow|bloom|oort|milky way|starfield|sky)\b/, [
    'docs/verify-the-zodiac-has-depth.cjs',
    'docs/verify-a-star-is-a-point.cjs',
    'docs/verify-colour-temperature.cjs',
    'docs/verify-no-star-in-the-oort-cloud.cjs',
    'docs/verify-the-arms-have-their-stars.cjs',
    'docs/verify-every-object-opens-its-pictures.cjs',
    'docs/verify-the-giant-structures-are-made-of-galaxies.cjs',
    'docs/verify-the-earth-stands-true.cjs',
    'docs/verify-the-sky-turns-with-the-day.cjs',
    'docs/verify-the-light-has-its-sources.cjs',
    'docs/verify-the-measured-universe-on-the-ladder.cjs',
    'docs/verify-every-object-has-its-rung.cjs',
    'docs/verify-the-labs-read-the-atlas.cjs',
    'docs/verify-what-the-catalogues-say.cjs',
    'docs/verify-every-laboratory-has-its-parameter-space.cjs',
    'docs/verify-every-laboratory-keeps-its-invariants.cjs',
    'docs/verify-the-atlas-of-invariants.cjs',
    'docs/verify-the-census-at-fresh-points.mjs',
    'docs/verify-the-nexus-is-a-structure.cjs',
    'docs/verify-the-hierarchy-of-every-invariant.cjs',
    'docs/verify-the-endpoint-on-trial.cjs',
    'docs/verify-every-laboratory-obeys-its-laws.cjs',
    'docs/verify-the-shape-of-a-field.cjs',
    'docs/verify-the-laws-of-a-field.cjs',
    'docs/verify-the-headset-is-usable.cjs',
    'docs/verify-the-map-of-the-universe.cjs',
    'docs/verify-the-only-possible-laws.cjs',
    'docs/verify-the-controls-are-rubber.cjs',
    'docs/verify-the-law-one-variable-at-a-time.cjs',
    'docs/verify-the-galaxy-turns.cjs',
    'docs/verify-the-cosmic-web.cjs',
    'docs/verify-the-laboratory-audit.cjs',
    'docs/verify-the-stars-ride-the-galaxy.cjs',
    'docs/verify-the-axis-keeps-precessing.cjs',
    'docs/verify-topology-made-visible.cjs',
    'docs/verify-the-laboratory-bar.cjs',
    'docs/verify-the-milky-way-is-alive.cjs',
    'docs/verify-the-trisphere.cjs',
    'docs/verify-andromeda-is-alive.cjs',
    'docs/verify-the-card-never-blankets.cjs',
    'docs/verify-where-the-arms-may-live.cjs',
    'docs/verify-navier-stokes-on-s3-integrated.cjs',
    'docs/verify-the-filter-folds-into-one-key.cjs',
    'docs/verify-the-atlas-knows-its-own-shape.cjs',
    'docs/verify-the-black-holes-are-traced.cjs',
    'docs/verify-deep-time.cjs',
    'docs/verify-spacetime-boosted-live.cjs',
    'docs/verify-the-last-merger.cjs',
    'docs/verify-the-merger-on-the-clock.cjs',
    'docs/verify-one-clock-for-the-laboratories.cjs',
    'docs/verify-the-fluid-modes-are-spins.cjs',
    'docs/verify-the-web-has-relief.cjs',
    'docs/verify-the-cmb-sky.cjs',
    'docs/verify-the-real-local-web.cjs',
    'docs/verify-back-is-always-there.cjs',
    'docs/verify-the-local-group-future.cjs',
    'docs/verify-the-discovery-ledger.cjs',
    'docs/verify-the-colour-of-cosmic-time.cjs',
    'docs/verify-the-space-forms.cjs',
    'docs/verify-the-circles-in-the-sky.cjs',
    'docs/verify-the-ladder-audit.cjs',
    'docs/verify-the-wiener-filter.cjs',
    'docs/verify-the-ghost-sky.cjs',
    'docs/verify-the-hypothesis-engine.cjs',
    'docs/verify-the-reproducibility-tracks.cjs',
    'docs/verify-the-fluid-of-the-three-sphere.cjs',
    'docs/verify-the-hunt-for-a-hidden-law.cjs',
    'docs/verify-the-anatomy-of-a-forced-blow-up.cjs',
    'docs/verify-the-cycles-in-order.cjs',
    'docs/verify-the-stroboscope.cjs',
    'docs/verify-vortex-stretching-is-vandermonde.cjs',
    'docs/verify-the-formula-portal.cjs',
    'docs/verify-the-display-is-a-stroboscope.cjs',
    'docs/verify-the-oracle.cjs',
    'docs/verify-the-tennis-racket-inside-the-fluid.cjs',
    'docs/verify-the-stroboscope-of-everything.cjs',
    'docs/verify-the-grips.cjs',
    'docs/verify-a-sky-you-can-see.cjs',
    'docs/verify-the-sky-at-every-scale.cjs',
    'docs/verify-the-merger-by-law.cjs',
    'docs/verify-the-second-tap.cjs',
    'docs/verify-the-fluid-answers-the-hand.cjs',
    'docs/verify-the-universe-is-a-resonator.cjs',
    'docs/verify-the-four-laboratories-redrawn.cjs',
    'docs/verify-the-unified-fundamental-atlas.cjs',
    'docs/verify-the-knots-of-light.cjs',
    'docs/verify-the-horizons-follow-the-clock.cjs',
    'docs/verify-the-laboratories-in-the-headset.cjs',
    'docs/verify-one-model-of-the-horizons.cjs',
    'docs/verify-the-causal-calendar.cjs',
    'docs/verify-the-web-without-cages.cjs',
    'docs/verify-the-real-flow.cjs',
    'docs/verify-the-surveys.cjs',
    'docs/verify-the-real-sky.cjs',
    'docs/verify-the-neighbourhood.cjs',
    'docs/verify-nothing-under-the-clock.cjs',
    'docs/verify-the-true-orbits.cjs',
    'docs/verify-the-way-back-in.cjs',
    'docs/verify-the-agora.cjs',
    'docs/verify-handles-a-finger-can-take.cjs',
    'docs/verify-null-beltrami-geometry.cjs',
    'docs/verify-order-sync-and-light.cjs',
    'docs/verify-everything-moves-with-the-clock.cjs',
    'docs/verify-the-research-chapter.cjs',
    'docs/verify-the-living-ladder.cjs',
    'docs/verify-the-fluid-computer.cjs',
    'docs/verify-critical-curves.cjs',
    'docs/verify-the-frontier-observatory.cjs',
    'docs/verify-the-haldane-gap.mjs',
    'docs/verify-the-haldane-proof.mjs',
    'docs/verify-the-fibonacci-cube.mjs',
    'docs/verify-the-hopf-insulator.mjs',
    'docs/verify-the-hopf-triad.mjs',
    'docs/verify-the-yang-mills-threshold.mjs',
    'docs/verify-gauss-on-s3.mjs',
    'docs/verify-certified-reachability.mjs',
    'docs/verify-no-nan-into-the-bloom.mjs',
    'docs/verify-the-fourth-language.mjs',
    'docs/verify-the-glow-waits-to-be-asked.mjs',
    'docs/verify-the-phone-upright-is-one-row.mjs',
    'docs/verify-codata-2022.mjs',
    'docs/verify-the-arrival-defers-the-heavy-checks.mjs',
    'docs/verify-the-flagged-fibonacci-qubit.mjs',
    'docs/verify-the-sphere-ai-records.mjs',
    'docs/verify-the-primordial-quantum.mjs',
    'docs/verify-the-hawking-page-transition.mjs',
    'docs/verify-every-laboratory-fits-its-stage.mjs',
    'docs/verify-the-ladder-is-a-clock.mjs',
    'docs/verify-the-reversible-euclid.mjs',
    'docs/verify-the-stage-holds-still.mjs',
    'docs/verify-the-sky-of-a-closed-universe.mjs',
    'docs/verify-the-shape-of-a-closed-universe.mjs',
    'docs/verify-circles-in-the-sky.mjs',
    'docs/verify-the-render-diet.mjs',
    'docs/verify-hearing-the-shape.mjs',
    'docs/verify-the-clean-view.mjs',
    'docs/verify-the-cosmic-string-loop.mjs',
    'docs/verify-the-clock-at-its-limits.mjs',
    'docs/verify-what-moves-with-the-clock.mjs',
    'docs/verify-the-meta-laws.mjs',
    'docs/verify-the-dark-diamond.mjs',
    'docs/verify-the-cool-frame.mjs',
    'docs/verify-the-expanding-closed-sky.mjs',
    'docs/verify-the-caption-clears-the-dock.mjs',
    'docs/verify-the-laboratories-on-the-map.mjs',
    'docs/verify-sharp-and-real.mjs',
    'docs/verify-the-reader-does-not-wait.mjs',
    'docs/verify-the-ladder-has-no-door.mjs',
    'docs/verify-the-flagellar-motor.mjs',
    'docs/verify-the-ladders-own-measures.mjs',
    'docs/verify-the-scale-nexus.mjs',
    'docs/verify-the-constants-registry.mjs',
    'docs/verify-the-scale-dynamics.mjs',
    'docs/verify-the-release-history.mjs',
    'docs/verify-the-distance-sum-rule.mjs',
    'docs/verify-the-sounds-of-s3.mjs',
    'docs/verify-toward-the-singularity.mjs',
    'docs/verify-the-fastest-clock.mjs',
    'docs/verify-the-calendar-of-permutations.mjs',
    'docs/verify-the-beam-in-the-chain.mjs',
    'docs/verify-the-rule-crystal.mjs',
    'docs/verify-the-electroweak-descent.mjs',
    'docs/verify-the-precious-metals.mjs',
    'docs/verify-the-interface-metals.mjs',
    'docs/verify-one-hand-one-language.mjs',
    'docs/verify-what-the-rooms-show.mjs',
    'docs/verify-the-spin-and-the-wind.mjs',
    'docs/verify-the-great-chronometer.mjs',
    'docs/verify-the-ancient-ages.mjs',
    'docs/verify-the-knots-of-time.mjs',
    'docs/verify-the-hall-of-the-ages.mjs',
    'docs/verify-the-sieve-of-time.mjs',
    'docs/verify-the-field-around-any-body.mjs',
    'docs/verify-gravitation-around-any-body.mjs',
    'docs/verify-the-sky-keeps-its-time.mjs',
    'docs/verify-the-exposure-and-the-lives.mjs',
    'docs/verify-the-measure-and-its-keys.mjs',
    'docs/verify-the-layers-and-the-order.mjs',
    'docs/verify-the-fields-in-their-places.mjs',
    'docs/verify-the-moons-stand-where-they-are.mjs',
    'docs/verify-the-search-opens-what-it-names.mjs',
    'docs/verify-the-published-schema-and-sources.mjs',
    'docs/verify-the-windows-by-day.mjs',
    'docs/verify-a-field-takes-its-letters.mjs',
    'docs/verify-formulas-are-set.mjs',
    'docs/verify-uneven-steps.mjs',
    'docs/verify-the-flat-universes.mjs',
    'docs/verify-the-exhibits-in-the-headset.mjs',
    'docs/verify-the-apex-review.mjs',
    'docs/verify-the-level-passages.mjs',
    'docs/verify-the-critical-strip.mjs',
    'docs/verify-the-mahler-volume-product.mjs',
    'docs/verify-the-irrationality-exponent-of-pi.mjs',
    'docs/verify-round-stars-and-star-hopping.cjs',
    'docs/verify-the-universe-seen-from-outside.cjs',
    'docs/verify-the-phase-transition-of-a-level.cjs',
    'docs/verify-the-trisphere-at-every-scale.mjs',
    'docs/verify-double-tap-resets-the-world.cjs',
    'docs/verify-the-fractal-scale.cjs',
    'docs/verify-the-ladder-everywhere.cjs',
    'docs/verify-the-universe-on-the-spheres.cjs',
    'docs/verify-the-descent.cjs',
  ]);

  route(/\b(i18n|translation|translate|language|languages|russian|german|japanese|trilingual|caption|captions|label|labels)\b/, [
    'docs/verify-every-word-in-three-languages.cjs',
    'docs/verify-the-fourth-language.mjs',
  ]);

  route(/\b(description|describes|doc|docs|world|worlds|says what)\b/, [
    'docs/verify-everything-says-what-it-is.cjs',
  ]);

  route(/\b(free flight|riding the photon|holographic|dimension space|blast wave|diffusion|scaling bench)\b/, [
    'docs/verify-free-flight.cjs',
    'docs/verify-riding-the-photon.cjs',
    'docs/verify-the-holographic-palette.cjs',
    'docs/verify-dimension-space.cjs',
    'docs/verify-the-blast-wave.cjs',
    'docs/verify-the-solvers-own-diffusion.cjs',
    'docs/verify-the-scaling-bench.cjs',
  ]);

  route(/\b(phi|φ|ladder|fibonacci|harmonices)\b/, [
    'docs/verify-the-ladder-is-not-a-law.cjs',
    'docs/verify-harmonices-mundi.cjs',
  ]);

  if (/\b(api\/|server\/|agent|reach|mcp|forecast)\b/.test(signal)) includeAgent = true;

  /* index.html is the shared runtime. Unknown edits there receive a compact generic
     safety neighborhood instead of silently receiving no subsystem check. */
  if (files.includes('index.html') && domainMatches === 0) {
    add(
      'docs/verify-controls-where-they-act.cjs',
      'docs/verify-every-formula-has-an-address.cjs',
      'docs/verify-every-object-can-be-asked.cjs',
      'docs/verify-everything-says-what-it-is.cjs',
      'docs/verify-a-stage-that-shows-everything.cjs',
      'docs/verify-a-framing-is-not-a-gesture.cjs',
      'docs/verify-a-touch-target-is-two-dimensional.cjs',
    );
  }

  /* Broad refactors still stay far below the complete census. The complete census is
     explicit via HCC_VERIFY_ALL=1 / test:source. */
  if (files.length > 20 || patch.length > 250000) {
    add(
      'docs/verify-semantic-reconciliation-stage1.cjs',
      'docs/verify-semantic-reconciliation-stage2.cjs',
      'docs/verify-controls-where-they-act.cjs',
      'docs/verify-every-formula-has-an-address.cjs',
      'docs/verify-every-object-can-be-asked.cjs',
      'docs/verify-everything-says-what-it-is.cjs',
      'docs/verify-a-stage-that-shows-everything.cjs',
      'docs/verify-a-framing-is-not-a-gesture.cjs',
      'docs/verify-unit-vocabulary.cjs',
      'docs/verify-one-coordinate-one-spelling.cjs',
    );
  }
}

const selectedChecks = fullMode ? allChecks : [...selected];
const jobs = selectedChecks.map(path => ({ args: [path], label: path }));
if (includeAgent) jobs.push(agentJob);

const missing = allChecks.filter(path => !existsSync(path));
if (missing.length) {
  console.error('Verifier registry contains missing files:', missing.join(', '));
  process.exit(1);
}

const requested = Number.parseInt(process.env.HCC_CI_WORKERS || '', 10);
const cpu = typeof availableParallelism === 'function' ? availableParallelism() : 4;
const concurrency = Math.max(1, Math.min(Number.isFinite(requested) ? requested : 4, cpu, jobs.length));
const started = Date.now();
let cursor = 0;
const results = new Array(jobs.length);

console.log(`${fullMode ? 'Full' : 'Change-aware'} verifier pool: ${jobs.length} of ${allChecks.length + 1} checks · ${concurrency} workers${files.length ? ` · ${files.length} changed file(s)` : ''}`);

function runOne(job, index) {
  return new Promise((resolve) => {
    const t0 = Date.now();
    const child = spawn(process.execPath, job.args, {
      cwd: process.cwd(),
      env: process.env,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let out = '', err = '';
    child.stdout.on('data', chunk => { out += chunk; });
    child.stderr.on('data', chunk => { err += chunk; });
    child.on('error', error => {
      results[index] = { ...job, code: 1, ms: Date.now() - t0, output: err + '\n' + error.message };
      resolve();
    });
    child.on('close', (code, signal) => {
      if (results[index]) return;
      results[index] = { ...job, code: code ?? 1, signal, ms: Date.now() - t0, output: out + err };
      resolve();
    });
  });
}

async function worker() {
  while (true) {
    const index = cursor++;
    if (index >= jobs.length) return;
    await runOne(jobs[index], index);
  }
}

await Promise.all(Array.from({ length: concurrency }, worker));

let failed = 0;
for (const result of results) {
  const ok = result.code === 0;
  if (!ok) failed += 1;
  console.log(`${ok ? 'PASS' : 'FAIL'} · ${(result.ms / 1000).toFixed(2)}s · ${result.label}`);
  if (!ok) {
    const text = result.output.trim();
    if (text) console.log(text.slice(-5000));
  }
}

console.log(`Verifier wall time: ${((Date.now()-started)/1000).toFixed(2)}s · ${failed ? failed + ' failed' : 'GREEN'}`);
if (failed) process.exit(1);
