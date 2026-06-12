/* ============================================================
   MUNDIAL · CALL THE CUP — trading account (burner key + deposit wallet)
   Non-custodial: a burner key is generated in-browser on "Start trading";
   a Polymarket deposit wallet (your account) is derived + deployed gaslessly;
   the burner signs every order. Funds live as pUSD. Backup is life-or-death.
   States: fresh → needs-backup → setup → unfunded → ready (+ failed).
   ============================================================ */
(function () {
  const { useState, useEffect, useRef } = React;
  const CHAINS = ['Base','Arbitrum','Polygon','Ethereum','Solana'];
  const hex = (n) => Array.from({length:n}, ()=> '0123456789abcdef'[Math.floor(Math.random()*16)]).join('');
  const shortAddr = (a) => a ? a.slice(0,6)+'\u2026'+a.slice(-4) : '';
  const groupKey = (k) => { const h = k.replace(/^0x/,''); return (h.match(/.{1,4}/g)||[]).join(' '); };
  const money = (n) => '$' + (n||0).toLocaleString('en-US', { minimumFractionDigits:2, maximumFractionDigits:2 });

  // state transitions (called from App so wallet state lives in one place)
  const Fns = {
    start(setWallet, setSheet) {
      setWallet({ status:'needs-backup', account:'0x'+hex(40), signer:'0x'+hex(40), key:'0x'+hex(64), balance:0, backedUp:false });
      setSheet('backup');
    },
    confirmBackup(setWallet, setSheet) { setWallet(w=>({ ...w, backedUp:true, status:'setup' })); setSheet('setup'); },
    finishSetup(setWallet, setSheet) { setWallet(w=>({ ...w, status:'unfunded' })); setSheet('bridge'); },
    credit(setWallet, amt) { setWallet(w=>({ ...w, balance:(w.balance||0)+amt, status:'ready' })); },
    importKey(setWallet, setSheet) { setWallet({ status:'unfunded', account:'0x'+hex(40), signer:'0x'+hex(40), key:'0x'+hex(64), balance:0, backedUp:true }); setSheet(null); },
  };

  // faux QR (stylised, deterministic from address) — placeholder for a real QR
  function QR({ seed }) {
    let h = 7; for (const c of (seed||'x')) h = (h*31 + c.charCodeAt(0)) % 99991;
    const N = 11, cells = [];
    for (let i=0;i<N*N;i++){ h = (h*1103515245 + 12345) & 0x7fffffff; const on = (h>>7)%100 < 48; cells.push(on); }
    return React.createElement('svg', { className:'wqr', viewBox:`0 0 ${N} ${N}`, width:120, height:120 },
      cells.map((on,i)=> on ? React.createElement('rect',{ key:i, x:i%N, y:Math.floor(i/N), width:1, height:1 }) : null),
      [[0,0],[N-3,0],[0,N-3]].map(([x,y],k)=> React.createElement('rect',{ key:'f'+k, x, y, width:3, height:3, fill:'none', stroke:'var(--ink)', strokeWidth:.5 })));
  }

  // ---------- header pill ----------
  function WalletChip({ wallet, setSheet, setWallet, onStart, goPortfolio }) {
    const [menu, setMenu] = useState(false);
    const [acctCopied, setAcctCopied] = useState(false);
    const ref = useRef(null);
    useEffect(() => { const h=(e)=>{ if(ref.current && !ref.current.contains(e.target)) setMenu(false); }; document.addEventListener('mousedown',h); return ()=>document.removeEventListener('mousedown',h); }, []);
    const st = wallet.status || 'fresh';

    if (st === 'fresh') return React.createElement(Btn, { variant:'lime', size:'md', onClick:onStart, iconLeft:window.Ico('zap',{size:18}) }, 'Start trading');
    if (st === 'needs-backup') return React.createElement('button', { className:'wallet wallet--warn', onClick:()=>setSheet('backup') },
      React.createElement('span', { className:'wallet__pulse wallet__pulse--red' }), 'Back up key');
    if (st === 'setup') return React.createElement('button', { className:'wallet wallet--prov', onClick:()=>setSheet('setup') },
      React.createElement('span', { className:'wallet__pulse wallet__pulse--lime' }), 'Setting up\u2026');

    const ready = st === 'ready';
    return React.createElement('div', { ref, style:{ position:'relative' } },
      React.createElement('button', { className:'wallet', onClick:()=>setMenu(m=>!m) },
        React.createElement('span', { className:'wallet__bal tabular' }, money(wallet.balance), React.createElement('small', null, ' pUSD')),
        React.createElement('span', { className:'wallet__addr' },
          React.createElement('span', { className:'wallet__avatar' }), shortAddr(wallet.account)),
        ready ? React.createElement('span', { className:'wallet__pulse wallet__pulse--lime', style:{ marginLeft:2 } }) : null,
        React.createElement('span', { className:'wallet__caret' }, window.Ico('chevronR',{size:14}))),
      menu && React.createElement('div', { className:'wdrop wdrop--acct' },
        React.createElement('div', { className:'wdrop__bal' },
          React.createElement('span', { className:`wdrop__balstatus ${ready?'':'wdrop__balstatus--un'}` }, React.createElement('span',{className:'live-dot'}), ready?'Ready to trade':'Unfunded'),
          React.createElement('div', { className:'wdrop__balv tabular' }, money(wallet.balance), React.createElement('small',null,' pUSD'))),
        // MONEY block
        React.createElement('div', { className:'wdrop__group' },
          React.createElement('button', { className:'wdrop__item', onClick:()=>{ setSheet('deposit'); setMenu(false); } },
            React.createElement('span', { className:'wdrop__ico', style:{ background:'var(--green)' } }, window.Ico('plus',{size:16})),
            React.createElement('span', { style:{ flex:1, textAlign:'left' } }, 'Deposit'),
            React.createElement('span', { className:'wdrop__go' }, window.Ico('chevronR',{size:14}))),
          React.createElement('button', { className:'wdrop__item', onClick:()=>{ if(wallet.balance>0){ setSheet('withdraw'); setMenu(false);} }, disabled: !(wallet.balance>0) },
            React.createElement('span', { className:'wdrop__ico', style:{ background:'var(--ink-2)' } }, window.Ico('arrowR',{size:15})),
            React.createElement('span', { style:{ flex:1, textAlign:'left' } }, 'Withdraw'),
            !(wallet.balance>0) ? React.createElement('span', { className:'wdrop__reason' }, 'Fund first') : React.createElement('span', { className:'wdrop__go' }, window.Ico('chevronR',{size:14})))),
        React.createElement('button', { className:'wdrop__port', onClick:()=>{ goPortfolio(); setMenu(false); } },
          window.Ico('ticket',{size:15}), 'Open portfolio', React.createElement('span', { className:'wdrop__go', style:{ marginLeft:'auto' } }, window.Ico('chevronR',{size:14}))),
        React.createElement('div', { className:'wdrop__div' }),
        React.createElement('div', { className:'wdrop__seclabel' }, 'Account & security'),
        // identity row
        React.createElement('button', { className:'wdrop__acctrow', onClick:()=>{ try{navigator.clipboard.writeText(wallet.account);}catch(e){} setAcctCopied(true); setTimeout(()=>setAcctCopied(false),2400); } },
          React.createElement('div', null,
            React.createElement('div', { className:'wdrop__acctl' }, 'Account'),
            React.createElement('div', { className:'wdrop__accta tabular' }, shortAddr(wallet.account))),
          React.createElement('span', { className:'wdrop__copy' }, acctCopied?window.Ico('check',{size:14}):window.Ico('copy',{size:14}))),
        acctCopied && React.createElement('div', { className:'wdrop__acctwarn' }, window.Ico('info',{size:13}), 'This is your deposit wallet. Don\u2019t send funds here from an exchange \u2014 they won\u2019t credit.'),
        React.createElement('div', { className:'wdrop__sec' },
          React.createElement('button', { className:'wdrop__secitem', onClick:()=>{ setSheet('export'); setMenu(false); } }, window.Ico('lock',{size:14}), 'Export recovery key'),
          React.createElement('button', { className:'wdrop__secitem', onClick:()=>{ setSheet('import'); setMenu(false); } }, window.Ico('refresh',{size:14}), 'Import recovery key')),
        React.createElement('div', { className:'wdrop__idnote' }, 'Your ', React.createElement('b',null,'Account'), ' holds your money; the ', React.createElement('b',null,'signing key'), ' (under Export) is the credential that controls it. Same account, two roles.'))
    );
  }

  // ---------- recovery gate (non-skippable, two beats) ----------
  function RecoveryGate({ wallet, onConfirm, onImport }) {
    const [beat, setBeat] = useState(1);
    const [revealed, setRevealed] = useState(false);
    const [saved, setSaved] = useState(false);
    const [acked, setAcked] = useState(false);
    const [what, setWhat] = useState(false);
    useEffect(() => { const t=setTimeout(()=>setBeat(2), 1400); return ()=>clearTimeout(t); }, []);
    const dl = () => { setSaved(true); try{ const b=new Blob([wallet.key],{type:'text/plain'}); const u=URL.createObjectURL(b); const a=document.createElement('a'); a.href=u; a.download='callthecup-recovery-key.txt'; a.click(); }catch(e){} };
    const cp = () => { setSaved(true); try{navigator.clipboard.writeText(wallet.key);}catch(e){} };

    return React.createElement('div', { className:'rg', role:'dialog', 'aria-modal':'true', 'aria-label':'Back up your recovery key' },
      beat === 1
        ? React.createElement('div', { className:'rg-card rg-card--beat1' },
            React.createElement('div', { className:'rg-born' }, React.createElement('span', { className:'rg-born__ring' }), React.createElement('span', { className:'rg-born__ico' }, window.Ico('check',{size:30}))),
            React.createElement('div', { className:'rg-born__t' }, 'Your trading account is ready'),
            React.createElement('div', { className:'rg-born__a tabular' }, shortAddr(wallet.account)),
            React.createElement('div', { className:'rg-born__s' }, 'Non-custodial \u2014 it\u2019s yours alone. One quick step to secure it.'))
        : React.createElement('div', { className:'rg-card' },
            React.createElement('div', { className:'rg-k' }, 'Back up your key'),
            React.createElement('div', { className:'rg-t' }, 'Save this, or lose your money'),
            React.createElement('div', { className:'rg-warn' }, window.Ico('info',{size:16}),
              React.createElement('span', null, 'This key ', React.createElement('b',null,'is'), ' your account. If you clear this browser without saving it, your funds are gone for good \u2014 nobody can recover it for you.')),
            React.createElement('div', { className:`rg-keycard ${revealed?'rg-keycard--on':''}` },
              revealed
                ? React.createElement('code', { className:'rg-key tabular' }, groupKey(wallet.key))
                : React.createElement('button', { className:'rg-reveal', onClick:()=>setRevealed(true) }, window.Ico('lock',{size:15}), 'Reveal key')),
            React.createElement('div', { className:'rg-actions' },
              React.createElement(Btn, { variant: saved?'ghost':'lime', size:'md', full:true, onClick:cp, iconLeft:window.Ico('copy',{size:15}), disabled:!revealed }, 'Copy key'),
              React.createElement(Btn, { variant:'ghost', size:'md', full:true, onClick:dl, iconLeft:window.Ico('arrowR',{size:15}), disabled:!revealed }, 'Download .txt')),
            React.createElement('div', { className:'rg-hint' }, 'Paste it somewhere safe \u2014 a password manager is perfect.'),
            React.createElement('button', { className:'rg-what', onClick:()=>setWhat(w=>!w) }, 'What is this key?',
              React.createElement('span', { className:`tcontract__chev ${what?'tcontract__chev--up':''}` }, window.Ico('chevronR',{size:13}))),
            what && React.createElement('div', { className:'rg-whatbox' },
              React.createElement('p', null, 'It\u2019s a private key \u2014 a long secret that proves the account is yours.'),
              React.createElement('p', null, 'We never see it and can\u2019t reset it. It lives only in this browser until you save it.'),
              React.createElement('p', null, 'Anyone who has it controls your funds, so keep it private.')),
            React.createElement('label', { className:`rg-ack ${acked?'rg-ack--on':''}` },
              React.createElement('input', { type:'checkbox', checked:acked, onChange:e=>setAcked(e.target.checked) }),
              React.createElement('span', { className:'rg-ack__box' }, acked?window.Ico('check',{size:13}):null),
              'I\u2019ve saved my key. I understand it can\u2019t be recovered if I lose it.'),
            React.createElement(Btn, { variant:'lime', size:'lg', full:true, disabled:!(saved&&acked), onClick:onConfirm },
              (saved&&acked) ? 'Secure my account' : !saved ? 'Copy or download your key first' : 'Tick the box to continue'),
            React.createElement('button', { className:'rg-import', onClick:onImport }, 'Already have a key? Import it instead'))
    );
  }

  // ---------- inline setup progress ----------
  function SetupCard({ onDone }) {
    const STEPS = [['Create deposit wallet','gas-free, about ten seconds'],['Enable trading approvals','one-time, lets you trade instantly'],['Link to the exchange','connecting to Polymarket\u2019s order book']];
    const [step, setStep] = useState(0);
    useEffect(() => {
      if (step >= STEPS.length) { const t=setTimeout(onDone, 700); return ()=>clearTimeout(t); }
      const t = setTimeout(()=>setStep(s=>s+1), 1100); return ()=>clearTimeout(t);
    }, [step]);
    return React.createElement('div', { className:'rg' },
      React.createElement('div', { className:'rg-card' },
        React.createElement('div', { className:'rg-k' }, 'Setting up your account'),
        React.createElement('div', { className:'rg-t', style:{ marginBottom:18 } }, 'Almost there'),
        React.createElement('div', { className:'setup-steps' },
          STEPS.map(([t,s],i) => React.createElement('div', { key:i, className:`setup-step ${i<step?'setup-step--done':''} ${i===step?'setup-step--now':''}` },
            React.createElement('span', { className:'setup-step__dot' }, i<step ? window.Ico('check',{size:13}) : i===step ? React.createElement('span',{className:'pf-spin'}) : (i+1)),
            React.createElement('div', null,
              React.createElement('div', { className:'setup-step__t' }, t),
              React.createElement('div', { className:'setup-step__s' }, s))))) ));
  }

  // ---------- you're set bridge ----------
  function Bridge({ onDeposit, onClose }) {
    return React.createElement('div', { className:'wsheet', onClick:(e)=>{ if(e.target.classList.contains('wsheet')) onClose(); } },
      React.createElement('div', { className:'wsheet-card', style:{ textAlign:'center' } },
        React.createElement('button', { className:'wsheet-x', onClick:onClose, 'aria-label':'Close' }, window.Ico('x',{size:18})),
        React.createElement('div', { className:'bridge-tick' }, window.Ico('check',{size:30})),
        React.createElement('div', { className:'wsheet-t' }, 'You\u2019re set'),
        React.createElement('div', { className:'wsheet-s' }, 'Your account is live and secured. Add funds to place your first bet.'),
        React.createElement('div', { className:'bridge-btns' },
          React.createElement(Btn, { variant:'lime', size:'lg', full:true, onClick:onDeposit, iconLeft:window.Ico('plus',{size:16}) }, 'Add funds'),
          React.createElement(Btn, { variant:'ghost', size:'md', full:true, onClick:onClose }, 'Later'))));
  }

  // ---------- deposit sheet ----------
  function DepositSheet({ wallet, onClose, onCredit }) {
    const [chain, setChain] = useState('Base');
    const [mode, setMode] = useState('device');   // device | other
    const [copied, setCopied] = useState(false);
    const [tokens, setTokens] = useState(false);
    const [track, setTrack] = useState(0);         // 0 none,1 detected,2 converting,3 credited
    const addr = wallet.account || ('0x'+hex(40));
    const TRACK = ['Awaiting funds','Deposit detected','Converting to pUSD','Credited'];
    function simulate() { setTrack(1); setTimeout(()=>setTrack(2),900); setTimeout(()=>setTrack(3),1700); setTimeout(()=>setTrack(4),2500); setTimeout(()=>onCredit(312.40),2700); }
    return React.createElement('div', { className:'wsheet', onClick:(e)=>{ if(e.target.classList.contains('wsheet')) onClose(); } },
      React.createElement('div', { className:'wsheet-card wsheet-card--wide', style:{ padding:0, overflow:'hidden' } },
        React.createElement('button', { className:'wsheet-x', onClick:onClose, 'aria-label':'Close', style:{ background:'rgba(255,255,255,.18)', color:'#fff' } }, window.Ico('x',{size:18})),
        React.createElement('div', { className:'dep-band' }, React.createElement('div',{className:'dep-band__t'},'Deposit'), React.createElement('div',{className:'dep-band__s'},'Crypto in \u2014 trading balance out')),
        React.createElement('div', { className:'dep-body' },
          track > 0
            ? React.createElement('div', { className:'dep-track' },
                TRACK.map((t,i)=> React.createElement('div', { key:i, className:`dep-trackstep ${i<track?'dep-trackstep--done':''} ${i===track?'dep-trackstep--now':''}` },
                  React.createElement('span', { className:'dep-trackstep__dot' }, i<track?window.Ico('check',{size:12}):i===track?React.createElement('span',{className:'pf-spin'}):''), t)),
                track>=3 && React.createElement('div', { className:'dep-credited' }, React.createElement('div',{className:'bridge-tick'},window.Ico('check',{size:26})), 'Credited ', money(312.40), React.createElement('div',{style:{fontSize:12,color:'var(--muted)',marginTop:6}},'Balance updated in your account.')))
            : React.createElement(React.Fragment, null,
                React.createElement('div', { className:'dep-mode' },
                  React.createElement('button', { className:`dep-mode__b ${mode==='device'?'dep-mode__b--on':''}`, onClick:()=>setMode('device') }, 'From this device'),
                  React.createElement('button', { className:`dep-mode__b ${mode==='other'?'dep-mode__b--on':''}`, onClick:()=>setMode('other') }, 'Another device / exchange')),
                mode === 'device'
                  ? React.createElement('div', { className:'dep-device' },
                      React.createElement('p', { className:'dep-lead' }, 'Wallet installed here? Connect it and send in one click \u2014 the fastest path.'),
                      React.createElement(Btn, { variant:'royal', size:'lg', full:true, iconLeft:window.Ico('wallet',{size:17}), onClick:simulate }, 'Connect wallet for one-click deposit'),
                      React.createElement('div', { className:'dep-rails' }, 'USDC, USDT, DAI +22 more. Minimum $2. Converts to pUSD automatically.'))
                  : React.createElement('div', { className:'dep-other' },
                      React.createElement('div', { className:'dep-chains' },
                        CHAINS.map(c => React.createElement('button', { key:c, className:`dep-chain ${chain===c?'dep-chain--on':''}`, onClick:()=>setChain(c) }, c)),
                        React.createElement('span', { className:'dep-chains__fade' })),
                      React.createElement('div', { className:'dep-qr' }, React.createElement(QR, { seed:addr+chain })),
                      React.createElement('div', { className:'dep-addr' },
                        React.createElement('div', { className:'wdep-addr__l' }, `Your ${chain} deposit address`),
                        React.createElement('div', { className:'wdep-addr__row' },
                          React.createElement('code', null, addr),
                          React.createElement('button', { className:'wdep-copy', onClick:()=>{ try{navigator.clipboard.writeText(addr);}catch(e){} setCopied(true); setTimeout(()=>setCopied(false),1600); } }, copied?window.Ico('check',{size:15}):window.Ico('copy',{size:15})))),
                      React.createElement('button', { className:'dep-tokens', onClick:()=>setTokens(t=>!t) }, 'USDC, USDT, DAI ', React.createElement('b',null,'+22 more'), ' accepted',
                        React.createElement('span', { className:`tcontract__chev ${tokens?'tcontract__chev--up':''}`, style:{marginLeft:'auto'} }, window.Ico('chevronR',{size:13}))),
                      tokens && React.createElement('div', { className:'dep-tokenlist' }, 'USDC · USDT · DAI · USDC.e · FRAX · TUSD · PYUSD · GHO · crvUSD · LUSD · sDAI · USDD · and 14 more stablecoins, auto-swapped to pUSD on arrival.'),
                      React.createElement('div', { className:'dep-rails' }, `Send on ${chain}. Minimum $2 \u00b7 beta nudge $10\u201350. Converts in ~30s.`),
                      React.createElement('button', { className:'dep-sim', onClick:simulate }, 'Simulate an incoming deposit (demo)')),
                React.createElement('div', { className:'wsheet-trust' }, window.Ico('lock',{size:13}), 'Funds convert to pUSD, your spendable trading balance.'))
        ))
    );
  }

  // ---------- withdraw sheet ----------
  function WithdrawSheet({ wallet, onClose, onWithdraw }) {
    const [addr, setAddr] = useState('');
    const [amt, setAmt] = useState('');
    const [ack, setAck] = useState(false);
    const [review, setReview] = useState(false);
    const validAddr = /^0x[0-9a-fA-F]{40}$/.test(addr.trim());
    const validAmt = Number(amt) > 0 && Number(amt) <= (wallet.balance||0);
    const can = validAddr && validAmt && ack;
    return React.createElement('div', { className:'wsheet', onClick:(e)=>{ if(e.target.classList.contains('wsheet')) onClose(); } },
      React.createElement('div', { className:'wsheet-card wsheet-card--wide', style:{ padding:0, overflow:'hidden' } },
        React.createElement('button', { className:'wsheet-x', onClick:onClose, 'aria-label':'Close', style:{ background:'rgba(255,255,255,.18)', color:'#fff' } }, window.Ico('x',{size:18})),
        React.createElement('div', { className:'dep-band' }, React.createElement('div',{className:'dep-band__t'},'Withdraw'), React.createElement('div',{className:'dep-band__s'},'Trading balance out \u2014 to your own wallet')),
        React.createElement('div', { className:'dep-body' },
          review
            ? React.createElement('div', { style:{ textAlign:'center' } },
                React.createElement('div', { className:'bridge-tick' }, window.Ico('check',{size:26})),
                React.createElement('div', { className:'wsheet-t' }, 'Withdrawal sent'),
                React.createElement('div', { className:'wsheet-s' }, `${money(Number(amt))} pUSD sent to ${shortAddr(addr)} on Polygon, gas-free.`),
                React.createElement(Btn, { variant:'solid', size:'md', full:true, onClick:()=>{ onWithdraw(Number(amt)); onClose(); } }, 'Done'))
            : React.createElement(React.Fragment, null,
                React.createElement('div', { className:'wd-bal' }, 'Available ', React.createElement('b',{className:'tabular'}, money(wallet.balance))),
                React.createElement('div', { className:'wd-explain' }, window.Ico('info',{size:16}),
                  React.createElement('span', null, 'You deposited crypto, but you withdraw ', React.createElement('b',null,'pUSD on Polygon'), ' \u2014 Polymarket\u2019s USD token. Most exchanges ', React.createElement('b',null,'won\u2019t credit it'), ', so only send to a wallet ', React.createElement('b',null,'you control'), '.')),
                React.createElement('div', { className:'wd-field' },
                  React.createElement('label', null, 'Destination (Polygon)'),
                  React.createElement('input', { value:addr, onChange:e=>setAddr(e.target.value), placeholder:'0x\u2026 your own wallet', className: addr&&!validAddr?'wd-bad':'' }),
                  addr && !validAddr ? React.createElement('span', { className:'wd-err' }, 'Not a valid Polygon address (40 hex characters).')
                    : validAddr ? React.createElement('span', { className:'wd-ok' }, window.Ico('check',{size:12}), 'Valid address \u2014 confirm it\u2019s YOUR wallet, not an exchange.') : null),
                React.createElement('div', { className:'wd-field' },
                  React.createElement('label', null, 'Amount (pUSD)'),
                  React.createElement('div', { className:'wd-amt' },
                    React.createElement('input', { type:'number', value:amt, onChange:e=>setAmt(e.target.value), placeholder:'0.00' }),
                    React.createElement('button', { className:'wd-max', onClick:()=>setAmt(String(wallet.balance||0)) }, 'Max'))),
                React.createElement('label', { className:`rg-ack ${ack?'rg-ack--on':''}` },
                  React.createElement('input', { type:'checkbox', checked:ack, onChange:e=>setAck(e.target.checked) }),
                  React.createElement('span', { className:'rg-ack__box' }, ack?window.Ico('check',{size:13}):null),
                  'I understand this receives pUSD (not USDC) and I\u2019m sending to my own wallet, not an exchange.'),
                React.createElement(Btn, { variant:'solid', size:'lg', full:true, disabled:!can, onClick:()=>setReview(true) }, can?'Review withdrawal':'Enter address, amount & confirm'),
                React.createElement('div', { className:'wsheet-trust' }, window.Ico('lock',{size:13}), 'Sent as pUSD on Polygon, gas-free. Transfers are irreversible.'))
        ))
    );
  }

  // ---------- export recovery key (re-gates each open) ----------
  function ExportSheet({ wallet, onClose }) {
    const [revealed, setRevealed] = useState(false);
    const [copied, setCopied] = useState(false);
    useEffect(() => { if(!revealed) return; const t=setTimeout(()=>setRevealed(false), 12000); return ()=>clearTimeout(t); }, [revealed]);
    const dl = () => { try{ const b=new Blob([wallet.key],{type:'text/plain'}); const u=URL.createObjectURL(b); const a=document.createElement('a'); a.href=u; a.download='callthecup-recovery-key.txt'; a.click(); }catch(e){} };
    return React.createElement('div', { className:'wsheet', onClick:(e)=>{ if(e.target.classList.contains('wsheet')) onClose(); } },
      React.createElement('div', { className:'wsheet-card' },
        React.createElement('button', { className:'wsheet-x', onClick:onClose, 'aria-label':'Close' }, window.Ico('x',{size:18})),
        React.createElement('div', { className:'wsheet-kicker' }, 'Signing key \u00b7 ' + shortAddr(wallet.signer)),
        React.createElement('div', { className:'wsheet-t' }, 'Export recovery key'),
        React.createElement('div', { className:'wsheet-s' }, 'This key controls your funds. Only reveal it somewhere private \u2014 it hides again when this closes.'),
        React.createElement('div', { className:`rg-keycard ${revealed?'rg-keycard--on':''}`, style:{ marginTop:16 } },
          revealed ? React.createElement('code', { className:'rg-key tabular' }, groupKey(wallet.key))
                   : React.createElement('button', { className:'rg-reveal', onClick:()=>setRevealed(true) }, window.Ico('lock',{size:15}), 'Reveal key')),
        revealed && React.createElement('div', { className:'rg-actions', style:{ marginTop:12 } },
          React.createElement(Btn, { variant:'lime', size:'md', full:true, onClick:()=>{ try{navigator.clipboard.writeText(wallet.key);}catch(e){} setCopied(true); setTimeout(()=>setCopied(false),1600); }, iconLeft:window.Ico('copy',{size:15}) }, copied?'Copied':'Copy key'),
          React.createElement(Btn, { variant:'ghost', size:'md', full:true, onClick:dl, iconLeft:window.Ico('arrowR',{size:15}) }, 'Download .txt')),
        React.createElement('div', { className:'wdrop__idnote', style:{ padding:'14px 2px 0' } }, 'This is your ', React.createElement('b',null,'signing key'), ' \u2014 the credential behind your Account ', shortAddr(wallet.account), '. Same artifact you saved at signup.'))
    );
  }

  // ---------- import recovery key ----------
  function ImportSheet({ wallet, onClose, onImport }) {
    const [val, setVal] = useState('');
    const funded = (wallet.balance||0) > 0 && wallet.status && wallet.status !== 'fresh';
    const clean = val.trim().replace(/\s/g,'');
    const valid = /^0x[0-9a-fA-F]{64}$/.test(clean);
    const touched = clean.length > 0;
    const onFile = (e) => { const f=e.target.files[0]; if(!f) return; const r=new FileReader(); r.onload=()=>setVal(String(r.result).trim()); r.readAsText(f); };
    return React.createElement('div', { className:'wsheet', onClick:(e)=>{ if(e.target.classList.contains('wsheet')) onClose(); } },
      React.createElement('div', { className:'wsheet-card' },
        React.createElement('button', { className:'wsheet-x', onClick:onClose, 'aria-label':'Close' }, window.Ico('x',{size:18})),
        React.createElement('div', { className:'wsheet-kicker' }, funded?'Replace key':'Restore'),
        React.createElement('div', { className:'wsheet-t' }, funded ? 'Import a recovery key' : 'Restore your account'),
        React.createElement('div', { className:'wsheet-s' }, funded ? 'Paste or upload a backup to switch the account on this device.' : 'Have a backup from another device? Paste it or upload your .txt to bring your account here.'),
        funded && React.createElement('div', { className:'rg-warn', style:{ marginTop:14 } }, window.Ico('info',{size:16}),
          React.createElement('span', null, 'Importing ', React.createElement('b',null,'replaces'), ' the account stored here. This browser holds a funded account \u2014 export its key first or you\u2019ll lose access to it.')),
        React.createElement('label', { className:'imp-drop' }, window.Ico('arrowR',{size:18}), 'Upload backup .txt',
          React.createElement('input', { type:'file', accept:'.txt', onChange:onFile, style:{ display:'none' } })),
        React.createElement('div', { className:'imp-or' }, 'or paste'),
        React.createElement('textarea', { className:'imp-paste', value:val, onChange:e=>setVal(e.target.value), placeholder:'0x\u2026 (64 hex characters)', rows:2 }),
        touched && React.createElement('div', { className:`imp-feedback ${valid?'imp-feedback--ok':'imp-feedback--bad'}` },
          valid ? React.createElement(React.Fragment,null, window.Ico('check',{size:13}), 'Key found: ', shortAddr('0x'+clean.replace(/^0x/,''))) : React.createElement(React.Fragment,null, window.Ico('info',{size:13}), 'Not a valid key (need 64 hex characters).')),
        React.createElement(Btn, { variant:'lime', size:'lg', full:true, disabled:!valid, onClick:onImport, className:'', style:{ marginTop:14 } }, 'Import & restore'))
    );
  }

  // ---------- dispatcher ----------
  function WalletSheets({ wallet, setWallet, sheet, setSheet, signing, onToast }) {
    if (sheet === 'backup' || (wallet.status === 'needs-backup' && sheet !== 'import')) {
      if (sheet === 'import') return React.createElement(ImportSheet, { wallet, onClose:()=>setSheet('backup'), onImport:()=>Fns.importKey(setWallet,setSheet) });
      return React.createElement(RecoveryGate, { wallet, onConfirm:()=>Fns.confirmBackup(setWallet,setSheet), onImport:()=>setSheet('import') });
    }
    if (sheet === 'setup') return React.createElement(SetupCard, { onDone:()=>Fns.finishSetup(setWallet,setSheet) });
    if (sheet === 'bridge') return React.createElement(Bridge, { onDeposit:()=>setSheet('deposit'), onClose:()=>setSheet(null) });
    if (sheet === 'deposit') return React.createElement(DepositSheet, { wallet, onClose:()=>setSheet(null), onCredit:(amt)=>{ Fns.credit(setWallet,amt); onToast(React.createElement(React.Fragment,null, window.Ico('check',{size:15}),'Funds credited. You\u2019re ready to trade.')); } });
    if (sheet === 'withdraw') return React.createElement(WithdrawSheet, { wallet, onClose:()=>setSheet(null), onWithdraw:(amt)=>{ setWallet(w=>({...w, balance:Math.max(0,(w.balance||0)-amt)})); onToast('Withdrawal sent.'); } });
    if (sheet === 'export') return React.createElement(ExportSheet, { wallet, onClose:()=>setSheet(null) });
    if (sheet === 'signing' && signing) return React.createElement(SigningSheet, { wallet, signing, onClose:()=>setSheet(null) });
    return null;
  }

  // ---------- EIP-712 signing (calm framing, never phishing-scary) ----------
  function SigningSheet({ wallet, signing, onClose }) {
    const [phase, setPhase] = React.useState('confirm'); // confirm | signing | done
    const sign = () => { setPhase('signing'); setTimeout(()=>{ setPhase('done'); signing.run && signing.run(); setTimeout(onClose, 700); }, 900); };
    return React.createElement('div', { className:'wsheet', onClick:(e)=>{ if(e.target.classList.contains('wsheet')) onClose(); } },
      React.createElement('div', { className:'wsheet-card' },
        React.createElement('button', { className:'wsheet-x', onClick:onClose, 'aria-label':'Close' }, window.Ico('x',{size:18})),
        phase==='done'
          ? React.createElement('div', { style:{ textAlign:'center' } },
              React.createElement('div', { className:'bridge-tick' }, window.Ico('check',{size:26})),
              React.createElement('div', { className:'wsheet-t' }, 'Placed'),
              React.createElement('div', { className:'wsheet-s' }, 'Your order is in. Track it under Positions.'))
          : React.createElement(React.Fragment, null,
              React.createElement('div', { className:'wsign-ico' }, window.Ico('lock',{size:26})),
              React.createElement('div', { className:'wsheet-t', style:{ textAlign:'center' } }, 'Confirm your bet'),
              React.createElement('div', { className:'wsheet-s', style:{ textAlign:'center' } }, (signing.label||''), ' You sign a typed-data (EIP-712) message — it authorises the order, it never moves funds on its own.'),
              React.createElement('div', { className:'wsign-rows' },
                (signing.rows||[]).map((r,i)=> React.createElement('div', { key:i, className:'wsign-row' },
                  React.createElement('span', null, r[0]), React.createElement('span', { className:'tabular' }, r[1])))),
              React.createElement(Btn, { variant: phase==='signing'?'ghost':'lime', size:'lg', full:true, disabled:phase==='signing', onClick:sign, iconLeft: phase==='signing'?null:window.Ico('check',{size:18}) },
                phase==='signing' ? 'Waiting for signature…' : 'Sign & place'),
              React.createElement('div', { className:'wsheet-trust' }, window.Ico('info',{size:13}), 'Signature only — funds stay in your wallet until the order fills.')))
    );
  }

  window.WalletChip = WalletChip;
  window.WalletSheets = WalletSheets;
  window.WalletFns = Fns;
})();
