// Types for reproducibility tracks (schema 'hcc.track/1'), as produced by HCC_TRACKS in the atlas and replayed by
// api/track-replay.mjs. A track is data: calls name an operation in TRACK_OPS and pass JSON arguments; nothing in a
// track is ever evaluated as code.
export type TrackSchema = 'hcc.track/1';
export type Expectation = number | string | unknown[] | { value: number; tol?: number } | { value: unknown };
export type TrackStep =
  | { op: 'nav'; world: string; lab?: string | null }
  | { op: 'state'; set: Record<string, number | string | boolean> }
  | { op: 'camera'; pos: [number, number, number]; target: [number, number, number] }
  | { op: 'call'; fn: TrackOpName; args?: Record<string, unknown>; expect?: Record<string, Expectation> };
export type TrackOpName =
  | 'catalogue.tree' | 'cosmic.chi' | 'cosmic.t0' | 'cmb.camb' | 'cmb.acoustic' | 'cmb.sigmaT' | 'lss.dinf'
  | 'space.firstMode' | 'space.circles' | 'ghost.rmax' | 'ghost.self' | 'bbh.budget'
  | 'phi.audit' | 'hyp.ratio' | 'atlas.betti' | 'wf.experiment' | 'fluid.final' | 'fluid.invariants' | 'blowup.window' | 'cycles.section' | 'measure.gap' | 'measure.key' | 'measure.mandel' | 'sky.ring' | 'life.at' | 'life.engulf' | 'sky.place' | 'sky.orbit' | 'sky.eclipse' | 'sky.moon' | 'sky.sun' | 'sky.clock' | 'sky.face' | 'gravity.well' | 'gravity.hole' | 'gravity.turn' | 'gravity.place' | 'gravity.dust' | 'gravity.room' | 'gravity.shore' | 'field.shore' | 'field.probe' | 'field.axis' | 'field.galaxy' | 'field.at' | 'field.shield' | 'field.even' | 'field.spiral' | 'field.moon' | 'field.hole' | 'field.quantum' | 'field.pair' | 'field.star' | 'sieve.pair' | 'sieve.left' | 'sieve.flash' | 'sieve.three' | 'sieve.every' | 'sieve.count' | 'hall.night' | 'hall.sight' | 'hall.lot' | 'hall.disc' | 'hall.ring' | 'hall.bow' | 'hall.zone' | 'hall.heaven' | 'hall.latitude' | 'hall.world' | 'knots.rule' | 'knots.rules' | 'knots.best' | 'knots.pair' | 'knots.day' | 'knots.first' | 'knots.table' | 'knots.same' | 'knots.sky' | 'knots.make' | 'ages.kalpa' | 'ages.wheel' | 'ages.jinas' | 'ages.chronicle' | 'calend.day' | 'calend.meet' | 'calend.wheels' | 'strobe.carrier' | 'strobe.saros' | 'formula.check' | 'triad.top' | 'triad.census' | 'gmode.address' | 'gmode.light' | 'gmode.cosmos' | 'gmode.flash' | 'nbg.check' | 'nbg.bateman' | 'nbg.twistor' | 'nbg.kerr' | 'gmode.sky' | 'gmode.flat' | 'cosmic.horizons' | 'cosmic.causal' | 'web.flow' | 'survey.bulkflow' | 'exo.valley' | 'gaia.solarMotion' | 'gw.massPeaks' | 'orbit.torus' | 'exo.slope' | 'unify.gates' | 'unify.rank' | 'unify.quintic' | 'unify.corrections' | 'phase.relation' | 'phase.lock';
export interface Track {
  schema: TrackSchema;
  id: string;
  title?: string;
  atlas?: { version: string; build: string };
  discovery?: string;
  steps: TrackStep[];
  /** FNV-1a of the canonical outputs (keys sorted, numbers to 8 significant digits); present on a sealed track */
  fingerprint?: string;
}
export interface TrackCheck { key: string; got: unknown; want: unknown; tol: number; pass: boolean; }
export interface TrackStepReport { i: number; op: TrackStep['op']; fn?: string; ok?: boolean; screen?: boolean; got?: Record<string, unknown>; checks?: TrackCheck[]; err?: string; }
export interface TrackReport { ok: boolean; steps: TrackStepReport[]; fingerprint: string; fingerprintMatch: boolean | null; }
/** window.HCC_TRACKS in the atlas */
export interface HccTracksAPI {
  schema: TrackSchema;
  ops(): { op: TrackOpName; doc: string }[];
  discovery(id: string): Track | null;
  discoveries(): string[];
  encode(t: Track): string;
  decode(link: string): Track;
  run(t: Track | string): TrackReport;
  link(t: Track): string;
  record(): Track;
  replay(t: Track | string): Promise<TrackReport>;
}
