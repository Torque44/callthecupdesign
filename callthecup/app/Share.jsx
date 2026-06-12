/* ============================================================
   MUNDIAL · CALL THE CUP — share surfaces
   In-app stand-in for the /s/[code] landing + OG card + inbound banner.
   Two variants: parlay ("indicative joint price") and basket ("payouts add").
   ============================================================ */
(function () {
  const { useState } = React;
  const money = (n) => '$' + Math.round(n).toLocaleString('en-US');

  // ---------- share sheet (what your friends receive) ----------
  function ShareSheet({ payload, onClose, onInbound }) {
    const [copied, setCopied] = useState(false);
    if (!payload) return null;
    const isParlay = payload.kind === 'parlay';
    const link = payload.link || 'callthecup.app/s/' + (payload.code || 'a1b2c3');
    const headlineMult = isParlay ? window.fmtMult(payload.multiple) : null;

    return React.createElement('div', { className:'wsheet', onClick:(e)=>{ if(e.target.classList.contains('wsheet')) onClose(); } },
      React.createElement('div', { className:'wsheet-card wsheet-card--wide', style:{ padding:0, overflow:'hidden' } },
        React.createElement('button', { className:'wsheet-x', onClick:onClose, 'aria-label':'Close', style:{ background:'rgba(255,255,255,.16)', color:'#fff' } }, window.Ico('x',{size:18})),

        // the card preview (mirrors the /s landing hero)
        React.createElement('div', { className:'share-hero' },
          React.createElement('div', { className:'share-hero__k' }, isParlay ? 'CALL THE CUP · PARLAY' : 'CALL THE CUP · BRACKET'),
          isParlay
            ? React.createElement('div', { className:'share-hero__mult tabular' }, headlineMult)
            : React.createElement('div', { className:'share-hero__champ' },
                React.createElement(Crest, { code:payload.champion, size:'lg' }),
                React.createElement('div', { className:'share-hero__champname' }, payload.title)),
          React.createElement('div', { className:'share-hero__money tabular' },
            money(payload.stake), React.createElement('span', { className:'share-hero__arrow' }, window.Ico('arrowR',{size:18})), money(payload.payout)),
          React.createElement('div', { className:'share-hero__legsline' }, `${payload.legs.length} ${payload.legs.length===1 ? (isParlay?'leg':'pick') : (isParlay?'legs':'picks')} · re-pricing live`)),

        React.createElement('div', { className:'share-body' },
          React.createElement('div', { className:'share-legs' },
            payload.legs.slice(0,6).map((l,i) => React.createElement('div', { key:i, className:'share-leg' },
              l.team && React.createElement(Crest, { code:l.team, size:'xs', ring:false }),
              React.createElement('span', { className:'share-leg__lbl' }, l.label),
              React.createElement('span', { className:'share-leg__pct tabular' }, l.pct!=null?`${l.pct}%`:'—'))),
            payload.legs.length > 6 && React.createElement('div', { className:'share-leg share-leg--more' }, `+ ${payload.legs.length-6} more`)),

          React.createElement('div', { className:'share-disc' }, window.Ico('info',{size:13}),
            isParlay
              ? React.createElement('span', null, React.createElement('b', null, 'Indicative joint price'), ' — the product of live sides. Every leg must hit. Re-prices for each viewer.')
              : React.createElement('span', null, React.createElement('b', null, 'Futures basket'), ' — each pick settles on its own; payouts add. Prices move with the matches.')),

          React.createElement('div', { className:'share-linkrow' },
            React.createElement('code', null, link),
            React.createElement('button', { className:'share-copy', onClick:()=>{ try{navigator.clipboard.writeText(link);}catch(e){} setCopied(true); setTimeout(()=>setCopied(false),1600); } },
              copied ? window.Ico('check',{size:15}) : window.Ico('copy',{size:15}), copied?'Copied':'Copy link')),

          React.createElement('button', { className:'share-preview', onClick:()=>{ onInbound(payload); onClose(); } },
            window.Ico('arrowR',{size:14}), 'Preview how it opens for them')),
      )
    );
  }

  // ---------- inbound share banner (you received a link) ----------
  function InboundBanner({ inbound, onOpen, onDismiss }) {
    if (!inbound) return null;
    const isParlay = inbound.kind === 'parlay';
    return React.createElement('div', { className:'sharein' },
      React.createElement('span', { className:'sharein__av' }),
      React.createElement('div', { className:'sharein__txt' },
        React.createElement('b', null, inbound.owner || '@a_friend'),
        ` shared ${isParlay ? `a ${window.fmtMult(inbound.multiple)} parlay` : `a bracket — ${inbound.title}`} with you.`),
      React.createElement(Btn, { variant:'lime', size:'sm', onClick:()=>onOpen(inbound) }, isParlay ? 'Open parlay' : 'Load bracket'),
      React.createElement('button', { className:'sharein__x', onClick:onDismiss, 'aria-label':'Dismiss' }, window.Ico('x',{size:16}))
    );
  }

  window.ShareSheet = ShareSheet;
  window.InboundBanner = InboundBanner;
})();
