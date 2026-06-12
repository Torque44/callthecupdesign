/* ============================================================
   CALL THE CUP — Hidden opportunities (linked-market arb)
   ============================================================ */
const OppsScreen = (function () {
  const CTC = window.CTC;

  function OppCard({ o, onAdd }) {
    const t = CTC.teams[o.team];
    return React.createElement('div', { className:'opp' },
      React.createElement('div', { className:'opp__top' },
        React.createElement('div', { style:{ display:'flex', alignItems:'center', gap:11 } },
          React.createElement(Crest, { code:o.team, size:'lg' }),
          React.createElement('div', null,
            React.createElement('div', { style:{ fontFamily:'var(--display)', fontWeight:800, fontSize:18 } }, t.name),
            React.createElement('div', { style:{ fontSize:11, fontWeight:700, letterSpacing:'.1em', textTransform:'uppercase', color:'var(--muted)' } }, 'Linked-market gap'))),
        React.createElement('div', { className:'opp__edge' },
          React.createElement('div', { className:'opp__edgev tabular' }, `+${o.edge}%`),
          React.createElement('div', { className:'opp__edgel' }, 'Edge'))
      ),
      React.createElement('div', { className:'opp__reason' }, o.reason),
      React.createElement('div', { className:'opp__legs' },
        o.legs.map((l,i) => React.createElement('div', { key:i, className:'opp__leg' },
          React.createElement('span', { className:'opp__leglabel' }, l.label),
          React.createElement('span', { className:'opp__legprice tabular' }, `${l.price.toFixed(1)}%`)))
      ),
      React.createElement('div', { className:'opp__action' }, window.Ico('target',{size:16}), o.action),
      React.createElement(Btn, { variant:'lime', size:'md', full:true, onClick:()=>onAdd(o), iconLeft:window.Ico('plus',{size:16}), className:'opp__add' }, 'Add both legs to ticket')
    );
  }

  function OppsScreen({ onAddOpp, goTicket }) {
    const totalEdge = CTC.opportunities.reduce((s,o)=>s+o.edge,0).toFixed(1);
    return React.createElement('div', { className:'scroller' },
      React.createElement('div', { className:'screen-pad' },
        React.createElement('div', { className:'screen-head' },
          React.createElement('div', null,
            React.createElement('div', { className:'eyebrow' }, 'Edge finder' ),
            React.createElement('h1', { className:'screen-title' }, 'Hidden opportunities'),
            React.createElement('div', { className:'screen-sub' }, 'The same team trades across many linked markets. When reach-the-semis, reach-the-final and win-it-all stop lining up, there is an edge — add both legs as separate single bets on your ticket.')),
          React.createElement('div', { className:'hud-card', style:{ background:'var(--field)' } },
            React.createElement('div', { className:'hud-stat__l' }, 'Live edges'),
            React.createElement('div', { className:'hud-stat__v', style:{ color:'var(--green)' } }, `+${totalEdge}%`))
        ),
        React.createElement('div', { className:'opps' },
          CTC.opportunities.map(o => React.createElement(OppCard, { key:o.id, o, onAdd:onAddOpp }))
        )
      )
    );
  }
  return OppsScreen;
})();
window.OppsScreen = OppsScreen;
