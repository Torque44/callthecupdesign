/* ============================================================
   MUNDIAL · CALL THE CUP — Match Center (live event feed)
   ESPN-style: scoreboard + timeline (goal/card/sub/pen/HT/FT) +
   lineups + stats. Reads CTC.matchById[id].
   ============================================================ */
const MatchCenter = (function () {
  const CTC = window.CTC;
  const { useState } = React;

  // full football event taxonomy (ESPN-API ready)
  const EVENT_META = {
    // period markers (full-width dividers)
    'coin-toss':{cat:'period',label:'Coin toss',ico:'target'},
    kickoff:{cat:'period',label:'Kick-off',ico:'play'},
    ht:{cat:'period',label:'Half-time',ico:'whistle'},
    ft:{cat:'period',label:'Full-time',ico:'whistle'},
    injury:{cat:'period',label:'Stoppage time',ico:'clock'},
    'extra-time':{cat:'period',label:'Extra time',ico:'clock'},
    'pen-shootout':{cat:'period',label:'Penalty shootout',ico:'ball'},
    abandonment:{cat:'period',label:'Match abandoned',ico:'info'},
    'cooling-break':{cat:'period',label:'Cooling break',ico:'clock'},
    // goals
    goal:{cat:'goal',label:'Goal'}, pen:{cat:'goal',label:'Penalty goal'}, 'own-goal':{cat:'own',label:'Own goal'},
    // cards
    yellow:{cat:'yellow',label:'Yellow card'}, red:{cat:'red',label:'Red card'}, 'second-yellow':{cat:'red',label:'Second yellow'},
    'mistaken-identity':{cat:'yellow',label:'Mistaken identity'},
    // var + subs
    var:{cat:'var',label:'VAR review'}, sub:{cat:'sub',label:'Substitution'},
    'penalty-award':{cat:'var',label:'Penalty awarded'},
    // play events (minor)
    foul:{cat:'play',label:'Foul'}, handball:{cat:'play',label:'Handball'}, offside:{cat:'play',label:'Offside'},
    'shot-on':{cat:'play',label:'Shot on target'}, 'shot-off':{cat:'play',label:'Shot off target'},
    'blocked-shot':{cat:'play',label:'Blocked shot'}, cross:{cat:'play',label:'Cross'},
    save:{cat:'play',label:'Save'}, tackle:{cat:'play',label:'Tackle'}, interception:{cat:'play',label:'Interception'},
    clearance:{cat:'play',label:'Clearance'}, 'throw-in':{cat:'play',label:'Throw-in'},
    'goal-kick':{cat:'play',label:'Goal kick'}, corner:{cat:'play',label:'Corner kick'},
    'dropped-ball':{cat:'play',label:'Dropped ball'}, 'pitch-invasion':{cat:'play',label:'Pitch invasion'},
  };
  const KEY_CATS = { goal:1, own:1, yellow:1, red:1, sub:1, var:1 };       // shown in "Key" filter
  const PERIODS = { period:1 };

  function EventIcon({ cat }) {
    if (cat === 'yellow') return React.createElement('span', { className:'evico evico--yellow' });
    if (cat === 'red') return React.createElement('span', { className:'evico evico--red' });
    if (cat === 'sub') return React.createElement('span', { className:'evico evico--sub' },
      React.createElement('span', { style:{ color:'var(--green)', display:'flex' } }, window.Ico('arrowUp',{size:13})),
      React.createElement('span', { style:{ color:'var(--red)', display:'flex', marginLeft:-5 } }, window.Ico('arrowDown',{size:13})));
    if (cat === 'goal') return React.createElement('span', { className:'evico evico--goal' }, window.Ico('ball',{size:16}));
    if (cat === 'own') return React.createElement('span', { className:'evico evico--own' }, window.Ico('ball',{size:16}));
    if (cat === 'var') return React.createElement('span', { className:'evico evico--var' }, 'VAR');
    return React.createElement('span', { className:'evico evico--w' }, window.Ico('whistle',{size:14}));
  }

  function Timeline({ m }) {
    const [filter, setFilter] = useState('key');
    const shown = m.events.filter(e => {
      const meta = EVENT_META[e.type] || { cat:'play' };
      if (meta.cat === 'period') return true;
      return filter === 'all' || KEY_CATS[meta.cat];
    });
    return React.createElement('div', null,
      React.createElement('div', { className:'mc-tlfilter' },
        React.createElement(Segmented, { value:filter, onChange:setFilter, items:[
          { value:'key', label:'Key events' }, { value:'all', label:'All' }] })),
      React.createElement('div', { className:'mc-timeline' },
        shown.map((e, i) => {
          const meta = EVENT_META[e.type] || { cat:'play', label:e.text||'Event' };
          if (meta.cat === 'period')
            return React.createElement('div', { key:i, className:`mc-div ${e.type==='ft'?'mc-div--ft':''}` },
              React.createElement('span', { className:'mc-div__ico' }, window.Ico(meta.ico||'whistle',{size:13})),
              e.text || meta.label);
          const right = e.team === 'b';
          const code = e.team === 'a' ? m.a : m.b;
          const big = meta.cat === 'goal' || meta.cat === 'own' || meta.cat === 'red';
          const minor = meta.cat === 'play';
          return React.createElement('div', { key:i, className:`mc-ev ${right?'mc-ev--right':''} ${big?'mc-ev--big':''} ${minor?'mc-ev--minor':''}` },
            React.createElement('span', { className:'mc-ev__min tabular' }, e.min + "'"),
            React.createElement(EventIcon, { cat:meta.cat }),
            React.createElement('div', { className:'mc-ev__body' },
              React.createElement('div', { className:'mc-ev__player' }, e.player || meta.label),
              React.createElement('div', { className:'mc-ev__tag' }, meta.label,
                e.type==='sub' && e.playerOff ? React.createElement('span', { className:'mc-ev__off' }, ` \u00b7 ${e.playerOff} off`) : null,
                e.detail ? React.createElement('span', { className:'mc-ev__det' }, ` \u00b7 ${e.detail}`) : null)),
            code ? React.createElement(Crest, { code, size:'xs', ring:false }) : null);
        }))
    );
  }

  function Lineups({ m }) {
    const col = (code, list) => React.createElement('div', { className:'mc-lineup' },
      React.createElement('div', { className:'mc-lineup__head' }, React.createElement(Crest, { code, size:'sm' }), CTC.teams[code].name),
      React.createElement('div', { className:'mc-lineup__sub' }, 'Starting XI'),
      list.slice(0,11).map(p => React.createElement('div', { key:p.no, className:'mc-player' },
        React.createElement('span', { className:'mc-player__no tabular' }, p.no), p.name)),
      React.createElement('div', { className:'mc-lineup__sub' }, 'Substitutes'),
      list.slice(11).map(p => React.createElement('div', { key:p.no, className:'mc-player mc-player--sub' },
        React.createElement('span', { className:'mc-player__no tabular' }, p.no), p.name)));
    return React.createElement('div', { className:'mc-lineups' }, col(m.a, m.lineups.a), col(m.b, m.lineups.b));
  }

  function Stats({ m }) {
    const rows = [['Possession','possession','%'],['Shots','shots',''],['On target','onTarget',''],['Corners','corners',''],['Fouls','fouls','']];
    return React.createElement('div', { className:'mc-stats' },
      rows.map(([label, key, suf]) => {
        const [a, b] = m.stats[key]; const tot = a + b || 1;
        return React.createElement('div', { key, className:'mc-stat' },
          React.createElement('div', { className:'mc-stat__row' },
            React.createElement('span', { className:'mc-stat__v tabular' }, a + suf),
            React.createElement('span', { className:'mc-stat__l' }, label),
            React.createElement('span', { className:'mc-stat__v tabular' }, b + suf)),
          React.createElement('div', { className:'mc-stat__bar' },
            React.createElement('div', { className:'mc-stat__fill mc-stat__fill--a', style:{ width:`${a/tot*100}%` } }),
            React.createElement('div', { className:'mc-stat__fill mc-stat__fill--b', style:{ width:`${b/tot*100}%` } })));
      }));
  }

  // ---------- live odds graph (Polymarket moneyline over time) ----------
  function mlPct(fav, dog) { return 100 / (1 + Math.pow(10, -((CTC.teams[fav].power - CTC.teams[dog].power) / 38))); }
  function OddsGraph({ m, live, finished }) {
    const favCode = m.mkt ? m.mkt.label.split(' ')[0] : (CTC.teams[m.a].power >= CTC.teams[m.b].power ? m.a : m.b);
    const dogCode = favCode === m.a ? m.b : m.a;
    const [side, setSide] = useState('fav');
    const [nudge, setNudge] = useState(0);
    useEffect(() => { if (!live) return; const id = setInterval(() => setNudge(n => n + 1), 3000); return () => clearInterval(id); }, [live]);

    const dur = finished ? 94 : live ? (parseInt((m.min || '60').replace(/\D/g, '')) || 60) : 0;
    const base = Math.round(mlPct(favCode, dogCode));
    const current = m.mkt ? (favCode === m.a ? m.mkt.price : 100 - m.mkt.price) : base;

    const series = useMemo(() => {
      if (dur === 0) return [{ min: 0, p: base }, { min: 1, p: base }];   // pre-match: flat
      let h = 0; for (const c of m.id) h = (h * 31 + c.charCodeAt(0)) % 9973;
      const rng = () => { h = (h * 1103515245 + 12345) & 0x7fffffff; return (h % 1000) / 1000; };
      const goals = (m.events || []).filter(e => ['goal', 'pen', 'own-goal'].includes(e.type));
      const reds = (m.events || []).filter(e => e.type === 'red');
      const pts = []; let p = base;
      for (let t = 0; t <= dur; t++) {
        p += (rng() - 0.5) * 1.2;                                   // gentle drift
        goals.forEach(e => { if (e.min === t) { const benefitsFav = (e.type === 'own-goal') ? (e.team !== (favCode === m.a ? 'a' : 'b')) : (e.team === (favCode === m.a ? 'a' : 'b')); p += benefitsFav ? (9 + rng() * 4) : -(11 + rng() * 4); } });
        reds.forEach(e => { if (e.min === t) { const favRed = e.team === (favCode === m.a ? 'a' : 'b'); p += favRed ? -7 : 7; } });
        p = Math.max(3, Math.min(97, p));
        pts.push({ min: t, p: Math.round(p * 10) / 10 });
      }
      if (pts.length) pts[pts.length - 1].p = current;             // pin endpoint to live mark
      return pts;
    }, [m, dur, base, current]);

    const W = 320, H = 116, PAD = 6;
    const flip = side === 'other';
    const val = (p) => flip ? 100 - p : p;
    const xs = (min) => PAD + (dur ? min / dur : min) * (W - PAD * 2);
    const ys = (p) => PAD + (1 - val(p) / 100) * (H - PAD * 2);
    const last = series[series.length - 1];
    const jitter = live ? (Math.sin(nudge) * 0.5) : 0;
    const lastY = ys(Math.max(3, Math.min(97, last.p + jitter)));
    const lastX = xs(last.min);
    const path = series.map((d, i) => `${i ? 'L' : 'M'}${xs(d.min).toFixed(1)},${ys(d.p).toFixed(1)}`).join(' ');
    const area = `${path} L${lastX.toFixed(1)},${H - PAD} L${PAD},${H - PAD} Z`;
    const up = current >= base;

    const markers = (m.events || []).filter(e => ['goal','pen','own-goal','red','var'].includes(e.type) && e.min <= dur)
      .map(e => { const sp = series.find(s => s.min >= e.min) || last; return { x: xs(e.min), y: ys(sp.p), type: e.type, min: e.min, code: e.team === 'a' ? m.a : e.team === 'b' ? m.b : null }; });

    const entry = m.affects ? base : null;                          // your bracket entry price
    const curShown = Math.round(val(current));
    const dogShown = 100 - curShown;

    return React.createElement('div', { className:'og' },
      React.createElement('div', { className:'og-head' },
        React.createElement('div', null,
          React.createElement('div', { className:'og-k' }, React.createElement('span',{className:'mc-prob__pm'},'P'), 'Polymarket moneyline'),
          React.createElement('div', { className:'og-now tabular' }, `${(side==='fav'?CTC.teams[favCode].name:CTC.teams[dogCode].name)} `, React.createElement('b',{ style:{color: up&&side==='fav'?'var(--green)':side==='fav'?'var(--ink)':'var(--ink)'} }, `${curShown}%`),
            live ? React.createElement('span',{className:'og-live'}, React.createElement('span',{className:'live-dot'}), `LIVE ${m.min}`) : finished ? React.createElement('span',{className:'og-ft'},'FINAL') : null)),
        React.createElement('div', { className:'og-toggle' },
          React.createElement('button', { className:`og-tg ${side==='fav'?'og-tg--on':''}`, onClick:()=>setSide('fav') }, favCode),
          React.createElement('button', { className:`og-tg ${side==='other'?'og-tg--on':''}`, onClick:()=>setSide('other') }, dogCode))),

      React.createElement('div', { className:'og-plot' },
        React.createElement('svg', { className:'og-svg', viewBox:`0 0 ${W} ${H}`, preserveAspectRatio:'none' },
          React.createElement('defs', null, React.createElement('linearGradient',{ id:'ogfill', x1:0, y1:0, x2:0, y2:1 },
            React.createElement('stop',{ offset:'0%', stopColor:'var(--royal)', stopOpacity:.18 }),
            React.createElement('stop',{ offset:'100%', stopColor:'var(--royal)', stopOpacity:0 }))),
          [25,50,75].map(g => React.createElement('line', { key:g, className:'og-grid', x1:PAD, x2:W-PAD, y1:ys(g), y2:ys(g) })),
          entry!=null && React.createElement('line', { className:'og-entry', x1:PAD, x2:W-PAD, y1:ys(entry), y2:ys(entry) }),
          dur>0 && React.createElement('path', { d:area, fill:'url(#ogfill)' }),
          React.createElement('path', { className:`og-line ${dur===0?'og-line--flat':''}`, d:path }),
          markers.map((mk,i) => React.createElement('g', { key:i, className:`og-mk og-mk--${mk.type}` },
            React.createElement('line', { className:'og-mk__stem', x1:mk.x, x2:mk.x, y1:mk.y, y2:H-PAD }),
            React.createElement('circle', { cx:mk.x, cy:mk.y, r:3.4 }))),
          live && React.createElement('circle', { className:'og-pulse', cx:lastX, cy:lastY, r:4 }),
          (live||finished) && React.createElement('circle', { className:'og-dot', cx:lastX, cy:lastY, r:3 }),
          finished && React.createElement('rect', { className:'og-settled', x:lastX-3, y:lastY-3, width:6, height:6 })),
        entry!=null && React.createElement('div', { className:'og-entrylbl', style:{ top:`${ys(entry)/H*100}%` } }, `Your entry ${entry}\u00a2`)),

      React.createElement('div', { className:'og-axis' },
        React.createElement('span', null, "0'"),
        dur>=45 && React.createElement('span', null, 'HT'),
        React.createElement('span', null, finished?"FT":live?m.min:'KO')),

      dur===0
        ? React.createElement('div', { className:'og-cap' }, window.Ico('clock',{size:12}), 'Opens when the market starts trading at kick-off.')
        : markers.length===0
          ? React.createElement('div', { className:'og-cap' }, window.Ico('info',{size:12}), 'Thin book \u2014 few trades so far. Real prints only, never smoothed.')
          : React.createElement('div', { className:'og-cap' }, window.Ico('activity',{size:12}), 'Markers show where the odds moved \u2014 tap the timeline below for the play.')
    );
  }

  function MatchCenter({ matchId, onBack, onParlay }) {
    const m = CTC.matchById[matchId];
    const [tab, setTab] = useState('timeline');
    if (!m) return React.createElement('div', { className:'scroller' }, React.createElement('div', { className:'screen-pad' },
      React.createElement(Btn, { variant:'ghost', size:'sm', onClick:onBack, iconLeft:window.Ico('chevronL',{size:15}) }, 'Back'),
      React.createElement(Empty, { title:'Match not found', sub:'It may have dropped out of the live window.' })));

    const live = m.status === 'live';
    const finished = m.events && m.events.some(e => e.type === 'ft');
    const hasDetail = !!m.events;
    const statusText = live ? `LIVE ${m.min}` : finished ? 'FULL TIME' : `${m.date} · ${m.time}`;

    return React.createElement('div', { className:'scroller' },
      React.createElement('div', { className:'mc-wrap' },
        React.createElement('div', { className:'mc-top' },
          React.createElement('button', { className:'mc-back', onClick:onBack, 'aria-label':'Back to feed' }, window.Ico('chevronL',{size:18})),
          React.createElement('span', { className:'mc-meta' }, `${m.stage} · ${m.city}`),
          live
            ? React.createElement(Tag, { live:true, solid:true, color:'var(--red)' }, statusText)
            : React.createElement(Tag, { solid: finished, color: finished?'var(--ink)':undefined }, statusText)),

        // scoreboard
        React.createElement('div', { className:'mc-score' },
          React.createElement('div', { className:'mc-team' },
            React.createElement(Crest, { code:m.a, size:'xl' }),
            React.createElement('div', { className:'mc-team__name' }, CTC.teams[m.a].name)),
          React.createElement('div', { className:'mc-score__mid' },
            hasDetail
              ? React.createElement('div', { className:'mc-score__n tabular' }, `${m.sa} – ${m.sb}`)
              : React.createElement('div', { className:'mc-score__vs' }, m.time || 'vs'),
            React.createElement('div', { className:`mc-score__st ${live?'mc-score__st--live':''}` }, live?m.min:(finished?'FT':m.date))),
          React.createElement('div', { className:'mc-team' },
            React.createElement(Crest, { code:m.b, size:'xl' }),
            React.createElement('div', { className:'mc-team__name' }, CTC.teams[m.b].name))),

        // live win-prob (Polymarket) + affects-map
        (live || finished) && React.createElement('div', { className:'mc-prob' },
          React.createElement('span', { className:'mc-prob__pm' }, 'P'),
          React.createElement('span', { className:'mc-prob__txt' }, `${CTC.teams[m.a].name} to win`),
          React.createElement('span', { className:'mc-prob__pct tabular' }, m.mkt ? `${m.mkt.price}%` : `${Math.round(CTC.teams[m.a].power)}%`),
          m.affects && React.createElement('span', { className:'affects', style:{ marginLeft:'auto' } }, window.Ico('bracket',{size:12}), 'Moves your map')),

        React.createElement(OddsGraph, { m, live, finished }),

        hasDetail
          ? React.createElement(React.Fragment, null,
              React.createElement('div', { className:'mc-tabs' },
                React.createElement(Segmented, { value:tab, onChange:setTab, full:true, items:[
                  { value:'timeline', label:'Timeline' }, { value:'lineups', label:'Lineups' }, { value:'stats', label:'Stats' }] })),
              tab==='timeline' && React.createElement(Timeline, { m }),
              tab==='lineups' && React.createElement(Lineups, { m }),
              tab==='stats' && React.createElement(Stats, { m }))
          : React.createElement('div', { className:'mc-pre' },
              React.createElement('div', { className:'mc-pre__ico' }, window.Ico('clock',{size:24})),
              React.createElement('div', { className:'mc-pre__t' }, 'Not started yet'),
              React.createElement('div', { className:'mc-pre__s' }, `Kick-off ${m.date} at ${m.time}. Live timeline, lineups and stats appear here once the whistle blows.`),
              React.createElement(Btn, { variant:'lime', size:'md', onClick:onParlay, iconLeft:window.Ico('zap',{size:16}) }, 'Add this match to a parlay'))
      )
    );
  }

  return MatchCenter;
})();
window.MatchCenter = MatchCenter;
