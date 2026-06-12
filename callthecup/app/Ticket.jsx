/* ============================================================
   MUNDIAL · CALL THE CUP — Ticket: bet slip + open positions (cash out)
   ============================================================ */
const TicketScreen = (function () {
  const CTC = window.CTC, CTCB = window.CTCB;
  const { useState, useMemo, useEffect, useRef } = React;

  const STAGE_COLOR = { W:'var(--red)', F:'var(--c-purple)', SF:'var(--c-teal)', QF:'var(--c-blue)', R16:'var(--c-indigo)', R32:'var(--muted)', G:'var(--c-gold)' };
  const STAGE_SHORT = { W:'W', F:'F', SF:'SF', QF:'QF', R16:'R16', R32:'R32', G:'G' };
  const MIN = 5;
  const money = (n) => '$' + Math.round(n).toLocaleString('en-US');

  function TicketScreen({ funnel, extras, stakes, setStakes, positions, settled, orders, pcash, reserved, onPlace, onSell, onRedeem, onRedeemAll, onLimit, onCancelOrder, onRemoveExtra, walletConnected, walletReady, onSetup, onDeposit, goMap, goParlay, onShareBasket }) {
    const [tab, setTab] = useState('slip');
    const [slipTab, setSlipTab] = useState('parlay');

    const parlayLegs = useMemo(() => {
      const seen = new Set(); const all = [];
      CTCB.deriveContracts(funnel).forEach(c => { if (!seen.has(c.key)) { seen.add(c.key); all.push(c); } });
      return all;
    }, [funnel]);
    const singles = extras;

    const placedKeys = useMemo(() => new Set(positions.map(p => p.key)), [positions]);
    const openParlay = parlayLegs.filter(c => !placedKeys.has(c.key));
    const openSingles = singles.filter(c => !placedKeys.has(c.key));
    const open = openParlay.concat(openSingles);
    const contracts = parlayLegs.concat(singles);
    const stakeOf = (k) => Math.max(MIN, stakes[k] || MIN);
    const parlayStake = openParlay.reduce((s,c) => s + stakeOf(c.key), 0);
    const singlesStake = openSingles.reduce((s,c) => s + stakeOf(c.key), 0);
    const totalStake = parlayStake + singlesStake;
    const combined = CTCB.combine(openParlay);                 // parlay = bracket predictions only
    const payout = Math.round(parlayStake * (combined.decimal || 0));
    const singlesPayout = openSingles.reduce((s,c) => s + stakeOf(c.key) * CTC.decimalFromPct(c.price), 0); // singles add
    const parlayAdd = openParlay.reduce((s,c) => s + stakeOf(c.key) * CTC.decimalFromPct(c.price), 0);       // road-map futures also ADD

    function setStake(k, v) { setStakes(s => ({ ...s, [k]: Math.max(MIN, v) })); }

    const nothing = !contracts.length && !positions.length;
    if (nothing) {
      return React.createElement('div', { className:'scroller' },
        React.createElement('div', { className:'screen-pad' },
          React.createElement('div', { className:'screen-head' },
            React.createElement('div', null,
              React.createElement('div', { className:'eyebrow' }, 'Bet mode'),
              React.createElement('h1', { className:'screen-title' }, 'Your ticket'))),
          React.createElement('div', { className:'panel', style:{ padding:'52px 24px', textAlign:'center' } },
            React.createElement(Empty, { title:'No picks yet', sub:'Build your map — every team you call lands here as a position.' }),
            React.createElement(Btn, { variant:'lime', onClick:goMap, iconLeft:window.Ico('trophy',{size:16}) }, 'Build your map'))));
    }

    return React.createElement('div', { className:'scroller' },
      React.createElement('div', { className:'screen-pad' },
        React.createElement('div', { className:'screen-head' },
          React.createElement('div', null,
            React.createElement('div', { className:'eyebrow' }, 'Bet mode · settled on Polymarket'),
            React.createElement('h1', { className:'screen-title' }, 'Your ticket')),
          React.createElement(Segmented, { value:tab, onChange:setTab, items:[
            { value:'slip', label:'Bet slip', count: open.length },
            { value:'positions', label:'Positions', count: positions.length },
          ]})),

        tab==='slip'
          ? (open.length
            ? React.createElement('div', { className:'ticket-wrap' },
                React.createElement('div', null,
                  React.createElement('div', { className:'slip-subtabs' },
                    React.createElement(Segmented, { value:slipTab, onChange:setSlipTab, full:true, items:[
                      { value:'parlay', label:'Road map', count: openParlay.length || null },
                      { value:'singles', label:'Single bets', count: openSingles.length || null }] })),
                  slipTab === 'parlay'
                    ? (openParlay.length
                        ? React.createElement(Slip, { open:openParlay, stakeOf, setStake, onRemoveExtra, funnel })
                        : React.createElement('div', { className:'panel', style:{ padding:'40px 24px', textAlign:'center' } },
                            React.createElement(Empty, { title:'No bracket parlay yet', sub:'Call a champion on the Map to build your all-hit parlay.' }),
                            React.createElement(Btn, { variant:'lime', onClick:goMap, iconLeft:window.Ico('trophy',{size:16}) }, 'Build your map')))
                    : (openSingles.length
                        ? React.createElement(Singles, { open:openSingles, stakeOf, setStake, onRemoveExtra })
                        : React.createElement('div', { className:'panel', style:{ padding:'40px 24px', textAlign:'center' } },
                            React.createElement(Empty, { title:'No single bets', sub:'Add markets from Markets or Edges — they settle on their own, payouts add.' })))),
                React.createElement(StakeRail, { openParlay, openSingles, parlayStake, singlesStake, totalStake, parlayAdd, singlesPayout, walletConnected, goParlay, onPlace:()=>onPlace(open, stakeOf), onShare:()=>onShareBasket(open, totalStake, combined) }))
            : React.createElement('div', { className:'panel', style:{ padding:'48px 24px', textAlign:'center' } },
                React.createElement(Empty, { title:'Everything is live', sub:'All your picks are placed. Track them under Positions.' }),
                React.createElement(Btn, { variant:'lime', onClick:()=>setTab('positions') }, 'View positions')))
          : React.createElement(window.Portfolio, { positions, settled, orders, cash:pcash, reserved,
              onSell, onRedeem, onRedeemAll, onLimit, onCancelOrder, walletReady, onSetup, onDeposit, goMap })
      )
    );
  }

  // ---------- bet slip ----------
  function Slip({ open, stakeOf, setStake, onRemoveExtra, funnel }) {
    const n = open.length;
    const [editKey, setEditKey] = useState(null);
    return React.createElement('div', { className:'ticket' },
      React.createElement('div', { className:'ticket__head' },
        React.createElement('div', { className:'ticket__title' },
          React.createElement('small', null, 'CALL THE CUP · BET SLIP'), 'Your road map'),
        React.createElement('div', { style:{ textAlign:'right' } },
          React.createElement('div', { className:'ticket__n' }, n),
          React.createElement('div', { style:{ fontFamily:'var(--mono)', fontSize:10, fontWeight:700, letterSpacing:'.14em', opacity:.9 } }, n===1?'PICK':'PICKS'))),
      React.createElement('div', { className:'ticket__hint' }, 'Tap a leg to size its stake. Map picks edit on the bracket.'),
      React.createElement('div', { className:'ticket__body' },
        open.map(c => {
          const inFunnel = funnel[c.stage] && funnel[c.stage].includes(c.team);
          const isEdit = editKey === c.key;
          return React.createElement('div', { key:c.key, className:`tcontract ${isEdit?'tcontract--open':''}` },
            React.createElement('button', { className:'tcontract__main', onClick:()=>setEditKey(isEdit?null:c.key) },
              React.createElement('div', { className:'tstage', style:{ background: STAGE_COLOR[c.stage]||'var(--ink)' } }, STAGE_SHORT[c.stage]||'·'),
              React.createElement(Crest, { code:c.team, size:'sm' }),
              React.createElement('div', { className:'tcontract__txt' },
                React.createElement('div', { className:'tcontract__label' }, c.label),
                React.createElement('div', { className:'tcontract__sub tabular' }, `${c.price}% implied · ${CTC.decimalFromPct(c.price).toFixed(2)}x · pays ${money(stakeOf(c.key)*CTC.decimalFromPct(c.price))}`)),
              React.createElement('div', { className:'tcontract__stake tabular' }, '$'+stakeOf(c.key),
                React.createElement('span', { className:`tcontract__chev ${isEdit?'tcontract__chev--up':''}` }, window.Ico('chevronR',{size:14})))),
            inFunnel
              ? React.createElement('span', { className:'tcontract__src' }, 'MAP')
              : React.createElement('button', { className:'tcontract__x', onClick:()=>onRemoveExtra(c.key), 'aria-label':'Remove leg' }, window.Ico('x',{size:15})),
            isEdit && React.createElement('div', { className:'tcontract__edit' },
              React.createElement('div', { className:'stepper' },
                React.createElement('button', { onClick:()=>setStake(c.key, stakeOf(c.key)-5), disabled:stakeOf(c.key)<=MIN, 'aria-label':'Less' }, '\u2212'),
                React.createElement('span', { className:'stepper__v tabular' }, '$'+stakeOf(c.key)),
                React.createElement('button', { onClick:()=>setStake(c.key, stakeOf(c.key)+5), 'aria-label':'More' }, '+')),
              React.createElement('div', { className:'tcontract__chips' },
                [5,10,25,50].map(v => React.createElement('button', { key:v, className:`tchip ${stakeOf(c.key)===v?'tchip--on':''}`, onClick:()=>setStake(c.key, v) }, '$'+v)))));
        }))
    );
  }

  // ---------- single bets (separate market trades — payouts add) ----------
  function Singles({ open, stakeOf, setStake, onRemoveExtra }) {
    const [editKey, setEditKey] = useState(null);
    return React.createElement('div', { className:'ticket ticket--singles' },
      React.createElement('div', { className:'singles-head' },
        React.createElement('div', null,
          React.createElement('div', { className:'singles-head__t' }, 'Single bets'),
          React.createElement('div', { className:'singles-head__s' }, 'Separate market trades — each settles on its own, payouts add.')),
        React.createElement('span', { className:'singles-head__n tabular' }, open.length)),
      React.createElement('div', { className:'ticket__body' },
        open.map(c => {
          const isEdit = editKey === c.key;
          return React.createElement('div', { key:c.key, className:`tcontract ${isEdit?'tcontract--open':''}` },
            React.createElement('button', { className:'tcontract__main', onClick:()=>setEditKey(isEdit?null:c.key) },
              React.createElement('div', { className:'tstage', style:{ background:'var(--c-gold)' } }, 'M'),
              React.createElement(Crest, { code:c.team, size:'sm' }),
              React.createElement('div', { className:'tcontract__txt' },
                React.createElement('div', { className:'tcontract__label' }, c.label),
                React.createElement('div', { className:'tcontract__sub tabular' }, `${c.price}% · pays ${money(stakeOf(c.key)*CTC.decimalFromPct(c.price))}`)),
              React.createElement('div', { className:'tcontract__stake tabular' }, '$'+stakeOf(c.key),
                React.createElement('span', { className:`tcontract__chev ${isEdit?'tcontract__chev--up':''}` }, window.Ico('chevronR',{size:14})))),
            React.createElement('button', { className:'tcontract__x', onClick:()=>onRemoveExtra(c.key), 'aria-label':'Remove bet' }, window.Ico('x',{size:15})),
            isEdit && React.createElement('div', { className:'tcontract__edit' },
              React.createElement('div', { className:'stepper' },
                React.createElement('button', { onClick:()=>setStake(c.key, stakeOf(c.key)-5), disabled:stakeOf(c.key)<=MIN, 'aria-label':'Less' }, '\u2212'),
                React.createElement('span', { className:'stepper__v tabular' }, '$'+stakeOf(c.key)),
                React.createElement('button', { onClick:()=>setStake(c.key, stakeOf(c.key)+5), 'aria-label':'More' }, '+')),
              React.createElement('div', { className:'tcontract__chips' },
                [5,10,25,50].map(v => React.createElement('button', { key:v, className:`tchip ${stakeOf(c.key)===v?'tchip--on':''}`, onClick:()=>setStake(c.key, v) }, '$'+v)))));
        }))
    );
  }

  // ---------- stake rail ----------
  function StakeRail({ openParlay, openSingles, parlayStake, singlesStake, totalStake, parlayAdd, singlesPayout, walletConnected, goParlay, onPlace, onShare }) {
    const n = openParlay.length, ns = openSingles.length, bets = n + ns;
    const basketMax = parlayAdd + singlesPayout;
    const [edge, setEdge] = useState(false);
    return React.createElement('div', { className:'stake' },
      React.createElement('div', { className:'stake__row' },
        React.createElement('span', { className:'stake__label' }, 'Your basket'),
        React.createElement('span', { className:'stake__label tabular' }, `${bets} bet${bets===1?'':'s'}`)),
      React.createElement('div', { className:'basket-headline' },
        React.createElement('div', { className:'basket-headline__v tabular' }, money(basketMax)),
        React.createElement('div', { className:'basket-headline__l' }, 'Max payout if every bet wins')),
      React.createElement('div', { className:'payout' },
        n > 0 && React.createElement('div', { className:'payout__row' },
          React.createElement('span', { className:'payout__l' }, `Road map · ${n} futures`),
          React.createElement('span', { className:'payout__v tabular' }, money(parlayAdd))),
        ns > 0 && React.createElement('div', { className:'payout__row' },
          React.createElement('span', { className:'payout__l' }, `Single bets · ${ns}`),
          React.createElement('span', { className:'payout__v tabular' }, money(singlesPayout))),
        React.createElement('div', { className:'payout__row' },
          React.createElement('span', { className:'payout__l' }, 'Total staked'),
          React.createElement('span', { className:'payout__v tabular' }, money(totalStake))),
        React.createElement('div', { className:'payout__row payout__big' },
          React.createElement('span', { className:'payout__l' }, 'Max payout (adds)'),
          React.createElement('span', { className:'payout__v tabular' }, money(basketMax)))),

      React.createElement('button', { className:'edge-toggle', onClick:()=>setEdge(e=>!e) },
        window.Ico('info',{size:14}), 'How this pays',
        React.createElement('span', { className:`tcontract__chev ${edge?'tcontract__chev--up':''}`, style:{ marginLeft:'auto' } }, window.Ico('chevronR',{size:14}))),
      edge && React.createElement('div', { className:'edge-drawer' },
        React.createElement('p', null, 'This is a basket: every bet settles on its own and ', React.createElement('b', null, 'payouts add'), '. Each one can win even if the others lose — no single miss wipes the rest.'),
        React.createElement('p', null, 'Want them to ', React.createElement('b', null, 'multiply'), ' into one big number instead? Build a combo, where all legs must hit — that lives in the combo builder.'),
        React.createElement('p', { className:'edge-drawer__note' }, 'Prices are indicative, from current Polymarket order books. The executable price returns at placement; taker fee applies.')),

      React.createElement('div', { style:{ display:'flex', flexDirection:'column', gap:9, marginTop:14 } },
        React.createElement(Btn, { variant:'solid', size:'lg', full:true, onClick:onPlace, iconLeft:window.Ico('zap',{size:18}) },
          walletConnected ? `Place ${bets} bet${bets===1?'':'s'} · ${money(totalStake)}` : 'Connect wallet to place'),
        React.createElement(Btn, { variant:'ghost', size:'md', full:true, onClick:onShare, iconLeft:window.Ico('share',{size:16}) }, 'Share this ticket')),
      React.createElement('div', { style:{ textAlign:'center', fontSize:11, color:'var(--muted)', marginTop:11, display:'flex', alignItems:'center', gap:6, justifyContent:'center' } },
        window.Ico('info',{size:12}), 'Sell any position while its market’s order book is open.'),
      n > 0 && React.createElement('button', { className:'pl-xpointer', onClick:goParlay },
        React.createElement('span', { className:'pl-xpointer__i' }, window.Ico('zap',{size:15})),
        React.createElement('span', { className:'pl-xpointer__txt' },
          React.createElement('b', null, 'Refine in the combo builder'),
          React.createElement('small', null, 'This basket adds up. A combo multiplies — all legs must hit.')),
        React.createElement('span', { className:'pl-xpointer__arrow' }, window.Ico('arrowR',{size:15})))
    );
  }

  // ---------- open positions (cash out) ----------
  function Positions({ positions, onCashOut }) {
    const totalStake = positions.reduce((s,p)=>s+p.stake,0);
    const totalValue = positions.reduce((s,p)=>s + p.stake*(p.now/p.entry), 0);
    const pl = totalValue - totalStake;
    if (!positions.length) return React.createElement('div', { className:'panel', style:{ padding:'48px 24px', textAlign:'center' } },
      React.createElement(Empty, { title:'No open positions', sub:'Place picks from your bet slip to start trading them live.' }));
    return React.createElement('div', null,
      React.createElement('div', { className:'portfolio' },
        React.createElement('div', { className:'pstat' }, React.createElement('div',{className:'pstat__l'},'Open positions'), React.createElement('div',{className:'pstat__v tabular'}, positions.length)),
        React.createElement('div', { className:'pstat' }, React.createElement('div',{className:'pstat__l'},'Invested'), React.createElement('div',{className:'pstat__v tabular'}, money(totalStake))),
        React.createElement('div', { className:'pstat' }, React.createElement('div',{className:'pstat__l'},'Cash-out value'), React.createElement('div',{className:'pstat__v tabular'}, money(totalValue))),
        React.createElement('div', { className:'pstat' }, React.createElement('div',{className:'pstat__l'},'Open P/L'),
          React.createElement('div',{className:`pstat__v tabular ${pl>=0?'pstat__v--green':''}`, style: pl<0?{color:'var(--red)'}:{}}, (pl>=0?'+':'−')+money(Math.abs(pl))))),
      React.createElement('div', { className:'pos' },
        positions.map(p => {
          const value = p.stake * (p.now / p.entry);
          const plLeg = value - p.stake;
          const up = plLeg >= 0;
          return React.createElement('div', { key:p.key, className:'poscard' },
            React.createElement('div', { style:{ display:'flex', alignItems:'center', gap:12 } },
              React.createElement('div', { className:'tstage', style:{ background: STAGE_COLOR[p.stage]||'var(--ink)' } }, STAGE_SHORT[p.stage]||'·'),
              React.createElement(Crest, { code:p.team, size:'md' })),
            React.createElement('div', { className:'poscard__txt' },
              React.createElement('div', { className:'poscard__label' }, p.label),
              React.createElement('div', { className:'poscard__meta tabular' }, `${money(p.stake)} staked · ${(p.stake/(p.entry/100)).toFixed(0)} shares`)),
            React.createElement('div', { className:'poscard__prices' },
              React.createElement('div', { className:'poscard__now tabular' }, `${p.now.toFixed(1)}%`),
              React.createElement('div', { className:'poscard__entry tabular' }, `entry ${p.entry.toFixed(1)}%`)),
            React.createElement('div', { className:'poscard__cash' },
              React.createElement('div', { className:`poscard__pl ${up?'poscard__pl--up':'poscard__pl--down'} tabular` }, `${up?'▲':'▼'} ${(up?'+':'−')+money(Math.abs(plLeg))}`),
              React.createElement(Btn, { variant: up?'lime':'ghost', size:'sm', onClick:()=>onCashOut(p.key, value) }, `Cash out ${money(value)}`)));
        }))
    );
  }

  return TicketScreen;
})();
window.TicketScreen = TicketScreen;
