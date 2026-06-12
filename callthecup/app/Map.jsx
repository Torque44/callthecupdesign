/* ============================================================
   MUNDIAL · CALL THE CUP — Map (outcome-first funnel + two-sided bracket)
   Pick Champion → outward. Bracket fills center-out. Tap to edit.
   ============================================================ */
const MapScreen = (function () {
  const CTC = window.CTC, CTCB = window.CTCB;
  const { useState, useEffect, useRef, useMemo } = React;

  // geometry — R32 outermost, FINAL in the dead center, trophy on top
  const NW = 186, NH = 78, GY = 138;
  const GAP = 268, TOP = 150;
  const DEPTH = { R32:4, R16:3, QF:2, SF:1, F:0 };
  const BAND = 7 * GY + NH;
  const MIDY = TOP + BAND / 2;
  const CX = 1320;
  const CANVAS_W = 2640, CANVAS_H = TOP + BAND + 150;
  const CHAMP_W = 206, CHAMP_H = 168;

  function sideOf(id) {
    const m = CTC.matches[id]; if (m.round === 'F') return 'center';
    const arr = CTC.rounds[m.round]; return arr.indexOf(id) < arr.length / 2 ? 'left' : 'right';
  }
  function colCenter(round, side) {
    const d = DEPTH[round]; if (round === 'F') return CX;
    return side === 'left' ? CX - d * GAP : CX + d * GAP;
  }

  const LAYOUT = (function () {
    const pos = {};
    CTC.rounds.R32.forEach((id, i) => {
      const side = i < 8 ? 'left' : 'right'; const row = i < 8 ? i : i - 8;
      pos[id] = { x: colCenter('R32', side) - NW/2, y: TOP + row * GY, side };
    });
    ['R16','QF','SF','F'].forEach(r => CTC.rounds[r].forEach(id => {
      const m = CTC.matches[id], side = sideOf(id);
      const c0 = pos[m.src[0].id], c1 = pos[m.src[1].id];
      pos[id] = { x: colCenter(r, side) - NW/2, y: ((c0.y+NH/2)+(c1.y+NH/2))/2 - NH/2, side };
    }));
    const fy = pos[CTC.FINAL_ID].y;
    return { pos, champ: { x: CX - CHAMP_W/2, y: fy - CHAMP_H - 46 }, finalY: fy };
  })();

  const clamp = (v,a,b) => Math.max(a, Math.min(b, v));
  function bez(x1,y1,x2,y2){ const dx=Math.max(36,Math.abs(x2-x1)*0.5), s=x2>=x1?1:-1; return `M${x1},${y1} C${x1+s*dx},${y1} ${x2-s*dx},${y2} ${x2},${y2}`; }
  function vbez(x,y1,y2){ const dy=Math.max(24,Math.abs(y2-y1)*0.5)*(y2>=y1?1:-1); return `M${x},${y1} C${x},${y1+dy} ${x},${y2-dy} ${x},${y2}`; }

  function MapScreen({ funnel, setFunnel, stakeEach, building, setBuilding, onReviewTicket, onParlay }) {
    const vpRef = useRef(null);
    const [view, setView] = useState({ scale: 0.62, x: 0, y: 0 });
    const [dragging, setDragging] = useState(false);
    const [hint, setHint] = useLocalStorage('ctc_map_hint3', true);
    const pointers = useRef(new Map());
    const panStart = useRef(null), pinchStart = useRef(null);
    const userMoved = useRef(false);   // stop auto-fitting once the user pans/zooms
    const [fireKey, setFireKey] = useState(0);
    const prevChamp = useRef(funnel.W[0] || null);
    const [search, setSearch] = useState('');
    const [hudOpen, setHudOpen] = useState(true);

    const place = useMemo(() => CTCB.placement(funnel), [funnel]);
    const prog = CTCB.progress(funnel);
    const champion = prog.champion;
    const [target, setTarget] = useState(null);   // {tier, side} — slot-targeted picking
    const tier = (target && target.tier) || CTCB.currentTier(funnel);
    const complete = !CTCB.currentTier(funnel);

    function fitBox(bx, by, bw, bh, insets) {
      const vp = vpRef.current; if (!vp) return; const rect = vp.getBoundingClientRect();
      const ins = Object.assign({ l:40, t:40, r:40, b:40 }, insets || {});
      const aw = rect.width - ins.l - ins.r, ah = rect.height - ins.t - ins.b;
      const s = clamp(Math.min(aw/bw, ah/bh), 0.26, 1.5);
      setView({ scale:s, x: ins.l + (aw-bw*s)/2 - bx*s, y: ins.t + (ah-bh*s)/2 - by*s });
    }
    const rightInset = () => (building ? 412 : 40);
    const fitAll = () => fitBox(0, 90, CANVAS_W, CANVAS_H-120, { r: rightInset() });
    const fitFinal = () => fitBox(CX - 2.4*GAP, LAYOUT.champ.y - 30, 4.8*GAP, (LAYOUT.finalY+NH) - LAYOUT.champ.y + 90, { r: rightInset() });
    // focus the region relevant to the tier currently being picked
    function focusTier(t) {
      const d = t ? DEPTH[CTCB.TIER_META[t].round] : 0;
      const span = Math.max(1.4, d + 0.7);
      fitBox(CX - span*GAP, LAYOUT.champ.y - 30, 2*span*GAP, (LAYOUT.finalY+NH) - LAYOUT.champ.y + 90, { r: rightInset() });
    }

    // Robust initial fit: the .map height isn't settled at mount (the waitlist
    // banner reflows it), so fit on rAF and again whenever the box resizes —
    // until the user takes over with a pan/zoom.
    useEffect(() => {
      userMoved.current = false;
      const fit = () => (building ? focusTier(tier) : fitAll());
      fit();
      let raf = requestAnimationFrame(() => requestAnimationFrame(() => { if (!userMoved.current) fit(); }));
      // a single double-rAF can still measure an unsettled rect (banner/topbar/font
      // reflow without a resize event) — validate with timed re-fits, userMoved-gated
      const t1 = setTimeout(() => { if (!userMoved.current) fit(); }, 250);
      const t2 = setTimeout(() => { if (!userMoved.current) fit(); }, 1000);
      let ro;
      if (window.ResizeObserver && vpRef.current) {
        ro = new ResizeObserver(() => { if (!userMoved.current) fit(); });
        ro.observe(vpRef.current);
      }
      return () => { cancelAnimationFrame(raf); clearTimeout(t1); clearTimeout(t2); if (ro) ro.disconnect(); };
      /* eslint-disable-next-line */
    }, [building]);
    useEffect(() => { if (building) { userMoved.current = false; focusTier(tier); } /* eslint-disable-next-line */ }, [tier]);
    useEffect(() => {
      const c = funnel.W[0] || null;
      if (c && c !== prevChamp.current) setFireKey(k => k+1);
      prevChamp.current = c;
    }, [funnel]);

    // pan / pinch / wheel
    const onPointerDown = (e) => {
      if (e.target.closest('.knode,.map-ctrl,.minimap,.hud-card,.map-hint,.champ,.builder,.buildcta')) return;
      pointers.current.set(e.pointerId, { x:e.clientX, y:e.clientY });
      try { e.currentTarget.setPointerCapture(e.pointerId); } catch {}
      if (pointers.current.size === 1) { panStart.current = { x:e.clientX, y:e.clientY, vx:view.x, vy:view.y }; setDragging(true); }
      else if (pointers.current.size === 2) startPinch();
    };
    const startPinch = () => { const p=[...pointers.current.values()];
      pinchStart.current={ dist:Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y), mid:{x:(p[0].x+p[1].x)/2,y:(p[0].y+p[1].y)/2}, view:{...view} }; panStart.current=null; };
    const onPointerMove = (e) => {
      if (!pointers.current.has(e.pointerId)) return;
      pointers.current.set(e.pointerId, { x:e.clientX, y:e.clientY });
      if (pointers.current.size===2 && pinchStart.current) {
        userMoved.current = true;
        const p=[...pointers.current.values()], dist=Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y), ps=pinchStart.current;
        const r=vpRef.current.getBoundingClientRect(), mx=ps.mid.x-r.left, my=ps.mid.y-r.top;
        const ns=clamp(ps.view.scale*(dist/ps.dist),0.26,1.6), k=ns/ps.view.scale;
        setView({ scale:ns, x:mx-(mx-ps.view.x)*k, y:my-(my-ps.view.y)*k });
      } else if (panStart.current) {
        userMoved.current = true;
        setView(v => ({ ...v, x: panStart.current.vx+(e.clientX-panStart.current.x), y: panStart.current.vy+(e.clientY-panStart.current.y) }));
      }
    };
    const onPointerUp = (e) => {
      pointers.current.delete(e.pointerId);
      if (pointers.current.size<2) pinchStart.current=null;
      if (pointers.current.size===0) { panStart.current=null; setDragging(false); }
      else if (pointers.current.size===1) { const p=[...pointers.current.values()][0]; panStart.current={x:p.x,y:p.y,vx:view.x,vy:view.y}; }
    };
    const onWheel = (e) => { if (e.target.closest('.builder,.map-ctrl,.minimap,.hud-card')) return; userMoved.current = true; e.preventDefault(); const r=vpRef.current.getBoundingClientRect(), mx=e.clientX-r.left, my=e.clientY-r.top;
      setView(v=>{ const ns=clamp(v.scale*(1-e.deltaY*0.0014),0.26,1.6),k=ns/v.scale; return {scale:ns,x:mx-(mx-v.x)*k,y:my-(my-v.y)*k}; }); };
    const zoomBy = (f) => { userMoved.current = true; const r=vpRef.current.getBoundingClientRect(),mx=(r.width-(building?372:0))/2,my=r.height/2;
      setView(v=>{ const ns=clamp(v.scale*f,0.26,1.6),k=ns/v.scale; return {scale:ns,x:mx-(mx-v.x)*k,y:my-(my-v.y)*k}; }); };

    // editing: tap a placed team -> remove it + deeper picks, reopen build there
    const onTeamTap = (code) => {
      if (building) return;                       // in build, taps are in the panel
      setFunnel(CTCB.removePick(funnel, code));
      setBuilding(true);
    };
    const onPick = (code) => { if (tier) setFunnel(CTCB.addPick(funnel, tier, code)); };
    const onDeselect = (code) => { if (tier) setFunnel(CTCB.deselect(funnel, tier, code)); };

    // connectors
    const conns = useMemo(() => {
      const out = [];
      const outX = (p) => p.side==='left' ? p.x+NW : p.x;
      const slotY = (p,s) => p.y + (s===0?0.30:0.70)*NH;
      Object.values(CTC.matches).forEach(m => {
        if (!m.parent) return;
        const cp = LAYOUT.pos[m.id], pp = LAYOUT.pos[m.parent], pSide = pp.side;
        const x1 = outX(cp), y1 = cp.y+NH/2;
        const x2 = pSide==='center' ? (cp.side==='left'?pp.x:pp.x+NW) : (pSide==='left'?pp.x:pp.x+NW);
        out.push({ d: bez(x1,y1,x2,slotY(pp,m.parentSlot)), lit: !!place.winners[m.id], k:'c'+m.id });
      });
      const fp = LAYOUT.pos[CTC.FINAL_ID];
      out.push({ d: vbez(CX, fp.y, LAYOUT.champ.y+CHAMP_H), lit: !!champion, k:'champ' });
      return out;
    }, [place, champion]);

    const miniVP = (() => { const vp=vpRef.current; if(!vp) return null; const r=vp.getBoundingClientRect();
      return { x:-view.x/view.scale, y:-view.y/view.scale, w:r.width/view.scale, h:r.height/view.scale }; })();

    const headers = [];
    ['R32','R16','QF','SF'].forEach(r => { ['left','right'].forEach(s =>
      headers.push({ x: colCenter(r,s), label: CTC.ROUND_META[r].short, sub: CTC.ROUND_META[r].label })); });
    headers.push({ x: CX, label:'FINAL', sub:'WIN IT ALL' });

    const Ico = window.Ico;

    return React.createElement('div', { ref:vpRef, className:`map ${dragging?'dragging':''}`,
      onPointerDown, onPointerMove, onPointerUp, onPointerCancel:onPointerUp, onWheel },

      React.createElement('div', { className:'map__canvas', style:{ transform:`translate(${view.x}px,${view.y}px) scale(${view.scale})` } },
        React.createElement('svg', { className:'map__svg', width:CANVAS_W, height:CANVAS_H },
          conns.map(c => React.createElement('path', { key:c.k, d:c.d, className:`conn ${c.lit?'conn--lit':''}` }))),
        headers.map((h,i) => React.createElement('div', { key:i, className:'col-head', style:{ left:h.x, top:TOP-58 } },
          h.label, React.createElement('small', null, h.sub))),
        Object.keys(CTC.matches).map(id => React.createElement(KnockNode, {
          key:id, id, pos:LAYOUT.pos[id], side:LAYOUT.pos[id].side, place, building, onTeamTap,
          onOpenSlot:(round, side)=>{ setTarget({ tier: round==='F' ? (funnel.W.length ? 'F' : 'W') : round, side }); setBuilding(true); } })),
        React.createElement(ChampNode, { pos:LAYOUT.champ, champion, building, onTeamTap })
      ),

      // HUD
      // HUD — collapsible status + the one persistent combo action
      !building && React.createElement('div', { className:'hud' },
        champion
          ? React.createElement('div', { className:'hud-card hud-card--slim' },
              React.createElement('button', { className:'hud-pill', onClick:()=>setHudOpen(o=>!o) },
                React.createElement(Crest, { code:champion, size:'xs', ring:false }),
                React.createElement('span', { className:'hud-pill__champ' }, champion),
                React.createElement('span', { className:'hud-pill__dot' }),
                React.createElement('span', { className:'hud-pill__stat tabular' }, `${prog.picks}/32`),
                React.createElement('span', { className:'hud-pill__dot' }),
                React.createElement('span', { className:'hud-pill__stat tabular' }, `$${prog.picks*stakeEach}`),
                React.createElement('span', { className:`hud-pill__chev ${hudOpen?'hud-pill__chev--up':''}` }, Ico('chevronR',{size:15}))),
              hudOpen && React.createElement('div', { className:'hud-expand' },
                React.createElement('div', { className:'hud-sub' }, complete
                  ? 'Every round called. Tap a team to swap it, or take it to your ticket.'
                  : 'Tap a team to swap it, keep building outward, or add it to your ticket.'),
                React.createElement('div', { className:'hud-plan' }, 'Your plan — nothing staked until the ticket.'),
                !complete && React.createElement(Btn, { variant:'lime', size:'sm', full:true, onClick:()=>setBuilding(true), iconLeft:Ico('sparkles',{size:15}) }, 'Keep building')))
          : React.createElement('div', { className:'hud-card' },
              React.createElement('div', { className:'hud-title' }, 'Call the Cup'),
              React.createElement('div', { className:'hud-sub' }, 'Start with who lifts the trophy, then call who they beat on the way. Skip whenever — your picks lock at kickoff.'),
              React.createElement(Btn, { variant:'lime', size:'sm', full:true, onClick:()=>setBuilding(true), iconLeft:Ico('bracket',{size:15}), className:'', }, 'Build your map')),

        champion && React.createElement('button', { className:'hud-parlay', onClick:onParlay },
          React.createElement('span', { className:'hud-parlay__i' }, Ico('zap',{size:16})),
          React.createElement('span', { className:'hud-parlay__txt' },
            React.createElement('b', null, 'Build a combo from your picks'),
            React.createElement('small', null, 'Stack your diverse calls into one multiplied bet \u2014 opens the combo builder')),
          React.createElement('span', { className:'hud-parlay__arrow' }, Ico('arrowR',{size:16})))
      ),

      // first-run CTA when nothing picked and not building
      false && React.createElement('div', { className:'buildcta' },
        React.createElement('div', { className:'buildcta__trophy' }, Ico('trophy',{size:52})),
        React.createElement('div', { className:'buildcta__t' }, 'Who lifts the trophy?'),
        React.createElement('div', { className:'buildcta__s' }, 'Pick your champion, then call who they beat at every round. One pick is a bet — go as deep as you dare.'),
        React.createElement(Btn, { variant:'solid', size:'lg', onClick:()=>setBuilding(true), iconLeft:Ico('trophy',{size:18}) }, 'Start your map')
      ),

      // controls
      React.createElement('div', { className:'map-ctrl', style:{ right: building?412:18 } },
        React.createElement('div', { className:'ctrl-row' },
          React.createElement(Btn, { variant:'ghost', size:'sm', onClick:fitFinal }, 'Final'),
          React.createElement(Btn, { variant:'ghost', size:'sm', onClick:fitAll }, 'Fit')),
        React.createElement('div', { className:'zoomgroup' },
          React.createElement('button', { onClick:()=>zoomBy(1.25), 'aria-label':'Zoom in' }, Ico('plus')),
          React.createElement('button', { onClick:()=>zoomBy(0.8), 'aria-label':'Zoom out' }, Ico('minus')))),

      // minimap
      !building && React.createElement('div', { className:'minimap', onClick:(e)=>{
          userMoved.current = true;
          const r=e.currentTarget.getBoundingClientRect(), cx=((e.clientX-r.left)/r.width)*CANVAS_W, cy=((e.clientY-r.top)/r.height)*CANVAS_H;
          const vp=vpRef.current.getBoundingClientRect(); setView(v=>({ ...v, x:vp.width/2-cx*v.scale, y:vp.height/2-cy*v.scale })); } },
        React.createElement('svg', { viewBox:`0 0 ${CANVAS_W} ${CANVAS_H}`, preserveAspectRatio:'xMidYMid meet' },
          Object.keys(CTC.matches).map(id => React.createElement('rect', { key:id, x:LAYOUT.pos[id].x, y:LAYOUT.pos[id].y, width:NW, height:NH, rx:14,
            fill: place.winners[id] ? 'var(--green)' : 'rgba(11,16,51,.16)' })),
          React.createElement('rect', { x:LAYOUT.champ.x, y:LAYOUT.champ.y, width:CHAMP_W, height:CHAMP_H, rx:20, fill: champion?'var(--red)':'rgba(11,16,51,.16)' }),
          miniVP && React.createElement('rect', { className:'mini-vp', x:miniVP.x, y:miniVP.y, width:miniVP.w, height:miniVP.h, rx:20 }))),

      hint && !building && champion && React.createElement('div', { className:'map-hint' },
        React.createElement('span', null, 'Drag to pan · scroll to zoom · ', React.createElement('b', null, 'tap a team to swap')),
        React.createElement('button', { onClick:()=>setHint(false), 'aria-label':'Dismiss' }, '×')),

      // BUILD PICKER
      building && React.createElement(Builder, {
        funnel, tier, complete, search, setSearch, stakeEach, targetSide: target && target.side,
        onBack:()=>{ const mm=CTCB.TIER_META[tier]; if(mm && mm.idx>0) setTarget({ tier: CTCB.TIERS[mm.idx-1], side: target && target.side }); },
        onAutoFill:()=>{ setFunnel(CTCB.buildFunnel('favorites')); setTarget(null); },
        onPick, onDeselect, onRemoveTeam:(code)=>setFunnel(CTCB.removePick(funnel, code)), onClose:()=>{ setBuilding(false); setTarget(null); }, onReviewTicket }),

      React.createElement(Confetti, { fire:fireKey })
    );
  }

  // ---------- build picker panel ----------
  function Builder({ funnel, tier, complete, search, setSearch, stakeEach, targetSide, onBack, onAutoFill, onPick, onDeselect, onRemoveTeam, onClose, onReviewTicket }) {
    const meta = tier ? CTCB.TIER_META[tier] : null;
    const used = CTCB.allPicked(funnel);
    const cap = tier ? CTCB.CAP[tier] : 0;
    const sel = tier ? funnel[tier] : [];
    const prog = CTCB.progress(funnel);

    const list = useMemo(() => {
      const q = search.trim().toLowerCase();
      return Object.values(CTC.teams)
        .filter(t => !targetSide || (targetSide==='left' ? 'ABCDEF' : 'GHIJKL').indexOf(t.group) >= 0)
        .filter(t => !q || t.name.toLowerCase().includes(q) || t.code.toLowerCase().includes(q))
        .sort((a,b) => b.power - a.power);
    }, [search, targetSide]);

    return React.createElement('div', { className:'builder' },
      React.createElement('div', { className:'builder__head' },
        React.createElement('div', { className:'builder__step' },
          React.createElement('span', { className:'builder__stepl' }, complete ? 'Map complete' : `Step ${meta.idx+1} of 6 · ${meta.label}`),
          React.createElement('button', { className:'builder__close', onClick:onClose, 'aria-label':'Close' }, window.Ico('x',{size:16}))),
        React.createElement('div', { className:'builder__dots' },
          CTCB.TIERS.map(t => {
            const full = funnel[t].length === CTCB.CAP[t];
            const now = t === tier;
            return React.createElement('div', { key:t, className:`builder__dot ${full?'builder__dot--done':''} ${now?'builder__dot--now':''}` });
          })),
        complete
          ? React.createElement(React.Fragment, null,
              React.createElement('div', { className:'builder__q' }, 'You called the whole thing.'),
              React.createElement('div', { className:'builder__hint' }, 'All 32 teams placed, champion crowned. Review your ticket to set stakes and place it.'))
          : React.createElement(React.Fragment, null,
              React.createElement('div', { className:'builder__q' }, meta.q),
              React.createElement('div', { className:'builder__hint' }, tier==='W'
                ? 'Your boldest call — the longest odds and the biggest payout.'
                : `Pick ${cap===1?'the team':`${cap} teams`} you back to ${meta.action}.`),
              React.createElement('div', { className:'builder__count' },
                'Selected ', React.createElement('b', null, `${sel.length}`), ` / ${cap}`))
      ),

      !complete && React.createElement('div', { className:'builder__search' },
        React.createElement('input', { value:search, onChange:e=>setSearch(e.target.value), placeholder:'Search 48 teams…' })),

      !complete && React.createElement('div', { className:'builder__grid' },
        (function () {
          const renderTeam = (t) => {
            const isSel = sel.includes(t.code);
            const isUsed = used.has(t.code) && !isSel;
            const order = isSel ? sel.indexOf(t.code)+1 : null;
            return React.createElement('button', {
              key:t.code, className:`pteam ${isSel?'pteam--sel':''} ${isUsed?'pteam--used':''}`,
              onClick: ()=> isSel ? onDeselect(t.code) : isUsed ? onRemoveTeam(t.code) : onPick(t.code) },
              React.createElement(Crest, { code:t.code, size:'sm' }),
              React.createElement('div', { className:'pteam__txt' },
                React.createElement('div', { className:'pteam__name' }, t.name),
                React.createElement('div', { className:'pteam__odds tabular' },
                  React.createElement('span', { className:'pteam__grp', style: isSel?{ background:'rgba(255,255,255,.25)', color:'#fff' }:null }, `GRP ${t.group}`),
                  isUsed ? 'In · tap to remove' : `${CTCB.stagePrice(t.code, tier)}%`)),
              isSel
                ? React.createElement('span', { className:'pteam__badge' }, cap>1?order:window.Ico('check',{size:13}))
                : null);
          };
          if (search.trim()) return list.map(renderTeam);
          const out = [];
          CTC.groups.filter(g => !targetSide || (targetSide==='left' ? 'ABCDEF' : 'GHIJKL').indexOf(g.id) >= 0).forEach(g => {
            const inCount = g.teams.filter(c => used.has(c)).length;
            out.push(React.createElement('div', { key:'h'+g.id, className:'builder__ghead' },
              React.createElement('span', { className:'builder__gdot', style:{ background:g.color } }),
              `Group ${g.id}`,
              React.createElement('small', null, g.city),
              inCount>0 && React.createElement('span', { className:'builder__gcount' }, `${inCount} in`)));
            g.teams.map(c => CTC.teams[c]).sort((a,b)=>b.power-a.power).forEach(t => out.push(renderTeam(t)));
          });
          return out;
        })()),

      React.createElement('div', { className:'builder__foot' },
        React.createElement('div', { className:'builder__stake' },
          React.createElement('span', { className:'builder__stakel' }, `${prog.picks} pick${prog.picks===1?'':'s'} · min stake`),
          React.createElement('span', { className:'builder__stakev tabular' }, `$${prog.picks*stakeEach}`, React.createElement('small', null, ` @ $${stakeEach}`))),
        React.createElement('div', { className:'builder__btns' },
          prog.picks>0 && React.createElement(Btn, { variant:'lime', size:'md', full:true, onClick:onReviewTicket, iconLeft:window.Ico('ticket',{size:16}) }, 'Add to ticket'),
          React.createElement(Btn, { variant:'ghost', size:'md', full: prog.picks===0, onClick:onClose }, prog.picks>0 ? 'Save & close' : 'Close')),
        !complete && React.createElement('div', { className:'builder__nav' },
          meta && meta.idx>0 && React.createElement('button', { className:'builder__navbtn', onClick:onBack }, window.Ico('chevronL',{size:13}), 'Back'),
          React.createElement('button', { className:'builder__navbtn', onClick:onAutoFill }, window.Ico('sparkles',{size:13}), 'Auto-fill the rest by favorites'))
      )
    );
  }

  // ---------- knockout node ----------
  function KnockNode({ id, pos, side, place, building, onTeamTap, onOpenSlot }) {
    const m = CTC.matches[id];
    const slots = place.slots[id] || [null, null];
    return React.createElement('div', { className:`knode ${side==='right'?'knode--right':''}`, style:{ left:pos.x, top:pos.y, width:NW } },
      slots.map((code, si) => {
        const filled = !!code; const win = place.winners[id] === code && filled;
        return React.createElement('div', {
          key:si, className:`kslot ${filled?'kslot--filled':''} ${win?'kslot--win':''} ${!filled&&!building?'kslot--open':''}`,
          onClick: filled ? (!building ? ()=>onTeamTap(code) : undefined) : (!building ? ()=>onOpenSlot(m.round, side) : undefined) },
          filled
            ? React.createElement(React.Fragment, null,
                React.createElement(Crest, { code, size:'xs', ring:false }),
                React.createElement('span', { className:'kslot__code' }, code),
                React.createElement('span', { className:'kslot__odds tabular' }, `${CTC.reachOdds(code, m.round)}%`))
            : React.createElement(React.Fragment, null,
                React.createElement('span', { className:'crest crest--empty', style:{ width:22, height:22 } }),
                React.createElement('span', { className:'kslot__empty' }, 'Open'),
                !building ? React.createElement('span', { className:'kslot__add' }, window.Ico('plus',{size:13})) : null));
      })
    );
  }

  // ---------- champion ----------
  function ChampNode({ pos, champion, building, onTeamTap }) {
    if (!champion) return React.createElement('div', { className:'champ champ--empty', style:{ left:pos.x, top:pos.y, minHeight:CHAMP_H } },
      React.createElement('div', { className:'champ__k' }, 'World Champion'),
      React.createElement('div', { className:'champ__trophy', style:{ color:'var(--gold)' } }, window.Ico('trophy',{size:30})),
      React.createElement('div', { className:'champ__name' }, 'Call it'),
      React.createElement('div', { className:'champ__odds' }, 'Pick who lifts the trophy'));
    const t = CTC.teams[champion];
    return React.createElement('div', { className:'champ', style:{ left:pos.x, top:pos.y, minHeight:CHAMP_H, cursor: building?'default':'pointer' },
        onClick: building ? undefined : ()=>onTeamTap(champion) },
      React.createElement('div', { className:'champ__k' }, 'World Champion'),
      React.createElement('div', { className:'champ__trophy', style:{ color:'#fff' } }, window.Ico('trophy',{size:26})),
      React.createElement('div', { className:'champ__crest' }, React.createElement(Crest, { code:champion, size:'lg' })),
      React.createElement('div', { className:'champ__name' }, t.name),
      React.createElement('div', { className:'champ__odds tabular' }, `${CTC.championOdds(champion)}% implied · your champion`)
    );
  }

  return MapScreen;
})();
window.MapScreen = MapScreen;
