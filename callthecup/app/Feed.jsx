/* ============================================================
   CALL THE CUP — Live feed screen
   ============================================================ */
const FeedScreen = (function () {
  const CTC = window.CTC;
  const { useState, useMemo } = React;

  // history series ending at `pct` (deterministic) for the inline sparkline
  function hist(seed, pct) {
    let h = 0; for (const c of seed) h = (h*31 + c.charCodeAt(0)) % 9973;
    const a = []; let v = pct - 6 + (h % 8);
    for (let i = 0; i < 18; i++) { h = (h*7 + 13) % 9973; v += ((h % 100) / 100 - 0.46) * 4; v = Math.max(5, Math.min(95, v)); a.push(Math.round(v*10)/10); }
    a.push(pct);
    return a;
  }

  // Polymarket price chip → toggles an inline sparkline (real history points)
  function PriceChip({ team, pct, live }) {
    const [open, setOpen] = useState(false);
    const data = useMemo(() => hist(team + pct, pct), [team, pct]);
    const first = data[0], last = data[data.length-1], up = last >= first;
    const tName = CTC.teams[team] ? CTC.teams[team].name : team;
    return React.createElement('div', { className:`pmchip-wrap ${open?'pmchip-wrap--open':''}` },
      React.createElement('button', { className:'pmchip', onClick:(e)=>{ e.stopPropagation(); setOpen(o=>!o); } },
        React.createElement('span', { className:'pmchip__pm' }, 'P'),
        React.createElement('span', { className:'pmchip__txt' }, `${tName} to win`),
        React.createElement('span', { className:'pmchip__pct tabular' }, `${pct}%`),
        live && React.createElement('span', { className:'pmchip__live' }, React.createElement('span', { className:'live-dot' }), 'LIVE'),
        React.createElement('span', { className:`pmchip__chev ${open?'pmchip__chev--up':''}` }, window.Ico('chevronR',{size:13}))),
      open && React.createElement('div', { className:'pmhist' },
        React.createElement(Sparkline, { data, color: up?'var(--green)':'var(--red)', w:240, h:46 }),
        React.createElement('div', { className:'pmhist__lbl' },
          React.createElement('span', { className:'tabular' }, `${first}%`),
          React.createElement('span', { className:'pmhist__arrow tabular', style:{ color: up?'var(--green)':'var(--red)' } }, `${up?'▲':'▼'} ${last}%`)))
    );
  }

  function Ticker() {
    const items = CTC.live.concat(CTC.live); // duplicate for seamless loop
    return React.createElement('div', { className:'ticker' },
      React.createElement('div', { className:'ticker__label' }, React.createElement('span', { className:'live-dot' }), 'LIVE'),
      React.createElement('div', { className:'ticker__track' },
        items.map((m, i) => React.createElement('div', { key:i, className:'ticker__item' },
          React.createElement('span', { className:'ticker__teams' }, `${m.a} v ${m.b}`),
          React.createElement('span', { className:'ticker__score tabular' }, `${m.sa} – ${m.sb}`),
          React.createElement('span', { className:'ticker__min' }, m.min)
        ))
      )
    );
  }

  function PMOdds({ mkt }) {
    return React.createElement('div', { className:'mcard__odds' },
      React.createElement('div', { className:'mcard__oddsL' },
        React.createElement('span', { className:'pm' }, 'P'),
        mkt.label
      ),
      React.createElement('div', { className:'mcard__oddsR' },
        React.createElement(Odds, { pct: mkt.price }),
        React.createElement(Move, { move: mkt.move })
      )
    );
  }

  function LiveCard({ m, onOpen }) {
    return React.createElement('div', { className:'mcard mcard--clickable', onClick:()=>onOpen&&onOpen(m.id) },
      React.createElement('div', { className:'mcard__top' },
        React.createElement('span', { className:'mcard__meta' }, `${m.stage} · ${m.city}`),
        React.createElement(Tag, { live:true, solid:true, color:'var(--red)' }, `LIVE ${m.min}`)
      ),
      React.createElement('div', { className:'mcard__body' },
        React.createElement('div', { className:'mcard__side' },
          React.createElement('div', { className:'mteam' }, React.createElement(Crest, { code:m.a, size:'md' }), React.createElement('span', { className:'mteam__name' }, CTC.teams[m.a].name)),
          React.createElement('div', { className:'mteam' }, React.createElement(Crest, { code:m.b, size:'md' }), React.createElement('span', { className:'mteam__name' }, CTC.teams[m.b].name))
        ),
        React.createElement('div', { className:'mscore' },
          React.createElement('div', { className:'mscore__n tabular' }, `${m.sa}–${m.sb}`),
          React.createElement('div', { className:'mscore__t mscore__t--live' }, m.min)
        )
      ),
      m.affects && React.createElement('div', { style:{ padding:'0 16px 12px' } },
        React.createElement('span', { className:'affects' }, window.Ico('bracket', { size:12 }), 'This affects your map')),
      React.createElement('div', { className:'pmchip-row' }, React.createElement(PriceChip, { team:m.a, pct:m.mkt.price, live:true })),
      React.createElement(PMOdds, { mkt:m.mkt })
    );
  }

  function FixtureCard({ m, onOpen }) {
    return React.createElement('div', { className:'mcard mcard--clickable', onClick:()=>onOpen&&onOpen(m.id) },
      React.createElement('div', { className:'mcard__top' },
        React.createElement('span', { className:'mcard__meta' }, `${m.stage} · ${m.city}`),
        React.createElement(Tag, null, `${m.date} · ${m.time}`)
      ),
      React.createElement('div', { className:'mcard__body' },
        React.createElement('div', { className:'mcard__side' },
          React.createElement('div', { className:'mteam' }, React.createElement(Crest, { code:m.a, size:'md' }), React.createElement('span', { className:'mteam__name' }, CTC.teams[m.a].name)),
          React.createElement('div', { className:'mteam' }, React.createElement(Crest, { code:m.b, size:'md' }), React.createElement('span', { className:'mteam__name' }, CTC.teams[m.b].name))
        ),
        React.createElement('div', { className:'mscore' },
          React.createElement('div', { className:'mscore__vs' }, m.time),
          React.createElement('div', { className:'mscore__t' }, m.date)
        )
      ),
      React.createElement('div', { className:'pmchip-row' },
        (function(){
          var pa = 1/(1+Math.pow(10,-((CTC.teams[m.a].power-CTC.teams[m.b].power)/38)));
          var fav = pa>=0.5 ? m.a : m.b;
          var favPct = Math.round((pa>=0.5?pa:1-pa)*1000)/10;
          return React.createElement(PriceChip, { team:fav, pct:favPct, live:false });
        })())
    );
  }

  function ResultCard({ m, onOpen }) {
    const aw = m.sa > m.sb, bw = m.sb > m.sa;
    return React.createElement('div', { className:'mcard mcard--clickable', onClick:()=>onOpen&&onOpen(m.id) },
      React.createElement('div', { className:'mcard__top' },
        React.createElement('span', { className:'mcard__meta' }, `${m.stage} · ${m.city}`),
        React.createElement(Tag, { solid:true, color:'var(--ink)' }, 'FT')
      ),
      React.createElement('div', { className:'mcard__body' },
        React.createElement('div', { className:'mcard__side' },
          React.createElement('div', { className:'mteam', style:{ opacity: bw?0.5:1 } }, React.createElement(Crest, { code:m.a, size:'md' }), React.createElement('span', { className:'mteam__name' }, CTC.teams[m.a].name)),
          React.createElement('div', { className:'mteam', style:{ opacity: aw?0.5:1 } }, React.createElement(Crest, { code:m.b, size:'md' }), React.createElement('span', { className:'mteam__name' }, CTC.teams[m.b].name))
        ),
        React.createElement('div', { className:'mscore' },
          React.createElement('div', { className:'mscore__n tabular' }, `${m.sa}–${m.sb}`),
          React.createElement('div', { className:'mscore__t' }, 'Full time')
        )
      ),
      m.affects && React.createElement('div', { style:{ padding:'0 16px 14px' } },
        React.createElement('span', { className:'affects' }, window.Ico('bracket', { size:12 }), 'Updated your map'))
    );
  }

  function FeedScreen({ onOpenMatch, onAffected }) {
    const [tab, setTab] = useState('live');
    const open = onOpenMatch || (()=>{});
    return React.createElement('div', { className:'scroller' },
      React.createElement(Ticker, null),
      React.createElement('div', { className:'screen-pad' },
        React.createElement('div', { className:'matchday' },
          React.createElement('div', { className:'matchday__ico' }, window.Ico('activity', { size:24 })),
          React.createElement('div', { className:'matchday__txt' },
            React.createElement('div', { className:'matchday__t' }, 'Matchday 3 is live'),
            React.createElement('div', { className:'matchday__s' }, '4 knockout ties in play right now. Two are already moving your bracket.')),
          React.createElement(Btn, { variant:'white', size:'sm', onClick:onAffected }, 'See affected picks')
        ),
        React.createElement('div', { className:'screen-head' },
          React.createElement('div', null,
            React.createElement('div', { className:'eyebrow' }, 'ESPN live data'),
            React.createElement('h1', { className:'screen-title' }, 'Live feed')),
          React.createElement(Segmented, { value:tab, onChange:setTab, items:[
            { value:'live', label:'Live', dot:true, count:CTC.live.length },
            { value:'fixtures', label:'Fixtures', count:CTC.fixtures.length },
            { value:'results', label:'Results', count:CTC.results.length },
          ]})
        ),
        React.createElement('div', { className:'matchlist' },
          tab==='live' && CTC.live.map(m => React.createElement(LiveCard, { key:m.id, m, onOpen:open })),
          tab==='fixtures' && CTC.fixtures.map(m => React.createElement(FixtureCard, { key:m.id, m, onOpen:open })),
          tab==='results' && CTC.results.map(m => React.createElement(ResultCard, { key:m.id, m, onOpen:open }))
        )
      )
    );
  }
  return FeedScreen;
})();
window.FeedScreen = FeedScreen;
