/* ============================================================
   MUNDIAL · CALL THE CUP — Portfolio (Positions tab)
   The screen a funded bettor lives in. Open positions w/ live PnL,
   the "you called it" redeem moment, settled ledger, combo positions,
   and the Sell sheet (partial exit). Sell/redeem are wire-ready specs.
   ============================================================ */
const Portfolio = (function () {
  const CTC = window.CTC;
  const { useState, useMemo } = React;
  const money = (n) => (n<0?'-':'') + '$' + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits:2, maximumFractionDigits:2 });
  const money0 = (n) => '$' + Math.round(n).toLocaleString('en-US');
  const STAGE_COLOR = { W:'var(--red)', F:'var(--c-purple)', SF:'var(--c-teal)', QF:'var(--c-blue)', R16:'var(--c-indigo)', R32:'var(--muted)', G:'var(--c-gold)' };

  const cost = (p) => p.shares * p.avg / 100;
  const value = (p) => p.shares * p.now / 100;
  const pnl = (p) => value(p) - cost(p);

  function Pnl({ v, pct, big }) {
    const up = v >= 0;
    return React.createElement('span', { className:`pf-pnl ${up?'pf-pnl--up':'pf-pnl--down'} ${big?'pf-pnl--big':''} tabular` },
      (up?'+':'\u2212') + money(Math.abs(v)).replace('-',''), pct!=null ? React.createElement('span',{className:'pf-pnl__pct'}, ` ${up?'+':'\u2212'}${Math.abs(pct).toFixed(1)}%`) : null);
  }

  // ---------- roll-up header ----------
  function Rollup({ cash, open, redeemable, settled, stale }) {
    const openVal = open.reduce((s,p)=>s+value(p),0);
    const redVal = redeemable.reduce((s,p)=>s+p.shares,0); // $1/share
    const acct = cash + openVal + redVal;
    const unreal = open.reduce((s,p)=>s+pnl(p),0);
    const unrealCost = open.reduce((s,p)=>s+cost(p),0) || 1;
    const realized = settled.reduce((s,r)=> s + (r.proceeds - r.shares*r.avg/100), 0);
    return React.createElement('div', { className:'pf-rollup' },
      React.createElement('div', { className:'pf-rollup__main' },
        React.createElement('div', { className:'pf-rollup__l' }, 'Account value',
          React.createElement('span', { className:`pf-live ${stale?'pf-live--stale':''}` },
            React.createElement('span', { className:'live-dot' }), stale?'Stale · retrying':'Live · 20s')),
        React.createElement('div', { className:'pf-rollup__v tabular' }, money(acct)),
        React.createElement('div', { className:'pf-rollup__sub' },
          React.createElement('span', null, 'Cash ', React.createElement('b',{className:'tabular'}, money(cash))),
          React.createElement('span', null, 'Positions ', React.createElement('b',{className:'tabular'}, money(openVal+redVal))))),
      React.createElement('div', { className:'pf-rollup__grid' },
        React.createElement('div', { className:'pf-stat' },
          React.createElement('div', { className:'pf-stat__l' }, 'Unrealized'),
          React.createElement('div', { className:'pf-stat__v' }, React.createElement(Pnl, { v:unreal, pct: unreal/unrealCost*100 }))),
        React.createElement('div', { className:'pf-stat' },
          React.createElement('div', { className:'pf-stat__l' }, 'Realized'),
          React.createElement('div', { className:'pf-stat__v' }, React.createElement(Pnl, { v:realized }))),
        React.createElement('div', { className:'pf-stat' },
          React.createElement('div', { className:'pf-stat__l' }, 'Open / Redeemable / Settled'),
          React.createElement('div', { className:'pf-stat__v tabular', style:{ color:'var(--ink)' } }, `${open.length} · ${redeemable.length} · ${settled.length}`))));
  }

  // ---------- won / redeemable ----------
  function WonSection({ redeemable, onRedeem, onRedeemAll }) {
    const [busy, setBusy] = useState({});
    if (!redeemable.length) return null;
    const total = redeemable.reduce((s,p)=>s+p.shares,0);
    const doRedeem = (p) => { setBusy(b=>({...b,[p.key]:true})); setTimeout(()=>onRedeem(p.key), 750); };
    return React.createElement('div', { className:'pf-won' },
      React.createElement('div', { className:'pf-won__head' },
        React.createElement('div', null,
          React.createElement('div', { className:'pf-won__t' }, window.Ico('trophy',{size:18}), 'You called it'),
          React.createElement('div', { className:'pf-won__s' }, `${redeemable.length} winning position${redeemable.length>1?'s':''} ready to redeem at $1.00 / share`)),
        React.createElement(Btn, { variant:'lime', size:'sm', onClick:onRedeemAll, iconLeft:window.Ico('zap',{size:15}) }, `Redeem all · ${money0(total)}`)),
      redeemable.map(p => React.createElement('div', { key:p.key, className:`pf-wonrow ${busy[p.key]?'pf-wonrow--busy':''}` },
        React.createElement(Crest, { code:p.team, size:'md' }),
        React.createElement('div', { className:'pf-wonrow__txt' },
          React.createElement('div', { className:'pf-wonrow__title' }, p.title),
          React.createElement('div', { className:'pf-wonrow__meta tabular' }, `Called at ${p.avg}\u00a2 \u00b7 ${p.shares} shares \u2192 pays ${money(p.shares)}`)),
        busy[p.key]
          ? React.createElement('span', { className:'pf-redeeming' }, React.createElement('span',{className:'pf-spin'}), 'Redeeming\u2026')
          : React.createElement(Btn, { variant:'lime', size:'sm', onClick:()=>doRedeem(p) }, `Redeem ${money0(p.shares)}`)))
    );
  }

  // ---------- open positions ----------
  function OpenRow({ p, onOpen }) {
    const v = pnl(p), c = cost(p), up = v >= 0, moved = p.now - p.avg;
    return React.createElement('button', { className:'pf-row', onClick:()=>onOpen(p) },
      React.createElement('span', { className:`pf-out ${p.outcome==='No'?'pf-out--no':''}` }, p.outcome),
      React.createElement(Crest, { code:p.team, size:'sm' }),
      React.createElement('div', { className:'pf-row__txt' },
        React.createElement('div', { className:'pf-row__title' }, p.title, p.partiallyClosed ? React.createElement('span',{className:'pf-partial'},'partially closed') : null),
        React.createElement('div', { className:'pf-row__meta tabular' }, `${p.shares} sh \u00b7 ${p.avg}\u00a2 `,
          React.createElement('span', { className:`pf-arrow ${moved>=0?'pf-arrow--up':'pf-arrow--down'}` }, `${moved>=0?'\u25b2':'\u25bc'} ${p.now}\u00a2`))),
      React.createElement('div', { className:'pf-row__right' },
        React.createElement('div', { className:'pf-row__val tabular' }, money(value(p))),
        React.createElement(Pnl, { v, pct: v/c*100 })),
      React.createElement('span', { className:'pf-row__chev' }, window.Ico('chevronR',{size:16})));
  }

  // ---------- settled ledger ----------
  function Settled({ settled }) {
    if (!settled.length) return null;
    const season = settled.reduce((s,r)=> s + (r.proceeds - r.shares*r.avg/100), 0);
    return React.createElement('div', { className:'pf-card' },
      React.createElement('div', { className:'pf-card__head' },
        React.createElement('span', null, 'Settled'),
        React.createElement('span', { className:'pf-season tabular' }, 'Season ', React.createElement(Pnl,{ v:season }))),
      settled.map(r => {
        const c = r.shares*r.avg/100, real = r.proceeds - c;
        const tag = r.result==='won'?'WON':r.result==='lost'?'LOST':'SOLD';
        const iq = r.result==='won' ? Math.round(r.shares*(100-r.avg)/100*12) : 0;
        return React.createElement('div', { key:r.key, className:'pf-srow' },
          React.createElement('span', { className:`pf-result pf-result--${r.result}` }, tag),
          React.createElement(Crest, { code:r.team, size:'xs', ring:false }),
          React.createElement('div', { className:'pf-srow__txt' },
            React.createElement('div', { className:'pf-srow__title' }, r.title, iq>0 ? React.createElement('span',{className:'pf-iq'}, `+${iq} Cup IQ`) : null),
            React.createElement('div', { className:'pf-srow__meta tabular' }, `${r.date} \u00b7 in ${money(c)} \u00b7 out ${money(r.proceeds)}`)),
          React.createElement('div', { className:'pf-srow__pnl' }, React.createElement(Pnl, { v:real })));
      }));
  }

  // ---------- combo positions (reserved / placed) ----------
  function ComboSection({ reserved }) {
    const [open, setOpen] = useState(null);
    if (!reserved || !reserved.length) return null;
    return React.createElement('div', { className:'pf-card' },
      React.createElement('div', { className:'pf-card__head' }, React.createElement('span', null, 'Combos'),
        React.createElement('span', { className:'pf-combo-soon' }, 'Exit available when combos go live')),
      reserved.map(p => {
        const isOpen = open === p.id;
        return React.createElement('div', { key:p.id, className:'pf-combo' },
          React.createElement('button', { className:'pf-combo__head', onClick:()=>setOpen(isOpen?null:p.id) },
            React.createElement('span', { className:'pf-combo__mult tabular' }, window.fmtMult(p.multiple)),
            React.createElement('div', { className:'pf-combo__txt' },
              React.createElement('div', { className:'pf-combo__t' }, `${p.legs.length}-leg combo`),
              React.createElement('div', { className:'pf-combo__m tabular' }, `${money0(p.stake)} reserved \u00b7 indicative ${money0(p.stake*p.multiple)}`)),
            React.createElement('span', { className:`tcontract__chev ${isOpen?'tcontract__chev--up':''}` }, window.Ico('chevronR',{size:15}))),
          isOpen && React.createElement('div', { className:'pf-combo__legs' },
            p.legs.map((l,i) => React.createElement('div', { key:i, className:'pf-combo__leg' },
              React.createElement('span', { className:`pf-legdot pf-legdot--${i===0?'pending':'pending'}` }),
              React.createElement('span', { className:'pf-combo__leglbl' }, l.label),
              React.createElement('span', { className:'pf-combo__legst' }, 'pending'))),
            React.createElement(Btn, { variant:'ghost', size:'sm', full:true, disabled:true }, 'Sell combo \u2014 available when combos go live')));
      }));
  }

  function Portfolio({ positions, settled, orders, cash, reserved, onSell, onRedeem, onRedeemAll, onLimit, onCancelOrder, walletReady, onSetup, onDeposit, goMap }) {
    const [sheet, setSheet] = useState(null);  // position being sold
    const open = positions.filter(p => !(p.won || p.now >= 100));
    const redeemable = positions.filter(p => p.won || p.now >= 100);

    if (!walletReady) return React.createElement('div', { className:'pf' },
      React.createElement('div', { className:'pf-empty' },
        React.createElement('div', { className:'pf-empty__i' }, window.Ico('wallet',{size:26})),
        React.createElement('div', { className:'pf-empty__t' }, 'No trading account yet'),
        React.createElement('div', { className:'pf-empty__s' }, 'Set up your non-custodial account to hold positions and trade. Takes a few seconds, no seed phrase.'),
        React.createElement(Btn, { variant:'lime', onClick:onSetup, iconLeft:window.Ico('wallet',{size:16}) }, 'Start trading')));

    const nothing = !positions.length && !settled.length && (!reserved || !reserved.length);
    if (nothing) return React.createElement('div', { className:'pf' },
      React.createElement(Rollup, { cash, open:[], redeemable:[], settled:[] }),
      React.createElement('div', { className:'pf-empty' },
        React.createElement('div', { className:'pf-empty__i' }, window.Ico('ticket',{size:26})),
        React.createElement('div', { className:'pf-empty__t' }, cash>0?'No open positions':'Account is empty'),
        React.createElement('div', { className:'pf-empty__s' }, cash>0?'Place a bet from your slip and it lands here as a live position.':'Deposit pUSD to start trading.'),
        cash>0 ? React.createElement(Btn, { variant:'lime', onClick:goMap }, 'Build your map')
               : React.createElement(Btn, { variant:'lime', onClick:onDeposit, iconLeft:window.Ico('plus',{size:16}) }, 'Deposit funds')));

    return React.createElement('div', { className:'pf' },
      React.createElement(Rollup, { cash, open, redeemable, settled }),
      React.createElement(WonSection, { redeemable, onRedeem, onRedeemAll }),
      open.length > 0 && React.createElement('div', { className:'pf-card' },
        React.createElement('div', { className:'pf-card__head' }, React.createElement('span', null, 'Open positions'),
          React.createElement('span', { className:'pf-card__hint' }, 'Tap a row to sell')),
        open.map(p => React.createElement(OpenRow, { key:p.key, p, onOpen:setSheet }))),
      orders && orders.length > 0 && React.createElement('div', { className:'pf-card' },
        React.createElement('div', { className:'pf-card__head' }, React.createElement('span', null, 'Open orders'),
          React.createElement('span', { className:'pf-card__hint' }, 'Resting limits · cancel anytime')),
        orders.map(o => React.createElement('div', { key:o.id, className:'pf-order' },
          React.createElement('span', { className:'pf-order__kind' }, 'LIMIT SELL'),
          React.createElement(Crest, { code:o.team, size:'xs', ring:false }),
          React.createElement('div', { className:'pf-order__txt' },
            React.createElement('div', { className:'pf-order__title' }, o.title),
            React.createElement('div', { className:'pf-order__meta tabular' }, `${o.shares} sh @ ${o.price}¢ · expires at match close`)),
          React.createElement('button', { className:'pf-order__x', onClick:()=>onCancelOrder(o.id), 'aria-label':'Cancel order' }, window.Ico('x',{size:14}), 'Cancel')))),
      React.createElement(ComboSection, { reserved }),
      React.createElement(Settled, { settled }),
      sheet && React.createElement(SellSheet, { p:sheet, onClose:()=>setSheet(null), onRedeem, onLimit,
        onConfirm:(args)=>{ onSell(args); setSheet(null); } })
    );
  }

  // ---------- the Sell sheet (crown jewel) ----------
  function SellSheet({ p, onClose, onConfirm, onRedeem, onLimit }) {
    const [pct, setPct] = useState(50);
    const [custom, setCustom] = useState('');
    const [type, setType] = useState('market');
    const [limit, setLimit] = useState(Math.max(1, p.now));
    const [phase, setPhase] = useState('idle');
    const bid = Math.max(1, Math.round((p.now - Math.max(1, p.now*0.03)) ));   // best bid < mid
    const sharesSel = custom !== '' ? Math.min(p.shares, Math.max(0, Math.round(Number(custom)||0))) : Math.round(p.shares * pct/100);
    const px = type==='market' ? bid : Math.max(1, Math.min(99, Number(limit)||bid));
    const proceeds = sharesSel * px / 100;
    const realized = proceeds - sharesSel * p.avg/100;
    const thin = sharesSel > p.shares*0.6;        // size exceeds resting bids → slippage
    const bookEmpty = p.now <= 3;                  // illustrative no-book state

    const confirm = () => { setPhase('placing'); setTimeout(()=>setPhase('sold'), 900); };

    return React.createElement('div', { className:'wsheet', onClick:(e)=>{ if(e.target.classList.contains('wsheet')) onClose(); } },
      React.createElement('div', { className:'wsheet-card', style:{ padding:0, overflow:'hidden' } },
        React.createElement('button', { className:'wsheet-x', onClick:onClose, 'aria-label':'Close' }, window.Ico('x',{size:18})),

        phase==='sold'
          ? React.createElement('div', { className:'sell-done' },
              React.createElement('div', { className:'sell-done__tick' }, window.Ico('check',{size:30})),
              React.createElement('div', { className:'wsheet-t' }, 'Sold'),
              React.createElement('div', { className:'wsheet-s' }, `${sharesSel} shares sold at ${px}\u00a2 \u00b7 proceeds ${money(proceeds)}.`),
              React.createElement('div', { className:'sell-done__pnl' }, 'Realized ', React.createElement(Pnl,{ v:realized })),
              React.createElement(Btn, { variant:'solid', size:'md', full:true, onClick:()=>onConfirm({ key:p.key, sharesSold:sharesSel, proceeds, realized, px }) }, 'Done'))
          : React.createElement(React.Fragment, null,
              React.createElement('div', { className:'sell-head' },
                React.createElement('span', { className:`pf-out ${p.outcome==='No'?'pf-out--no':''}` }, p.outcome),
                React.createElement('div', null,
                  React.createElement('div', { className:'sell-head__t' }, p.title),
                  React.createElement('div', { className:'sell-head__m tabular' }, `${p.shares} shares \u00b7 avg ${p.avg}\u00a2 \u00b7 now ${p.now}\u00a2`))),

              React.createElement('div', { className:'sell-body' },
                bookEmpty
                  ? React.createElement('div', { className:'sell-nobook' }, window.Ico('info',{size:15}),
                      React.createElement('span', null, React.createElement('b',null,'No bids right now. '), 'The order book is empty at this price — set a limit price to rest an order instead.'))
                  : null,
                React.createElement('div', { className:'sell-seg' },
                  [25,50,75,100].map(v => React.createElement('button', { key:v, className:`sell-pct ${(custom===''&&pct===v)?'sell-pct--on':''} ${v===50?'sell-pct--default':''}`, onClick:()=>{ setPct(v); setCustom(''); } }, v+'%'))),
                React.createElement('div', { className:'sell-custom' },
                  React.createElement('span', null, 'Custom'),
                  React.createElement('input', { type:'number', value:custom, placeholder:String(Math.round(p.shares*pct/100)), onChange:e=>setCustom(e.target.value), 'aria-label':'Custom shares' }),
                  React.createElement('span', { className:'sell-custom__u' }, `/ ${p.shares} sh`)),

                React.createElement('div', { className:'sell-type' },
                  React.createElement('button', { className:`sell-type__b ${type==='market'?'sell-type__b--on':''}`, onClick:()=>setType('market') }, 'Sell at market'),
                  React.createElement('button', { className:`sell-type__b ${type==='limit'?'sell-type__b--on':''}`, onClick:()=>setType('limit') }, 'Set my price')),
                type==='limit' && React.createElement('div', { className:'sell-limit' },
                  React.createElement('span', null, 'Limit'),
                  React.createElement('input', { type:'number', value:limit, onChange:e=>setLimit(e.target.value), 'aria-label':'Limit price' }),
                  React.createElement('span', { className:'sell-custom__u' }, '\u00a2 \u00b7 rests until match window closes')),

                React.createElement('div', { className:'sell-quote' },
                  React.createElement('div', { className:'sell-quote__row' },
                    React.createElement('span', null, type==='market'?'Live best bid':'Your price'),
                    React.createElement('span', { className:'tabular' }, `${px}\u00a2`)),
                  React.createElement('div', { className:'sell-quote__row' },
                    React.createElement('span', null, `Selling ${sharesSel} of ${p.shares} shares`),
                    React.createElement('span', { className:'tabular' }, `${p.shares-sharesSel} left`)),
                  React.createElement('div', { className:'sell-quote__row sell-quote__row--big' },
                    React.createElement('span', null, type==='market'?'Estimated proceeds':'If filled, proceeds'),
                    React.createElement('span', { className:'tabular' }, money(proceeds))),
                  React.createElement('div', { className:'sell-quote__row' },
                    React.createElement('span', null, 'Realized PnL on this size'),
                    React.createElement('span', null, React.createElement(Pnl,{ v:realized })))),

                thin && type==='market' && React.createElement('div', { className:'sell-warn' }, window.Ico('info',{size:14}),
                  'This size is larger than the resting bids — part may fill lower (slippage). Consider selling less or setting a price.'),

                p.won
                  ? React.createElement(Btn, { variant:'lime', size:'lg', full:true, onClick:()=>onRedeem(p.key) }, `Redeem all at $1.00 · ${money0(p.shares)}`)
                  : React.createElement(Btn, { variant: phase==='placing'?'ghost':'solid', size:'lg', full:true, disabled: sharesSel<1 || phase==='placing' || bookEmpty&&type==='market',
                      onClick: type==='limit' ? ()=>{ onLimit({ key:p.key, team:p.team, outcome:p.outcome, title:p.title, shares:sharesSel, price:px, kind:'sell' }); onClose(); } : confirm, iconLeft: phase==='placing'?null:window.Ico('zap',{size:18}) },
                      phase==='placing' ? 'Placing sale\u2026' : type==='market' ? `Sell ${sharesSel} at market` : `Place limit · ${sharesSel} @ ${px}\u00a2`),
                React.createElement('div', { className:'sell-foot' }, window.Ico('info',{size:12}),
                  'Cashing out is a real order-book sale — proceeds depend on live bids, not a fixed number.')))
      )
    );
  }

  return Portfolio;
})();
window.Portfolio = Portfolio;
