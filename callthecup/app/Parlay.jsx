/* ============================================================
   MUNDIAL · CALL THE CUP — Parlay builder (Polymarket Combos)
   Stack per-match legs across different matches → live indicative
   multiple → reserve / get a live quote (5s lock-in) → share.
   ============================================================ */
const ParlayScreen = (function () {
  const CTC = window.CTC;
  const { useState, useMemo, useEffect, useRef } = React;
  const MIN = 5;
  const money = (n) => '$' + Math.round(n).toLocaleString('en-US');
  const TYPE_COLOR = { Moneyline:'var(--royal)', Spread:'var(--c-purple)', Total:'var(--c-teal)' };
  const byId = {}; CTC.legRows.forEach(r => { byId[r.id] = r; });

  // ---- combo math (honest: correlated same-match legs collapse) ----
  function computeSlip(sel) {
    const legs = Object.keys(sel).map(rid => {
      const r = byId[rid]; if (!r) return null;
      const s = r.sides.find(x => x.key === sel[rid]); return s ? { row:r, side:s } : null;
    }).filter(Boolean);
    const seen = new Set(); const distinct = []; let collapsed = 0;
    legs.forEach(l => { if (seen.has(l.row.matchId)) collapsed++; else { seen.add(l.row.matchId); distinct.push(l); } });
    const quoted = distinct.filter(l => l.side.pct != null);
    const unquoted = distinct.length - quoted.length;
    const product = quoted.reduce((p, l) => p * (l.side.pct / 100), 1);
    const multiple = quoted.length && product > 0 ? 1 / product : 0;
    return { legs, distinct, quoted, unquoted, collapsed, product, multiple, count: legs.length };
  }

  function ParlayScreen({ sel, setSel, reserved, setReserved, funnel, walletConnected, onShare, onToast }) {
    const [filter, setFilter] = useState('All');
    const [search, setSearch] = useState('');
    const [stake, setStake] = useState(20);
    const [tab, setTab] = useState('build');
    const [quote, setQuote] = useState(null);     // quote-flow modal payload
    const [justReserved, setJustReserved] = useState(false);

    const slip = useMemo(() => computeSlip(sel), [sel]);
    const payout = stake * slip.multiple;

    const pick = (rowId, sideKey) => setSel(s => {
      const n = { ...s };
      if (n[rowId] === sideKey) delete n[rowId];
      else n[rowId] = sideKey;
      return n;
    });
    const clearAll = () => setSel({});

    const fromBracket = () => {
      const placed = new Set(['W','F','SF','QF','R16','R32'].flatMap(t => funnel[t] || []));
      if (!placed.size) { onToast(React.createElement(React.Fragment, null, window.Ico('info',{size:15}), 'Build a map first — pick a champion on the Map.')); return; }
      const next = {};
      CTC.legRows.filter(r => r.type === 'Moneyline').forEach(r => {
        const win = r.sides.find(s => placed.has(s.code));
        if (win) next[r.id] = win.key;
      });
      if (!Object.keys(next).length) { onToast('None of your teams play in the listed combo matches yet.'); return; }
      setSel(next); setTab('build');
      onToast(React.createElement(React.Fragment, null, window.Ico('zap',{size:15}), `Pulled ${Object.keys(next).length} win legs from your bracket.`));
    };

    const reserve = () => {
      if (slip.quoted.length < 2) return;
      const entry = { id: 'R' + Date.now(), ts: Date.now(), stake, multiple: slip.multiple,
        legs: slip.distinct.map(l => ({ label: l.side.label, type: l.row.type, pct: l.side.pct, teams: `${l.row.a} v ${l.row.b}` })) };
      setReserved(r => [entry, ...r]);
      setJustReserved(true); setTimeout(() => setJustReserved(false), 4200);
      onToast(React.createElement(React.Fragment, null, window.Ico('check',{size:16}), 'Parlay reserved. ', React.createElement('b', null, '+50 XP')), 50);
    };

    // filtered feed
    const days = useMemo(() => {
      const q = search.trim().toLowerCase();
      return CTC.legDays.map(d => ({
        ...d,
        rows: d.rows.filter(r =>
          (filter === 'All' || r.type === filter) &&
          (!q || r.a.toLowerCase().includes(q) || r.b.toLowerCase().includes(q)
            || CTC.teams[r.a].name.toLowerCase().includes(q) || CTC.teams[r.b].name.toLowerCase().includes(q)))
      })).filter(d => d.rows.length);
    }, [filter, search]);

    const noResults = days.length === 0;
    const feedEmpty = CTC.legRows.length === 0;

    return React.createElement('div', { className:'scroller' },
      React.createElement('div', { className:'screen-pad' },
        React.createElement('div', { className:'screen-head' },
          React.createElement('div', null,
            React.createElement('div', { className:'eyebrow' }, 'Polymarket Combos · indicative'),
            React.createElement('h1', { className:'screen-title' }, 'Parlay builder'),
            React.createElement('div', { className:'screen-sub' }, 'Stack picks across different matches into one bet. Every leg must hit — the more you add, the bigger the multiple.')),
          React.createElement(Segmented, { value:tab, onChange:setTab, items:[
            { value:'build', label:'Build', count: slip.count || null },
            { value:'reserved', label:'Reserved', count: reserved.length || null },
          ]})),

        tab === 'reserved'
          ? React.createElement(ReservedList, { reserved, setReserved, onToast })
          : React.createElement('div', { className:'ticket-wrap' },
              // LEFT — leg picker
              React.createElement('div', { className:'pl-pick' },
                React.createElement('div', { className:'pl-toolbar' },
                  React.createElement('div', { className:'pl-chips' },
                    ['All','Moneyline','Spread','Total'].map(f =>
                      React.createElement('button', { key:f, className:`pl-chip ${filter===f?'pl-chip--on':''}`, onClick:()=>setFilter(f) }, f))),
                  React.createElement('div', { className:'pl-search' },
                    window.Ico('search',{size:15}),
                    React.createElement('input', { value:search, onChange:e=>setSearch(e.target.value), placeholder:'Search team…', 'aria-label':'Search legs' }))),

                feedEmpty
                  ? React.createElement('div', { className:'pl-empty' },
                      React.createElement('div', { className:'pl-empty__t' }, 'Combo markets come online around June 11'),
                      React.createElement('div', { className:'pl-empty__s' }, 'Polymarket lists per-match combos as kickoff nears. Join the waitlist on the Map to get the moment they go live.'))
                  : noResults
                    ? React.createElement('div', { className:'pl-empty' },
                        React.createElement('div', { className:'pl-empty__t' }, 'No legs match'),
                        React.createElement('div', { className:'pl-empty__s' }, `Nothing for “${search}” in ${filter==='All'?'any market':filter}. Clear the search or switch market type.`))
                    : React.createElement('div', { className:'pllist' },
                        days.map(d => React.createElement('div', { key:d.day, className:'pl-daygroup' },
                          React.createElement('div', { className:'pl-date' },
                            React.createElement('span', null, d.day),
                            React.createElement('span', { className:'pl-date__stage' }, d.stage)),
                          d.rows.map(r => React.createElement(LegRow, { key:r.id, row:r, sel, pick }))
                        )))
              ),

              // RIGHT — slip
              React.createElement('div', { className:'stake' },
                justReserved && React.createElement('div', { className:'pl-reserved-banner' },
                  window.Ico('check',{size:16}), 'Reserved. You\u2019ll be first in line when placement opens.'),

                React.createElement('div', { className:'pl-sliphead' },
                  React.createElement('span', { className:'stake__label' }, 'Your parlay'),
                  slip.count > 0 && React.createElement('button', { className:'pl-clear', onClick:clearAll }, 'Clear all')),

                React.createElement('div', { className:'pl-fromrow' },
                  React.createElement(Btn, { variant:'ghost', size:'sm', full:true, onClick:fromBracket, iconLeft:window.Ico('bracket',{size:15}) }, 'From my bracket')),

                slip.count === 0
                  ? React.createElement('div', { className:'pl-slipempty' },
                      React.createElement('div', { className:'pl-slipempty__i' }, window.Ico('ticket',{size:24})),
                      React.createElement('div', { className:'pl-slipempty__t' }, 'No legs yet'),
                      React.createElement('div', { className:'pl-slipempty__s' }, 'Tap an outcome on the left to add it. Stack legs from different matches to build a multiple.'))
                  : React.createElement(React.Fragment, null,
                      React.createElement('div', { className:'pl-sliplegs' },
                        slip.legs.map(l => React.createElement('div', { key:l.side.key, className:'pl-slipleg' },
                          React.createElement('span', { className:'pl-slipleg__type', style:{ background:TYPE_COLOR[l.row.type] } }, l.row.type[0]),
                          React.createElement('div', { className:'pl-slipleg__txt' },
                            React.createElement('div', { className:'pl-slipleg__o' }, l.side.label),
                            React.createElement('div', { className:'pl-slipleg__m tabular' }, `${l.row.a} v ${l.row.b}`)),
                          React.createElement('span', { className:'pl-slipleg__p tabular' }, l.side.pct != null ? `${l.side.pct}%` : '—'),
                          React.createElement('button', { className:'pl-slipleg__x', onClick:()=>pick(l.row.id, l.side.key), 'aria-label':'Remove leg' }, window.Ico('x',{size:14}))))),

                      slip.collapsed > 0 && React.createElement('div', { className:'pl-warn' },
                        window.Ico('info',{size:16}),
                        React.createElement('div', null,
                          React.createElement('b', null, 'Same-match legs collapse. '),
                          `${slip.collapsed} leg${slip.collapsed>1?'s':''} from a match you already picked won\u2019t multiply — correlated outcomes settle as one.`)),

                      React.createElement('div', { className:'pl-stakeinput' },
                        React.createElement('span', { className:'stake__label' }, 'Stake'),
                        React.createElement('div', { className:'stepper' },
                          React.createElement('button', { onClick:()=>setStake(s=>Math.max(MIN,s-5)), disabled:stake<=MIN, 'aria-label':'Less' }, '\u2212'),
                          React.createElement('span', { className:'stepper__v tabular' }, money(stake)),
                          React.createElement('button', { onClick:()=>setStake(s=>s+5), 'aria-label':'More' }, '+'))),

                      React.createElement('div', { className:'payout' },
                        React.createElement('div', { className:'payout__row' },
                          React.createElement('span', { className:'payout__l' }, 'Legs quoted live'),
                          React.createElement('span', { className:'payout__v tabular' }, `${slip.quoted.length}${slip.unquoted?` (+${slip.unquoted} —)`:''}`)),
                        React.createElement('div', { className:'payout__row' },
                          React.createElement('span', { className:'payout__l' }, 'Combined price'),
                          React.createElement('span', { className:'payout__v tabular' }, `${(slip.product*100).toFixed(1)}%`)),
                        React.createElement('div', { className:'pl-multiple' },
                          React.createElement('span', { className:'pl-multiple__l' }, 'Multiple'),
                          React.createElement('span', { className:'pl-multiple__v tabular' }, window.fmtMult(slip.multiple))),
                        React.createElement('div', { className:'payout__row payout__big' },
                          React.createElement('span', { className:'payout__l' }, `All ${slip.quoted.length} must hit \u2192 pays`),
                          React.createElement('span', { className:'payout__v tabular' }, window.fmtMoney(payout)))),

                      React.createElement('div', { className:'pl-indicative' },
                        window.Ico('info',{size:13}),
                        React.createElement('span', null, React.createElement('b', null, 'Indicative price'), ' — product of live sides. The real executable quote returns at placement. Taker fee applies.')),

                      React.createElement('div', { style:{ display:'flex', flexDirection:'column', gap:9, marginTop:4 } },
                        walletConnected
                          ? React.createElement(Btn, { variant:'lime', size:'lg', full:true, disabled: slip.quoted.length < 2,
                              onClick:()=> setQuote({ multiple: slip.multiple, stake, payout, combinedPct: slip.product*100, legs: slip.quoted.length }),
                              iconLeft:window.Ico('zap',{size:18}) },
                              slip.quoted.length < 2 ? 'Add 2+ legs to quote' : 'Get live quote')
                          : React.createElement(Btn, { variant:'lime', size:'lg', full:true, disabled: slip.quoted.length < 2, onClick:reserve, iconLeft:window.Ico('clock',{size:18}) },
                              slip.quoted.length < 2 ? 'Add 2+ legs to reserve' : 'Reserve this parlay'),
                        React.createElement('div', { style:{ display:'flex', gap:9 } },
                          walletConnected && React.createElement(Btn, { variant:'solid', size:'md', full:true, disabled: slip.quoted.length < 2, onClick:reserve, iconLeft:window.Ico('clock',{size:16}) }, 'Reserve'),
                          React.createElement(Btn, { variant:'ghost', size:'md', full:true, disabled: slip.quoted.length < 2, onClick:()=>onShare(slip, stake), iconLeft:window.Ico('share',{size:16}) }, 'Share'))),

                      !walletConnected && React.createElement('div', { className:'pl-gate' },
                        window.Ico('lock',{size:13}), 'Reserve now — connect to place when the live quote opens. Non-custodial, you sign every order.')
                    )
              )
            )
      ),

      quote && React.createElement(QuoteFlow, { payload:quote, onClose:()=>setQuote(null), onFilled:()=>{ onToast(React.createElement(React.Fragment,null, window.Ico('check',{size:16}),'Filled at the locked price. ', React.createElement('b',null,'+150 XP')),150); } })
    );
  }

  // ---------- a leg row ----------
  function LegRow({ row, sel, pick }) {
    const chosen = sel[row.id];
    return React.createElement('div', { className:'plrow' },
      React.createElement('div', { className:'plrow__head' },
        React.createElement('span', { className:'plrow__type', style:{ color:TYPE_COLOR[row.type] } }, row.type),
        React.createElement('span', { className:'plrow__meta tabular' }, `${row.a} v ${row.b} · $${row.vol} vol`)),
      React.createElement('div', { className:'plrow__sides' },
        row.sides.map(s => {
          const on = chosen === s.key;
          return React.createElement('button', { key:s.key, className:`plx ${on?'plx--on':''}`, onClick:()=>pick(row.id, s.key) },
            React.createElement('span', { className:'plx__o' }, s.label),
            React.createElement('span', { className:'plx__p tabular' }, s.pct != null ? `${s.pct}%` : '—'),
            on && React.createElement('span', { className:'plx__check' }, window.Ico('check',{size:13})));
        }))
    );
  }

  // ---------- reserved parlays ----------
  function ReservedList({ reserved, setReserved, onToast }) {
    if (!reserved.length) return React.createElement('div', { className:'panel', style:{ padding:'52px 24px', textAlign:'center' } },
      React.createElement(Empty, { title:'No reserved parlays', sub:'Build a combo and hit Reserve — it queues here, first in line for placement when Polymarket opens.' }));
    return React.createElement('div', { className:'pl-reslist' },
      reserved.map(p => React.createElement('div', { key:p.id, className:'pl-res' },
        React.createElement('div', { className:'pl-res__top' },
          React.createElement('div', null,
            React.createElement('div', { className:'pl-res__mult tabular' }, window.fmtMult(p.multiple)),
            React.createElement('div', { className:'pl-res__meta' }, `${p.legs.length} legs · ${money(p.stake)} stake · pays ${window.fmtMoney(p.stake*p.multiple)}`)),
          React.createElement('button', { className:'pl-res__x', onClick:()=>{ setReserved(r=>r.filter(x=>x.id!==p.id)); onToast('Reserved parlay removed.'); }, 'aria-label':'Remove' }, window.Ico('x',{size:15}))),
        React.createElement('div', { className:'pl-res__legs' },
          p.legs.map((l,i) => React.createElement('span', { key:i, className:'pl-res__leg' },
            React.createElement('b', null, l.label), ` · ${l.teams}`)))
      )));
  }

  // ---------- the quote-accept moment (5s lock-in) ----------
  function QuoteFlow({ payload, onClose, onFilled }) {
    const [phase, setPhase] = useState('request');   // request | quote | filled | expired
    const [left, setLeft] = useState(5.0);
    const realPct = useMemo(() => Math.min(99, payload.combinedPct * (1 + 0.012 + Math.random()*0.01)), [payload]);
    const realMult = 1 / (realPct/100);
    const realPay = payload.stake * realMult;

    useEffect(() => {
      if (phase === 'request') { const t = setTimeout(() => { setPhase('quote'); setLeft(5.0); }, 750); return () => clearTimeout(t); }
      if (phase === 'quote') {
        const iv = setInterval(() => setLeft(l => { const n = Math.round((l - 0.1) * 10) / 10; if (n <= 0) { clearInterval(iv); setPhase('expired'); return 0; } return n; }), 100);
        return () => clearInterval(iv);
      }
    }, [phase]);

    const pct = phase === 'quote' ? (left / 5) * 100 : 0;
    const lock = () => setPhase('filled');

    return React.createElement('div', { className:'qm', onClick:(e)=>{ if(e.target.classList.contains('qm')) onClose(); } },
      React.createElement('div', { className:'qm-card' },
        React.createElement('button', { className:'qm-x', onClick:onClose, 'aria-label':'Close' }, window.Ico('x',{size:18})),

        phase === 'request' && React.createElement('div', { className:'qm-body' },
          React.createElement('div', { className:'qm-spinner' }),
          React.createElement('div', { className:'qm-t' }, 'Requesting best quote'),
          React.createElement('div', { className:'qm-s' }, '~400ms maker auction on Polymarket. Hold tight.')),

        phase === 'quote' && React.createElement('div', { className:'qm-body' },
          React.createElement('div', { className:'qm-kicker' }, 'Best executable quote'),
          React.createElement('div', { className:'qm-mult tabular' }, window.fmtMult(realMult)),
          React.createElement('div', { className:'qm-cmp' },
            React.createElement('span', null, 'Indicative ', React.createElement('b', { className:'tabular' }, window.fmtMult(payload.multiple))),
            React.createElement('span', { className:'qm-arrow' }, window.Ico('arrowR',{size:14})),
            React.createElement('span', null, 'Quoted ', React.createElement('b', { className:'tabular' }, window.fmtMult(realMult)))),
          React.createElement('div', { className:'qm-pay tabular' }, `${money(payload.stake)} pays `, React.createElement('b', null, window.fmtMoney(realPay))),
          React.createElement('div', { className:'qm-count' },
            React.createElement('div', { className:'qm-count__bar' }, React.createElement('div', { className:'qm-count__fill', style:{ width:`${pct}%` } })),
            React.createElement('div', { className:'qm-count__n tabular' }, `${left.toFixed(1)}s to lock`)),
          React.createElement(Btn, { variant:'lime', size:'lg', full:true, onClick:lock, iconLeft:window.Ico('zap',{size:18}) }, 'Lock it in')),

        phase === 'filled' && React.createElement('div', { className:'qm-body' },
          React.createElement('div', { className:'qm-tick' }, window.Ico('check',{size:34})),
          React.createElement('div', { className:'qm-t' }, 'Locked in'),
          React.createElement('div', { className:'qm-s' }, `Filled at ${window.fmtMult(realMult)} · ${money(payload.stake)} to win ${window.fmtMoney(realPay)}.`),
          React.createElement(Btn, { variant:'solid', size:'md', full:true, onClick:()=>{ onFilled && onFilled(); onClose(); } }, 'Done')),

        phase === 'expired' && React.createElement('div', { className:'qm-body' },
          React.createElement('div', { className:'qm-expired' }, window.Ico('clock',{size:30})),
          React.createElement('div', { className:'qm-t' }, 'Quote expired'),
          React.createElement('div', { className:'qm-s' }, 'Prices move fast. Pull a fresh quote — it only takes a moment.'),
          React.createElement(Btn, { variant:'lime', size:'md', full:true, onClick:()=>{ setPhase('request'); setLeft(5.0); }, iconLeft:window.Ico('refresh',{size:16}) }, 'Re-quote'))
      )
    );
  }

  return ParlayScreen;
})();
window.ParlayScreen = ParlayScreen;
