/* ===== TACHI_FRAMES (this build's name: TACHI) — timing table for the 太刀 action layer =====
   ONE table drives: move timing, cancel windows, the input reservation and the 見切り chain.
   Times are seconds from the start of the move (el). A window [from, to) is open while from <= el < to; to=null: until the move ends.
   Damage / hit-stop / gauge numbers stay in xe (balance config). xe.combo/xe.kiri read startup/active/recover from here (same values as before). */
var TACHI = {
  format: `hg-tachi-frames/2-play`,
  inputBuffer: 0.12, /* ONE reservation (newest press wins). Lives 120 ms; the life is only aged while the world runs, so hit-stop freezes it. */
  combo: [
    /* stage 1..3 of the existing 3-hit string. evade = window in which dash / 見切り may leave the move; slash = window for the next stroke.
       Stage 1/2 windows equal the previous behaviour (evade: right after the blade; slash: recover*chainFrom 0.35). Stage 3 may not be left early. */
    { startup: 0.1, active: 0.08, recover: 0.17, cancel: { evade: [[0.18, null]], slash: [[0.2395, null]] } },
    { startup: 0.1, active: 0.08, recover: 0.19, cancel: { evade: [[0.18, null]], slash: [[0.2465, null]] } },
    { startup: 0.17, active: 0.1, recover: 0.36, cancel: { evade: [[0.47, null]], slash: [] } },
  ],
  /* 見切り: after a SUCCESSFUL read the counter blow (kiri_slash) is running. Inside reaccept a NEW kiri press opens the next read (cooldown skipped).
     A chained read scores only for a NEW attack id (monster atkId) — the read one is spent. Residual invulnerability of the counter protects without credit. */
  kiri: { startup: 0.1, active: 0.1, recover: 0.25, reaccept: [[0.2, null]] },
};
function tachiOpen(wins, el) {
  return !!wins && wins.some((w) => el >= w[0] && (w[1] === null || el < w[1]));
}
