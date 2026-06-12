/* ============================================================
   MUNDIAL · CALL THE CUP — first-run "How it works"
   Shown once (localStorage-gated). 4 steps → start building.
   ============================================================ */
const HowItWorks = (function () {
  const { useState } = React;
  const STEPS = [
    { ico:'bracket', k:'Step 1', t:'Call the whole tournament', s:'Start with who lifts the trophy, then pick who they beat at every round. Your road fills in from the centre out — go as deep as you dare.' },
    { ico:'zap', k:'Step 2', t:'Stack it into a parlay', s:'Turn your picks into one bet across real Polymarket combos. Every leg must hit — the more you add, the bigger the multiple climbs.' },
    { ico:'clock', k:'Step 3', t:'Reserve now, lock in live', s:'Reserve before kickoff to hold your place. When markets open you get a live quote with a 5-second window to lock it. Non-custodial — you sign every order.' },
    { ico:'activity', k:'Step 4', t:'Watch the world play out', s:'Every goal, card and upset feeds straight back into your map and your positions. Come back each match to see where you stand.' },
  ];

  function HowItWorks({ onStart, onClose }) {
    const [i, setI] = useState(0);
    const step = STEPS[i];
    const last = i === STEPS.length - 1;
    return React.createElement('div', { className:'hiw', onClick:(e)=>{ if(e.target.classList.contains('hiw')) onClose(); } },
      React.createElement('div', { className:'hiw-card' },
        React.createElement('button', { className:'hiw-skip', onClick:onClose }, 'Skip'),
        React.createElement('div', { className:'hiw-art' },
          React.createElement('div', { className:'hiw-art__glow' }),
          React.createElement('div', { className:'hiw-art__ico' }, window.Ico(step.ico, { size:40 }))),
        React.createElement('div', { className:'hiw-body' },
          React.createElement('div', { className:'hiw-k' }, step.k, ' of ', String(STEPS.length)),
          React.createElement('div', { className:'hiw-t' }, step.t),
          React.createElement('div', { className:'hiw-s' }, step.s),
          React.createElement('div', { className:'hiw-dots' },
            STEPS.map((_, j) => React.createElement('button', { key:j, 'aria-label':`Step ${j+1}`, className:`hiw-dot ${j===i?'hiw-dot--on':''}`, onClick:()=>setI(j) }))),
          React.createElement('div', { className:'hiw-btns' },
            i > 0 && React.createElement(Btn, { variant:'ghost', size:'md', onClick:()=>setI(i-1) }, 'Back'),
            last
              ? React.createElement(Btn, { variant:'lime', size:'md', full:true, onClick:onStart, iconLeft:window.Ico('trophy',{size:16}) }, 'Build my map')
              : React.createElement(Btn, { variant:'solid', size:'md', full:true, onClick:()=>setI(i+1), iconRight:window.Ico('arrowR',{size:16}) }, 'Next')))
      )
    );
  }
  return HowItWorks;
})();
window.HowItWorks = HowItWorks;
