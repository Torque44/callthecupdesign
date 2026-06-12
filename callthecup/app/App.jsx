/* ============================================================
   CALL THE CUP — app shell, wallet, routing
   ============================================================ */
const { useState, useEffect, useRef } = React;

const ROUTES = [
  { id:'map',     label:'Map',     icon:'bracket' },
  { id:'feed',    label:'Live',    icon:'activity', live:true },
  { id:'markets', label:'Markets', icon:'trending' },
  { id:'ticket',  label:'Ticket',  icon:'ticket' },
  { id:'parlay',  label:'Parlay',  icon:'zap' },
  { id:'copy',    label:'Copy',    icon:'copy' },
  { id:'opps',    label:'Edges',   icon:'target' },
];
const MOBILE_TABS = ['map','feed','markets','ticket','parlay'];

/* wallet UI lives in app/Wallet.jsx → window.WalletChip / window.WalletSheets */

function App() {
  const [screen, setScreen] = useState('map');
  const [funnel, setFunnel] = useLocalStorage('ctc_funnel_v1', window.CTCB.emptyFunnel());
  const [extras, setExtras] = useLocalStorage('ctc_extras', []);          // market-added contracts
  const [stakes, setStakes] = useLocalStorage('ctc_stakes', {});           // {key: stake}
  const [positions, setPositions] = useLocalStorage('ctc_positions_v3', window.CTC.portfolioSeed.open.concat(window.CTC.portfolioSeed.redeemable));
  const [settled, setSettled] = useLocalStorage('ctc_settled_v1', window.CTC.portfolioSeed.settled);
  const [orders, setOrders] = useLocalStorage('ctc_orders', window.CTC.portfolioSeed.orders);
  const [parlaySel, setParlaySel] = useLocalStorage('ctc_parlay_sel', {});   // {rowId: sideKey}
  const [reserved, setReserved] = useLocalStorage('ctc_reserved', []);       // reserved parlays
  const [building, setBuilding] = useState(false);
  const [wallet, setWallet] = useLocalStorage('ctc_wallet_v2', {});  // {status, account, signer, key, balance, backedUp}
  const [walletSheet, setWalletSheet] = useState(null);   // null|connect|provision|deposit|signing
  const [signing, setSigning] = useState(null);           // payload for signing sheet
  const [sharePayload, setSharePayload] = useState(null); // share sheet
  const [moment, setMoment] = useState(null);            // win/redeem hero moment
  const [inbound, setInbound] = useLocalStorage('ctc_inbound', null); // received share
  const [matchId, setMatchId] = useState(null);                       // open match center
  const [seenIntro, setSeenIntro] = useLocalStorage('ctc_intro_v1', false);
  function openMatch(id) { setMatchId(id); setScreen('match'); }
  useEffect(() => { setSharePayload(null); setMoment(null); }, [screen]);   // sheets never persist across screens
  const [streak] = useLocalStorage('ctc_streak', 7);
  const [xp, setXp] = useLocalStorage('ctc_xp', 2480);
  const [toast, setToast] = useState(null);
  const [fire, setFire] = useState(0);
  const toastTimer = useRef(null);
  const STAKE_EACH = 5;

  function showToast(content, xp) {
    setToast(content);
    if (xp) setXp(x => x + xp);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(()=>setToast(null), 3200);
  }

  function shareWin(p) { setSharePayload({ kind:'win', owner:'@you', champion:p.team, title:p.title, stake:0, payout:p.shares, legs:[{ label:p.title, team:p.team, pct:100 }] }); }
  function seedComboFromBracket() {
    const placed = new Set(['W','F','SF','QF','R16','R32'].flatMap(t => funnel[t] || []));
    if (!placed.size) return;
    const next = {};
    window.CTC.legRows.filter(r => r.type === 'Moneyline').forEach(r => {
      const win = r.sides.find(s => placed.has(s.code));
      if (win) next[r.id] = win.key;
    });
    if (Object.keys(next).length) { setParlaySel(next); showToast(React.createElement(React.Fragment, null, window.Ico('zap',{size:15}), `Pulled ${Object.keys(next).length} of your picks into a combo.`)); }
  }
  function shareParlay(slip, stake) {
    const payout = stake * slip.multiple;
    setSharePayload({ kind:'parlay', owner:'@you', multiple:slip.multiple, stake, payout,
      legs: slip.distinct.map(l => ({ label: l.side.label, team:l.side.code, pct: l.side.pct })) });
  }
  function shareBasket(contracts, totalStake, combined) {
    const adds = Math.round(contracts.reduce((s,c)=> s + Math.max(5,(stakes[c.key]||5)) * window.CTC.decimalFromPct(c.price), 0));
    setSharePayload({ kind:'basket', owner:'@you', champion: funnel.W[0], title: funnel.W[0] ? `${window.CTC.teams[funnel.W[0]].name} to win it all` : 'My bracket',
      stake: totalStake, payout: adds,   // payouts ADD — never the multiplied fantasy
      legs: contracts.map(c => ({ label: c.label, team: c.team, pct: c.price })) });
  }
  function openInbound(item) {
    setInbound(null);
    if (item.kind === 'parlay') setScreen('parlay'); else setScreen('ticket');
    showToast(React.createElement(React.Fragment, null, window.Ico('check',{size:15}), 'Loaded the shared ', item.kind==='parlay'?'parlay':'bracket', '.'));
  }

  function addMarket(m) {
    const stage = m.type==='Outright winner' ? 'W' : m.type==='Reach the final' ? 'F'
      : m.type==='Group winner' ? 'G' : m.type.includes('semi') ? 'SF' : 'QF';
    const c = { key:'MK-'+m.id, team:m.team, stage, label:m.label, price:m.price };
    setExtras(t => t.some(x=>x.key===c.key) ? t : [...t, c]);
    setXp(x=>x+25);
    showToast(React.createElement(React.Fragment, null,
      React.createElement('span', { className:'toast__crest' }, React.createElement(Crest, { code:m.team, size:'xs' })),
      'Added as a single bet on your ticket. ', React.createElement('b', null, '+25 XP')));
  }
  function removeExtra(key) { setExtras(t => t.filter(c=>c.key!==key)); }
  function addOpp(o) {
    const adds = o.legs.map((l, i) => ({ key:'OP-'+o.id+'-'+i, team:o.team, stage:'G', label:l.label, price:l.price }));
    setExtras(t => { const have = new Set(t.map(x=>x.key)); return [...t, ...adds.filter(a=>!have.has(a.key))]; });
    setXp(x=>x+30);
    showToast(React.createElement(React.Fragment, null, window.Ico('target',{size:15}), 'Both legs added to your ticket as single bets. ', React.createElement('b', null, '+30 XP')));
  }

  // simulate live price drift on open positions
  useEffect(() => {
    if (!positions.length) return;
    const id = setInterval(() => {
      setPositions(ps => ps.map(p => {
        if (p.won || p.now >= 100) return p;                 // settled winners don't drift
        const drift = (Math.random()-0.46) * 1.4;
        const now = Math.max(2, Math.min(98.5, p.now + drift));
        return { ...p, now: Math.round(now*10)/10 };
      }));
    }, 2600);
    return () => clearInterval(id);
  }, [positions.length]);

  function placeBets(open, stakeOf) {
    const total = open.reduce((s,c)=>s+stakeOf(c.key),0);
    if (wallet.status !== 'ready' && wallet.status !== 'unfunded') {
      if (!wallet.status || wallet.status === 'fresh') window.WalletFns.start(setWallet, setWalletSheet);
      else setWalletSheet('backup');
      return;
    }
    if ((wallet.balance||0) < total) { setWalletSheet('deposit'); showToast(React.createElement(React.Fragment,null, window.Ico('wallet',{size:15}), 'Add funds to cover this stake.')); return; }
    const run = () => {
      const newPos = open.map(c => ({ key:c.key, team:c.team, stage:c.stage, outcome:'Yes', title:c.label,
        shares: Math.round(stakeOf(c.key)/(c.price/100)), avg: c.price, now: c.price, placedAt: Date.now() }));
      setPositions(ps => [...newPos, ...ps]);
      setWallet(w => ({ ...w, balance: Math.max(0, (w.balance||0) - total) }));
      setFire(f=>f+1); setXp(x=>x+100);
      showToast(React.createElement(React.Fragment, null,
        window.Ico('check',{size:18}), React.createElement('span', null, `${open.length} position${open.length===1?'':'s'} placed. `), React.createElement('b', null, '+100 XP')));
    };
    setSigning({ label: `Placing ${open.length} position${open.length===1?'':'s'} for $${Math.round(total)}.`,
      rows: [['Positions', String(open.length)], ['Total stake', '$'+Math.round(total)], ['Network', 'Polygon']], run });
    setWalletSheet('signing');
  }
  function placeLimit(o) { setOrders(os => [{ ...o, id:'LO'+Date.now() }, ...os]); showToast(React.createElement(React.Fragment,null, window.Ico('clock',{size:15}), `Limit resting · sell ${o.shares} @ ${o.price}¢.`)); }
  function cancelOrder(id) { setOrders(os => os.filter(x=>x.id!==id)); showToast('Limit order cancelled.'); }
  function sellPosition({ key, sharesSold, proceeds, realized, px }) {
    setPositions(ps => ps.flatMap(p => {
      if (p.key !== key) return [p];
      const left = p.shares - sharesSold;
      return left > 0 ? [{ ...p, shares: left, partiallyClosed:true }] : [];
    }));
    const p = positions.find(x => x.key === key);
    if (p) setSettled(s => [{ key:'C'+Date.now(), team:p.team, title:p.title, outcome:p.outcome, result:'sold', shares:sharesSold, avg:p.avg, proceeds, date:'Today' }, ...s]);
    setWallet(w => ({ ...w, balance: (w.balance||0) + proceeds, status: (w.status==='unfunded'||w.status==='ready')?'ready':w.status }));
    setXp(x=>x+15);
    showToast(React.createElement(React.Fragment, null, window.Ico('zap',{size:16}), `Sold for $${proceeds.toFixed(2)}. `, React.createElement('b', null, '+15 XP')));
  }
  function redeemPosition(key) {
    const p = positions.find(x => x.key === key); if (!p) return;
    const proceeds = p.shares; // $1/share
    setPositions(ps => ps.filter(x => x.key !== key));
    setSettled(s => [{ key:'W'+Date.now(), team:p.team, title:p.title, outcome:p.outcome, result:'won', shares:p.shares, avg:p.avg, proceeds, date:'Today' }, ...s]);
    setWallet(w => ({ ...w, balance: (w.balance||0) + proceeds, status: (w.status==='unfunded'||w.status==='ready')?'ready':w.status }));
    setFire(f=>f+1); setXp(x=>x+75);
    setMoment({ kind:'terminal', team:p.team, title:`${CTC.teams[p.team]?CTC.teams[p.team].name:p.team} — you called it`, payout:proceeds,
      cupIQ: Math.round(p.shares*(100-p.avg)/100*12), streak: (streak||7)+1, claimed:true, onShare:()=>shareWin(p) });
  }
  function redeemAll() {
    const wins = positions.filter(p => p.won || p.now >= 100); if (!wins.length) return;
    const total = wins.reduce((s,p)=>s+p.shares,0);
    setSettled(s => [...wins.map(p => ({ key:'W'+p.key, team:p.team, title:p.title, outcome:p.outcome, result:'won', shares:p.shares, avg:p.avg, proceeds:p.shares, date:'Today' })), ...s]);
    setPositions(ps => ps.filter(p => !(p.won || p.now >= 100)));
    setWallet(w => ({ ...w, balance: (w.balance||0) + total, status: (w.status==='unfunded'||w.status==='ready')?'ready':w.status }));
    setFire(f=>f+1); setXp(x=>x+120);
    setMoment({ kind:'terminal', team:wins[0].team, title:`${wins.length} winners hit`, payout:total,
      cupIQ: wins.reduce((s,p)=>s+Math.round(p.shares*(100-p.avg)/100*12),0), streak:(streak||7)+1, claimed:true,
      onShare:()=>setSharePayload({ kind:'win', owner:'@you', champion:wins[0].team, title:`${wins.length} winning calls`, payout:total, legs:wins.map(p=>({label:p.title, team:p.team, pct:100})) }) });
  }
  function copyMap(newFunnel) {
    setFunnel(newFunnel); setScreen('ticket'); setXp(x=>x+50);
    showToast(React.createElement(React.Fragment, null,
      window.Ico('copy',{size:16}), 'Map copied into your ticket. ', React.createElement('b', null, '+50 XP')));
  }

  const ticketCount = (() => {
    const keys = new Set();
    window.CTCB.deriveContracts(funnel).forEach(c=>keys.add(c.key));
    extras.forEach(c=>keys.add(c.key));
    return keys.size + (wallet.status==='ready' ? positions.length : 0);
  })();

  const Ico = window.Ico;

  return React.createElement('div', { className:'app' },
    // top bar
    React.createElement('header', { className:'topbar' },
      React.createElement('div', { className:'brand', onClick:()=>setScreen('map') },
        React.createElement('div', { className:'brand__mark' }, React.createElement('img', { src:'app/assets/logo.svg', alt:'Call the Cup', className:'brand__logo' })),
        React.createElement('div', null,
          React.createElement('div', { className:'brand__name' }, 'Call the ', React.createElement('b', null, 'Cup')),
          React.createElement('div', { className:'brand__tag' }, 'WORLD CUP 2026'))),

      React.createElement('nav', { className:'nav' },
        ROUTES.map(r => React.createElement('button', { key:r.id, onClick:()=>setScreen(r.id),
          className:`nav__item ${screen===r.id?'nav__item--on':''}` },
          r.live ? React.createElement('span', { className:'live-dot' }) : Ico(r.icon, { size:17 }),
          r.label,
          r.id==='ticket' && ticketCount>0 && React.createElement('span', { className:'nav__badge' }, ticketCount)))),

      React.createElement('div', { className:'topbar__right' },
        React.createElement('div', { className:'statchip statchip--xp' },
          React.createElement('span', { className:'statchip__ico', style:{ color:'var(--c-gold)', display:'flex' } }, Ico('flame',{size:16})),
          React.createElement('div', null,
            React.createElement('div', { className:'statchip__v tabular' }, streak),
            React.createElement('div', { className:'statchip__l' }, 'Streak'))),
        React.createElement('div', { className:'statchip statchip--xp' },
          React.createElement('span', { className:'statchip__ico', style:{ color:'var(--green)', display:'flex' } }, Ico('zap',{size:16})),
          React.createElement('div', null,
            React.createElement('div', { className:'statchip__v tabular' }, xp.toLocaleString()),
            React.createElement('div', { className:'statchip__l' }, 'XP'))),
        React.createElement(WalletChip, { wallet, setWallet, setSheet:setWalletSheet, onStart:()=>window.WalletFns.start(setWallet, setWalletSheet), goPortfolio:()=>setScreen('ticket') })
      )
    ),

    // view
    screen==='map' && React.createElement(WaitlistBanner, null),
    screen==='map' && React.createElement(InboundBanner, { inbound, onOpen:openInbound, onDismiss:()=>setInbound(null) }),
    React.createElement('main', { className:'view' },
      screen==='map' && React.createElement(MapScreen, { funnel, setFunnel, stakeEach:STAKE_EACH, building, setBuilding, onReviewTicket:()=>{ setBuilding(false); setScreen('ticket'); }, onParlay:()=>{ setBuilding(false); seedComboFromBracket(); setScreen('parlay'); } }),
      screen==='feed' && React.createElement(FeedScreen, { onOpenMatch:openMatch, onAffected:()=>setScreen('map') }),
      screen==='markets' && React.createElement(MarketsScreen, { ticket:extras, onAdd:addMarket }),
      screen==='ticket' && React.createElement(TicketScreen, { funnel, extras, stakes, setStakes, positions, settled, orders, pcash:(wallet.balance||0), reserved,
        onPlace:placeBets, onSell:sellPosition, onRedeem:redeemPosition, onRedeemAll:redeemAll, onLimit:placeLimit, onCancelOrder:cancelOrder, onRemoveExtra:removeExtra,
        walletConnected: wallet.status==='ready', walletReady: !!wallet.status && wallet.status!=='fresh', onSetup:()=>window.WalletFns.start(setWallet, setWalletSheet), onDeposit:()=>setWalletSheet('deposit'),
        goMap:()=>setScreen('map'), goParlay:()=>setScreen('parlay'), onShareBasket:shareBasket }),
      screen==='parlay' && React.createElement(ParlayScreen, { sel:parlaySel, setSel:setParlaySel, reserved, setReserved,
        funnel, walletConnected: wallet.status==='ready', onShare:shareParlay, onToast:showToast }),
      screen==='match' && React.createElement(MatchCenter, { matchId, onBack:()=>setScreen('feed'), onParlay:()=>setScreen('parlay') }),
      screen==='copy' && React.createElement(CopyScreen, { onCopy:copyMap, goMap:()=>setScreen('map') }),
      screen==='opps' && React.createElement(OppsScreen, { onAddOpp:addOpp, goTicket:()=>setScreen('ticket') })
    ),

    // mobile bottom nav
    React.createElement('nav', { className:'tabbar' },
      MOBILE_TABS.map(id => { const r = ROUTES.find(x=>x.id===id);
        return React.createElement('button', { key:id, onClick:()=>setScreen(id),
          className:`tabbar__item ${screen===id?'tabbar__item--on':''}`, style:{ position:'relative' } },
          r.live && screen!==id ? React.createElement('span', { className:'live-dot', style:{ width:7,height:7 } }) : Ico(r.icon,{size:22}),
          id==='ticket' && ticketCount>0 && React.createElement('span', { className:'tabbar__badge' }, ticketCount),
          React.createElement('span', null, r.label));
      })
    ),

    toast && React.createElement('div', { className:'toast' }, toast),
    React.createElement(WalletSheets, { wallet, setWallet, sheet:walletSheet, setSheet:setWalletSheet, signing, onToast:showToast }),
    React.createElement(ShareSheet, { payload:sharePayload, onClose:()=>setSharePayload(null), onInbound:(p)=>{ setInbound({ kind:p.kind, owner:'@laila.kits', title:p.title, multiple:p.multiple }); } }),
    !seenIntro && !walletSheet && !building && React.createElement(HowItWorks, { onStart:()=>{ setSeenIntro(true); setScreen('map'); setBuilding(true); }, onClose:()=>setSeenIntro(true) }),
    moment && React.createElement(WinModal, { payload:moment, onClose:()=>setMoment(null) }),
    React.createElement(Confetti, { fire })
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(React.createElement(App));
