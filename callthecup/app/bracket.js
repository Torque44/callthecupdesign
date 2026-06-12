/* ============================================================
   MUNDIAL · CALL THE CUP — funnel bracket model
   Outcome-first: pick Champion, then who they beat each round.
   Fills a valid two-sided bracket from the center outward.
   ============================================================ */
(function () {
  const CTC = window.CTC;

  const TIERS = ['W', 'F', 'SF', 'QF', 'R16', 'R32'];
  const CAP   = { W: 1, F: 1, SF: 2, QF: 4, R16: 8, R32: 16 };
  const TIER_META = {
    W:   { idx:0, label:'Champion',       round:'F',   q:'Who lifts the trophy?',                   action:'win it all',          verb:'win it all' },
    F:   { idx:1, label:'Final',          round:'F',   q:'Who do they beat in the final?',          action:'reach the final',     verb:'reach the final' },
    SF:  { idx:2, label:'Semi-finals',    round:'SF',  q:'Who else reaches the semis?',             action:'reach the semis',     verb:'reach the semis' },
    QF:  { idx:3, label:'Quarter-finals', round:'QF',  q:'Who else reaches the quarters?',          action:'reach the quarters',  verb:'reach the quarters' },
    R16: { idx:4, label:'Round of 16',    round:'R16', q:'Who else survives to the round of 16?',   action:'reach the round of 16', verb:'reach the R16' },
    R32: { idx:5, label:'Round of 32',    round:'R32', q:'Who else makes the round of 32?',         action:'reach the round of 32', verb:'reach the R32' },
  };
  const ROUND_RANK = { F:0, SF:1, QF:2, R16:3, R32:4 };

  // precompute children: matchId -> [slot0child, slot1child]
  const CHILDREN = {};
  Object.keys(CTC.matches).forEach(id => { CHILDREN[id] = [null, null]; });
  Object.values(CTC.matches).forEach(m => { if (m.parent) CHILDREN[m.parent][m.parentSlot] = m.id; });

  function emptyFunnel() { return { W:[], F:[], SF:[], QF:[], R16:[], R32:[] }; }
  function clone(f) { const o = {}; TIERS.forEach(t => o[t] = f[t].slice()); return o; }

  function allPicked(funnel) { const s = new Set(); TIERS.forEach(t => funnel[t].forEach(c => s.add(c))); return s; }

  // first tier (in order) that still has open slots, gated so you can't skip ahead
  function currentTier(funnel) {
    for (const t of TIERS) {
      // a tier is "open" only if every shallower tier is full
      const prevFull = TIERS.slice(0, TIER_META[t].idx).every(p => funnel[p].length === CAP[p]);
      if (prevFull && funnel[t].length < CAP[t]) return t;
    }
    return null; // complete
  }

  function deepestTier(funnel) { let d = null; TIERS.forEach(t => { if (funnel[t].length) d = t; }); return d; }

  function addPick(funnel, tier, code) {
    const f = clone(funnel);
    if (f[tier].includes(code)) return f;
    if (f[tier].length >= CAP[tier]) return f;
    if (allPicked(funnel).has(code)) return f;       // already placed shallower
    f[tier].push(code);
    return f;
  }
  function deselect(funnel, tier, code) {
    const f = clone(funnel);
    f[tier] = f[tier].filter(c => c !== code);
    return f;
  }
  // remove a pick + clear everything deeper (keeps the tree valid)
  function removePick(funnel, code) {
    const f = clone(funnel);
    let foundTierIdx = -1;
    TIERS.forEach(t => { if (f[t].includes(code)) foundTierIdx = TIER_META[t].idx; });
    if (foundTierIdx < 0) return f;
    TIERS.forEach(t => {
      if (TIER_META[t].idx === foundTierIdx) f[t] = f[t].filter(c => c !== code);
      else if (TIER_META[t].idx > foundTierIdx) f[t] = [];
    });
    return f;
  }

  /* ---- placement: funnel -> bracket slots & winners ----
     Every placed team fills its FULL winning path: a champion appears in
     R32, R16, QF, SF, Final and the trophy; a semifinalist appears from
     R32 up to the SF where it's knocked out. Opponents not yet picked
     render as "Open". Each team's whole road lights up to the centre. */
  function placement(funnel) {
    const slots = {}, winners = {};
    const champ = funnel.W[0];
    if (!champ) return { slots, winners };

    const pool = { F:[...funnel.F], SF:[...funnel.SF], QF:[...funnel.QF], R16:[...funnel.R16], R32:[...funnel.R32] };
    const idx = { F:0, SF:0, QF:0, R16:0, R32:0 };

    winners[CTC.FINAL_ID] = champ;
    const q = [CTC.FINAL_ID];
    while (q.length) {
      const id = q.shift();
      const m = CTC.matches[id];
      const W = winners[id];                                 // team that advances through this match
      const L = pool[m.round] ? (pool[m.round][idx[m.round]++] || null) : null;  // team beaten here (may be Open)
      slots[id] = [W, L];                                    // winner in slot0, loser/Open in slot1
      const kids = CHILDREN[id];
      if (kids[0]) {                                          // not an R32 leaf -> keep filling inward paths
        winners[kids[0]] = W;          q.push(kids[0]);       // winner keeps winning down its own branch
        if (L) { winners[kids[1]] = L; q.push(kids[1]); }     // the beaten team won everything on its branch too
      }
    }
    // out-of-order picks: any tier teams the winner-chain didn't reach still
    // render at their round, anchored to their group's half (A–F left, G–L right)
    ['F','SF','QF','R16','R32'].forEach(round => {
      const p2 = pool[round]; if (!p2) return;
      for (let i = idx[round]; i < p2.length; i++) {
        const code = p2[i]; if (!code) continue;
        let placed = false;
        Object.keys(slots).forEach(mid => { if (slots[mid][0]===code || slots[mid][1]===code) placed = true; });
        if (placed) continue;
        const leftSide = 'ABCDEF'.indexOf(CTC.teams[code].group) >= 0;
        const arr = CTC.rounds[round];
        const half = leftSide ? arr.slice(0, arr.length/2) : arr.slice(arr.length/2);
        const targetId = half.concat(arr).find(mid => !slots[mid] || slots[mid][0]==null || (slots[mid][1]==null && slots[mid][0]!==code));
        if (!targetId) continue;
        if (!slots[targetId]) slots[targetId] = [code, null];
        else if (slots[targetId][0]==null) slots[targetId][0] = code;
        else slots[targetId][1] = code;
      }
    });
    return { slots, winners };
  }

  function stagePrice(code, tier) { return tier === 'W' ? CTC.championOdds(code) : CTC.reachOdds(code, tier); }

  function contractLabel(code, tier) {
    const n = CTC.teams[code] ? CTC.teams[code].name : code;
    return tier === 'W' ? `${n} to win it all` : `${n} to ${TIER_META[tier].verb}`;
  }

  function deriveContracts(funnel) {
    const out = [];
    TIERS.forEach(tier => funnel[tier].forEach(code => {
      out.push({ key: tier + '-' + code, team: code, stage: tier, label: contractLabel(code, tier), price: stagePrice(code, tier) });
    }));
    return out;
  }

  function combine(contracts) {
    if (!contracts.length) return { decimal: 0, pct: 0 };
    let dec = 1;
    contracts.forEach(c => { dec *= CTC.decimalFromPct(c.price); });
    return { decimal: dec, pct: Math.round((100 / dec) * 100) / 100 };
  }

  function progress(funnel) {
    const picks = TIERS.reduce((n, t) => n + funnel[t].length, 0);
    return { picks, total: 32, deepest: deepestTier(funnel), champion: funnel.W[0] || null,
             counts: TIERS.reduce((o, t) => (o[t] = funnel[t].length, o), {}) };
  }

  /* ---- prebuilt maps for "copy a map" ---- */
  function buildFunnel(mode) {
    const ranked = Object.keys(CTC.teams).sort((a, b) => CTC.teams[b].power - CTC.teams[a].power);
    const f = emptyFunnel();
    let order = ranked.slice();
    if (mode === 'darkhorse') {
      // a mid team wins; favourites get bumped down a tier
      const champ = ranked[7];
      order = [champ, ...ranked.filter(c => c !== champ)];
    }
    let i = 0;
    TIERS.forEach(t => { for (let k = 0; k < CAP[t]; k++) f[t].push(order[i++]); });
    return f;
  }

  function summarise(funnel, stake) {
    const champion = funnel.W[0] || null;
    const finalists = [champion, ...funnel.F].filter(Boolean);
    const semis = [...finalists, ...funnel.SF].filter(Boolean);
    const contracts = deriveContracts(funnel);
    const combined = combine(contracts);
    const totalStake = stake != null ? stake * contracts.length : 0;
    const payout = Math.round(totalStake * (combined.decimal || 0));
    return { champion, finalists, semis, contracts, combined, payout, totalStake };
  }

  window.CTCB = {
    TIERS, CAP, TIER_META, emptyFunnel, allPicked, currentTier, deepestTier,
    addPick, deselect, removePick, placement, stagePrice, contractLabel,
    deriveContracts, combine, progress, buildFunnel, summarise,
  };
})();
