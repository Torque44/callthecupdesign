/* ============================================================
   CALL THE CUP — Copy a map (social)
   ============================================================ */
const CopyScreen = (function () {
  const CTC = window.CTC, CTCB = window.CTCB;
  const { useState, useMemo } = React;

  const FRIENDS = [
    { handle:'@laila.kits', mode:'favorites', note:'Pure chalk. The big nations march. No upsets, max safety.' },
    { handle:'@deepxg', mode:'darkhorse', note:'The chaos bracket. Underdogs run riot from the quarters on.' },
  ];
  function money(n){ return '$'+n.toLocaleString('en-US'); }

  function PrevStage({ title, codes, champ }) {
    return React.createElement('div', { className:'prevstage' },
      React.createElement('div', { className:'prevstage__h' }, title),
      React.createElement('div', { className:'prevstage__row' },
        codes.map((c,i) => React.createElement('div', { key:c+i, className:`prevpill ${champ===c?'prevpill--champ':''}` },
          React.createElement(Crest, { code:c, size:'xs', ring:false }), c)))
    );
  }

  function CopyScreen({ onCopy, goMap }) {
    const [loaded, setLoaded] = useState(null); // friend index
    const [url, setUrl] = useState('');
    const stake = 5;

    const data = useMemo(() => {
      if (loaded == null) return null;
      const f = FRIENDS[loaded];
      const state = CTCB.buildFunnel(f.mode);
      const sum = CTCB.summarise(state, stake);
      return { f, state, sum };
    }, [loaded]);

    function load(idx) { setLoaded(idx); setUrl(`callthecup.app/m/${FRIENDS[idx].handle.slice(1)}`); }

    return React.createElement('div', { className:'scroller' },
      React.createElement('div', { className:'screen-pad' },
        React.createElement('div', { className:'screen-head' },
          React.createElement('div', null,
            React.createElement('div', { className:'eyebrow' }, 'Social' ),
            React.createElement('h1', { className:'screen-title' }, 'Copy a map'),
            React.createElement('div', { className:'screen-sub' }, 'Paste a friend\u2019s link to load their full bracket. See their picks, combined odds and payout, then copy it straight into your own ticket.'))),

        React.createElement('div', { className:'loadbar' },
          React.createElement('input', { value:url, onChange:e=>setUrl(e.target.value), placeholder:'Paste a Call The Cup map link\u2026' }),
          React.createElement(Btn, { variant:'lime', onClick:()=>load(0), iconLeft:window.Ico('link',{size:16}) }, 'Open')
        ),

        !data && React.createElement('div', null,
          React.createElement('div', { style:{ fontSize:12, fontWeight:700, letterSpacing:'.12em', textTransform:'uppercase', color:'var(--muted)', marginBottom:12 } }, 'Trending maps'),
          React.createElement('div', { style:{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(300px,1fr))', gap:14 } },
            FRIENDS.map((f,i) => {
              const s = CTCB.summarise(CTCB.buildFunnel(f.mode), stake);
              return React.createElement('div', { key:i, className:'panel', style:{ padding:18, cursor:'pointer' }, onClick:()=>load(i) },
                React.createElement('div', { className:'mapprev__owner', style:{ marginBottom:12 } },
                  React.createElement('div', { className:'mapprev__av' }),
                  React.createElement('div', null,
                    React.createElement('div', { className:'mapprev__name' }, f.handle),
                    React.createElement('div', { className:'mapprev__sub' }, `Champion: ${s.champion}`))),
                React.createElement('div', { style:{ fontSize:13, color:'var(--ink-soft)', marginBottom:14 } }, f.note),
                React.createElement('div', { style:{ display:'flex', justifyContent:'space-between', alignItems:'center' } },
                  React.createElement('span', { className:'odds tabular' }, `${window.fmtMult(s.combined.decimal)} all-hit`),
                  React.createElement(Btn, { variant:'ghost', size:'sm' }, 'View map')));
            })
          )
        ),

        data && React.createElement('div', { className:'copy-grid' },
          React.createElement('div', { className:'mapprev' },
            React.createElement('div', { className:'mapprev__owner' },
              React.createElement('div', { className:'mapprev__av' }),
              React.createElement('div', null,
                React.createElement('div', { className:'mapprev__name' }, data.f.handle, '\u2019s map'),
                React.createElement('div', { className:'mapprev__sub' }, data.f.note))),
            React.createElement(PrevStage, { title:'Champion', codes:[data.sum.champion], champ:data.sum.champion }),
            React.createElement(PrevStage, { title:'Finalists', codes:data.sum.finalists, champ:data.sum.champion }),
            React.createElement(PrevStage, { title:'Semi-finalists', codes:data.sum.semis, champ:data.sum.champion }),
          ),
          React.createElement('div', { className:'stake' },
            React.createElement('div', { className:'payout', style:{ marginBottom:16 } },
              React.createElement('div', { className:'payout__row' },
                React.createElement('span', { className:'payout__l' }, 'Contracts'),
                React.createElement('span', { className:'payout__v tabular' }, data.sum.contracts.length)),
              React.createElement('div', { className:'payout__row' },
                React.createElement('span', { className:'payout__l' }, 'Combined all-hit odds'),
                React.createElement('span', { className:'payout__v tabular' }, window.fmtMult(data.sum.combined.decimal))),
              React.createElement('div', { className:'payout__row payout__big' },
                React.createElement('span', { className:'payout__l' }, `Payout on ${money(data.sum.totalStake)}`),
                React.createElement('span', { className:'payout__v tabular' }, window.fmtMoney(data.sum.payout)))),
            React.createElement(Btn, { variant:'solid', size:'lg', full:true, iconLeft:window.Ico('copy',{size:18}),
              onClick:()=>onCopy(data.state) }, 'Copy this map'),
            React.createElement(Btn, { variant:'ghost', size:'md', full:true, onClick:()=>setLoaded(null), className:'', }, 'Back to trending')
          )
        )
      )
    );
  }
  return CopyScreen;
})();
window.CopyScreen = CopyScreen;
