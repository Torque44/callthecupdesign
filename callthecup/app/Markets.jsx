/* ============================================================
   CALL THE CUP — Markets screen
   ============================================================ */
const MarketsScreen = (function () {
  const CTC = window.CTC;
  const { useState } = React;

  function MarketRow({ m, inTicket, onAdd }) {
    const t = CTC.teams[m.team];
    return React.createElement('div', { className:'mkrow' },
      React.createElement('div', { className:'mkrow__main' },
        React.createElement(Crest, { code:m.team, size:'md' }),
        React.createElement('div', { className:'mkrow__txt' },
          React.createElement('div', { className:'mkrow__label' }, m.label),
          React.createElement('div', { className:'mkrow__type' }, m.type, ' · Vol ', m.vol),
          m.held > 0 && React.createElement('div', { className:'mkrow__held' }, `You hold ${m.held} shares`)
        )
      ),
      React.createElement('div', { className:'mkrow__spark' }, React.createElement(Sparkline, { data:m.spark, color: m.move>=0?'var(--lime)':'var(--red)' })),
      React.createElement('div', { className:'mkrow__price' },
        React.createElement('div', { className:'mkrow__pv tabular' }, `${m.price}%`),
        React.createElement('div', { className:'mkrow__pm' }, React.createElement(Move, { move:m.move }))
      ),
      React.createElement(Btn, { variant: inTicket?'ghost':'lime', size:'sm', onClick:()=>onAdd(m), disabled:inTicket },
        inTicket ? 'On ticket' : 'Add to ticket')
    );
  }

  function MarketsScreen({ ticket, onAdd }) {
    const [filter, setFilter] = useState('all');
    const types = ['all','Outright winner','Reach the final','Reach the semis','Group winner'];
    const list = CTC.markets.filter(m => filter==='all' || m.type===filter || (filter==='Reach the semis' && m.type.startsWith('Reach')));
    const onTicket = (m) => ticket.some(c => c.key === 'MK-'+m.id);
    return React.createElement('div', { className:'scroller' },
      React.createElement('div', { className:'screen-pad' },
        React.createElement('div', { className:'screen-head' },
          React.createElement('div', null,
            React.createElement('div', { className:'eyebrow' }, 'Polymarket · live prices'),
            React.createElement('h1', { className:'screen-title' }, 'Markets'),
            React.createElement('div', { className:'screen-sub' }, 'Every pick on your map is a live prediction market. Prices move with the matches. Tap a price to add it to your ticket.')),
        ),
        React.createElement('div', { className:'filterbar' },
          React.createElement(Segmented, { value:filter, onChange:setFilter, items:[
            { value:'all', label:'All' },
            { value:'Outright winner', label:'Winner' },
            { value:'Reach the final', label:'Reach final' },
            { value:'Reach the semis', label:'Reach stage' },
            { value:'Group winner', label:'Group' },
          ]})
        ),
        React.createElement('div', { className:'mklist' },
          list.length ? list.map(m => React.createElement(MarketRow, { key:m.id, m, inTicket:onTicket(m), onAdd })) :
            React.createElement(Empty, { title:'No markets here', sub:'Try another filter.' })
        )
      )
    );
  }
  return MarketsScreen;
})();
window.MarketsScreen = MarketsScreen;
