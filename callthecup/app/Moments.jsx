/* ============================================================
   MUNDIAL · CALL THE CUP — hero moment: Win / Redeem / Advancing / Loss
   The dopamine peak. Three flavors, all states, reduced-motion safe.
   ============================================================ */
const WinModal = (function () {
  const CTC = window.CTC;
  const { useState } = React;
  const money = (n) => '$' + (Math.round(n)).toLocaleString('en-US');

  // payload: { kind:'terminal'|'advancing'|'loss', team, title, payout, cupIQ, streak,
  //            banked, upside, rail:[{label,done}], claimed, onRedeem, onShare, onReenter, onClose }
  function WinModal({ payload, onClose }) {
    const [phase, setPhase] = useState(payload.claimed ? 'claimed' : 'ready'); // ready|claiming|claimed
    if (!payload) return null;
    const p = payload;
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const claim = () => { setPhase('claiming'); setTimeout(() => { setPhase('claimed'); p.onRedeem && p.onRedeem(); }, 850); };

    // ---- LOSS ----
    if (p.kind === 'loss') return React.createElement('div', { className:'wm', onClick:(e)=>{ if(e.target.classList.contains('wm')) onClose(); } },
      React.createElement('div', { className:'wm-card wm-card--loss' },
        React.createElement('button', { className:'wm-x', onClick:onClose, 'aria-label':'Close' }, window.Ico('x',{size:18})),
        React.createElement('div', { className:'wm-loss-ico' }, React.createElement(Crest, { code:p.team, size:'lg' })),
        React.createElement('div', { className:'wm-k' }, 'Knocked out'),
        React.createElement('div', { className:'wm-t' }, `${CTC.teams[p.team] ? CTC.teams[p.team].name : p.team} is out`),
        React.createElement('div', { className:'wm-s' }, p.title || 'That run ended here. The bracket plays on — pick a new road from who\u2019s still alive.'),
        React.createElement(Btn, { variant:'lime', size:'lg', full:true, onClick:()=>{ onClose(); p.onReenter && p.onReenter(); }, iconLeft:window.Ico('bracket',{size:16}) }, 'Back in? Build a new road'),
        React.createElement(Btn, { variant:'ghost', size:'sm', full:true, onClick:onClose }, 'Not now')));

    // ---- ADVANCING ----
    if (p.kind === 'advancing') return React.createElement('div', { className:'wm', onClick:(e)=>{ if(e.target.classList.contains('wm')) onClose(); } },
      !reduce && React.createElement(Confetti, { fire: 1 }),
      React.createElement('div', { className:'wm-card' },
        React.createElement('button', { className:'wm-x', onClick:onClose, 'aria-label':'Close' }, window.Ico('x',{size:18})),
        React.createElement('div', { className:'wm-surge' }, React.createElement('span',{className:'wm-surge__up'}, window.Ico('trending',{size:26}))),
        React.createElement('div', { className:'wm-k' }, 'You\u2019re advancing'),
        React.createElement('div', { className:'wm-t' }, `${CTC.teams[p.team] ? CTC.teams[p.team].name : p.team} ${p.title || 'won their tie'}`),
        React.createElement('div', { className:'wm-banked' }, 'Banked so far ', React.createElement('b',{className:'tabular'}, money(p.banked||0))),
        p.rail && React.createElement('div', { className:'wm-rail' },
          p.rail.map((r,i)=> React.createElement(React.Fragment,{key:i},
            i>0 && React.createElement('span',{className:'wm-rail__arrow'}, window.Ico('chevronR',{size:13})),
            React.createElement('span',{className:`wm-rail__step ${r.done?'wm-rail__step--done':''}`}, r.done?window.Ico('check',{size:12}):null, r.label)))),
        p.upside!=null && React.createElement('div', { className:'wm-upside tabular' }, money(p.upside), ' still on the table'),
        React.createElement(Btn, { variant:'lime', size:'lg', full:true, onClick:()=>{ onClose(); p.onShare && p.onShare(); }, iconLeft:window.Ico('share',{size:16}) }, 'Share this run'),
        React.createElement(Btn, { variant:'ghost', size:'sm', full:true, onClick:onClose }, 'Keep watching')));

    // ---- TERMINAL WIN ----
    return React.createElement('div', { className:'wm', onClick:(e)=>{ if(e.target.classList.contains('wm')) onClose(); } },
      !reduce && phase!=='claiming' && React.createElement(Confetti, { fire: 1 }),
      React.createElement('div', { className:'wm-card' },
        React.createElement('button', { className:'wm-x', onClick:onClose, 'aria-label':'Close' }, window.Ico('x',{size:18})),
        React.createElement('div', { className:'wm-trophy' }, window.Ico('trophy',{size:34})),
        React.createElement('div', { className:'wm-k' }, 'You called it'),
        React.createElement('div', { className:'wm-t' }, p.title || `${CTC.teams[p.team]?CTC.teams[p.team].name:p.team} hit`),
        React.createElement('div', { className:'wm-payout tabular' }, '+', money(p.payout||0)),
        React.createElement('div', { className:'wm-meta' },
          p.cupIQ ? React.createElement('span', { className:'wm-iq' }, window.Ico('zap',{size:13}), `+${p.cupIQ} Cup IQ`) : null,
          p.streak ? React.createElement('span', { className:'wm-streak' }, window.Ico('flame',{size:13}), `${p.streak} streak`) : null),
        phase==='claimed'
          ? React.createElement(React.Fragment, null,
              React.createElement('div', { className:'wm-credited' }, window.Ico('check',{size:14}), `Credited to your balance`),
              React.createElement(Btn, { variant:'lime', size:'lg', full:true, onClick:()=>{ onClose(); p.onShare && p.onShare(); }, iconLeft:window.Ico('share',{size:16}) }, 'Share the win'),
              React.createElement(Btn, { variant:'ghost', size:'sm', full:true, onClick:onClose }, 'Done'))
          : React.createElement(React.Fragment, null,
              React.createElement(Btn, { variant:'lime', size:'lg', full:true, disabled:phase==='claiming', onClick:claim, iconLeft: phase==='claiming'?null:window.Ico('zap',{size:18}) },
                phase==='claiming' ? 'Redeeming\u2026' : `Redeem ${money(p.payout||0)}`),
              React.createElement(Btn, { variant:'ghost', size:'sm', full:true, onClick:()=>{ onClose(); p.onShare && p.onShare(); } }, 'Share instead')),
        React.createElement('div', { className:'wm-foot' }, window.Ico('info',{size:11}), 'Winners redeem at $1.00 / share \u2014 a settled fact, gas-free via the relayer.')));
  }
  return WinModal;
})();
window.WinModal = WinModal;
