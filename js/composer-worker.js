/**
 * Algo Radio - Background Composition Web Worker
 * Runs pure algorithmic composition (runAll + makePlan) off the main thread.
 */
/* global importScripts, runAll, makePlan, STYLES */
importScripts('config.js', 'styles-data.js', 'generator.js');

self.onmessage = function(e) {
  const { seed, want, token } = e.data || {};
  try {
    const run = runAll(seed, want);
    run.ctx.pass = 2;
    const plan = makePlan(run.G);
    const fam = run.G.fam || (STYLES.find(s => s.name === run.G.style)?.fam) || 'House';
    const stepDur = 60 / run.G.bpm / 4;
    const barDur = stepDur * 16;
    const info = {
      fam,
      style: run.G.style,
      key: run.G.keyName,
      bpm: run.G.bpm,
      seed: run.G.seed
    };
    self.postMessage({
      ok: true,
      token,
      composed: {
        G: run.G,
        ctx: run.ctx,
        plan,
        info,
        stepDur,
        barDur,
        dur: plan.length * barDur,
        sections: plan.map(p => p.n)
      }
    });
  } catch (err) {
    self.postMessage({
      ok: false,
      token,
      error: (err && err.message) ? err.message : String(err)
    });
  }
};
