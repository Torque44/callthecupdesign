/* ============================================================
   CALL THE CUP — shared UI primitives
   ============================================================ */
const { useState, useEffect, useRef, useCallback, useMemo } = React;
const CTC = window.CTC;

/* ---------- hooks ---------- */
function useLocalStorage(key, initial) {
  const [val, setVal] = useState(() => {
    try { const s = localStorage.getItem(key); return s != null ? JSON.parse(s) : initial; }
    catch { return initial; }
  });
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(val)); } catch {} }, [key, val]);
  return [val, setVal];
}

/* ---------- crest (real national flag, circular, ink ring) ---------- */
const SIZES = { xs:22, sm:28, md:38, lg:52, xl:72 };
function Crest({ code, size='md', ring=true }) {
  const t = CTC.teams[code];
  const px = SIZES[size] || size;
  if (!t) {
    return React.createElement('div', {
      className:'crest crest--empty',
      style:{ width:px, height:px }
    });
  }
  return React.createElement('div', {
    className:'crest', title:t.name,
    style:{ width:px, height:px, boxShadow: ring ? 'inset 0 0 0 2px rgba(13,16,48,.25), var(--sh-1)' : 'none' }
  },
    React.createElement('span', { className:`fi fi-${t.iso} fis`, style:{ width:'140%', height:'140%' } })
  );
}

function TeamChip({ code, size='sm', strong=false, muted=false, dim=false }) {
  const t = CTC.teams[code];
  return React.createElement('div', { className:'teamchip', style:{ opacity: dim?0.4:1 } },
    React.createElement(Crest, { code, size }),
    React.createElement('span', {
      className:'teamchip__code tabular',
      style:{ fontWeight: strong?800:700, color: muted?'var(--muted)':'inherit' }
    }, code || '—')
  );
}

/* ---------- buttons ---------- */
function Btn({ variant='solid', size='md', children, iconLeft, iconRight, full, ...rest }) {
  return React.createElement('button', {
    ...rest,
    className:`btn btn--${variant} btn--${size} ${full?'btn--full':''} ${rest.className||''}`,
  },
    iconLeft && React.createElement('span', { className:'btn__i' }, iconLeft),
    React.createElement('span', null, children),
    iconRight && React.createElement('span', { className:'btn__i' }, iconRight),
  );
}

function IconBtn({ children, label, active, ...rest }) {
  return React.createElement('button', {
    ...rest, 'aria-label':label, title:label,
    className:`iconbtn ${active?'iconbtn--active':''} ${rest.className||''}`,
  }, children);
}

/* ---------- tag / pill ---------- */
function Tag({ children, color, light, dot, live, solid, className='' }) {
  const style = solid ? { background: color || 'var(--ink)', color: light ? 'var(--ink)':'#fff', borderColor:'transparent' } : {};
  return React.createElement('span', { className:`tag ${solid?'tag--solid':''} ${className}`, style },
    live && React.createElement('span', { className:'live-dot', style:{ marginRight:6 } }),
    dot && !live && React.createElement('span', { className:'tag__dot', style:{ background: color||'var(--lime)' } }),
    children
  );
}

/* ---------- odds % ---------- */
function Odds({ pct, big }) {
  return React.createElement('span', { className:`odds ${big?'odds--big':''} tabular` }, `${pct}%`);
}

function Move({ move }) {
  if (move == null || move === 0) return React.createElement('span', { className:'move move--flat tabular' }, '0.0');
  const up = move > 0;
  return React.createElement('span', { className:`move ${up?'move--up':'move--down'} tabular` },
    React.createElement('span', { className:'move__arrow' }, up ? '▲' : '▼'),
    `${Math.abs(move).toFixed(1)}`
  );
}

/* ---------- sparkline ---------- */
function Sparkline({ data, color='var(--lime)', w=88, h=28 }) {
  const path = useMemo(() => {
    if (!data || !data.length) return '';
    const min = Math.min(...data), max = Math.max(...data);
    const rng = max - min || 1;
    return data.map((v,i) => {
      const x = (i/(data.length-1))*w;
      const y = h - ((v-min)/rng)*(h-4) - 2;
      return `${i?'L':'M'}${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(' ');
  }, [data, w, h]);
  const last = data && data.length ? data[data.length-1] : 0;
  const min = data?Math.min(...data):0, max=data?Math.max(...data):1, rng=(max-min)||1;
  const ly = h - ((last-min)/rng)*(h-4) - 2;
  return React.createElement('svg', { width:w, height:h, className:'spark', viewBox:`0 0 ${w} ${h}` },
    React.createElement('path', { d:path, fill:'none', stroke:color, strokeWidth:2, strokeLinecap:'round', strokeLinejoin:'round' }),
    React.createElement('circle', { cx:w, cy:ly, r:2.6, fill:color })
  );
}

/* ---------- segmented control ---------- */
function Segmented({ items, value, onChange, full }) {
  return React.createElement('div', { className:`seg ${full?'seg--full':''}` },
    items.map(it => React.createElement('button', {
      key:it.value, onClick:()=>onChange(it.value),
      className:`seg__btn ${value===it.value?'seg__btn--on':''}`,
    },
      it.dot && React.createElement('span', { className:'live-dot', style:{ marginRight:6 } }),
      it.label,
      it.count!=null && React.createElement('span', { className:'seg__count' }, it.count)
    ))
  );
}

/* ---------- progress bar ---------- */
function Bar({ value, color='var(--lime)', track='rgba(255,255,255,.14)', h=8 }) {
  return React.createElement('div', { className:'bar', style:{ height:h, background:track } },
    React.createElement('div', { className:'bar__fill', style:{ width:`${Math.max(0,Math.min(100,value))}%`, background:color } })
  );
}

/* ---------- confetti burst ---------- */
function Confetti({ fire }) {
  const [pieces, setPieces] = useState([]);
  useEffect(() => {
    if (!fire) return;
    const colors = ['var(--lime)','var(--red)','var(--c-gold)','var(--c-teal)','var(--c-pink)','#fff','var(--c-orange)'];
    const arr = Array.from({length:90}, (_,i)=>({
      id: fire+'-'+i,
      left: Math.random()*100,
      delay: Math.random()*0.5,
      dur: 1.6 + Math.random()*1.4,
      color: colors[i%colors.length],
      size: 6 + Math.random()*8,
      rot: Math.random()*360,
      round: Math.random()>0.6,
    }));
    setPieces(arr);
    const t = setTimeout(()=>setPieces([]), 3400);
    return ()=>clearTimeout(t);
  }, [fire]);
  if (!pieces.length) return null;
  return React.createElement('div', { className:'confetti' },
    pieces.map(p => React.createElement('span', {
      key:p.id,
      style:{
        left:`${p.left}%`, width:p.size, height:p.size,
        background:p.color, borderRadius: p.round?'50%':'2px',
        animationDelay:`${p.delay}s`, animationDuration:`${p.dur}s`,
        transform:`rotate(${p.rot}deg)`,
      }
    }))
  );
}

/* ---------- empty state ---------- */
function Empty({ title, sub }) {
  return React.createElement('div', { className:'empty' },
    React.createElement('div', { className:'empty__title display' }, title),
    sub && React.createElement('div', { className:'empty__sub' }, sub)
  );
}

Object.assign(window, {
  useLocalStorage, Crest, TeamChip, Btn, IconBtn, Tag, Odds, Move,
  Sparkline, Segmented, Bar, Confetti, Empty,
});

/* ---------- compact number formatters ---------- */
function fmtMult(x) {
  if (!isFinite(x) || x <= 0) return '0x';
  if (x < 100) return x.toFixed(1) + 'x';
  if (x < 1000) return Math.round(x) + 'x';
  if (x < 1e6) return (x/1e3).toFixed(x < 1e4 ? 1 : 0) + 'Kx';
  if (x < 1e9) return (x/1e6).toFixed(1) + 'Mx';
  if (x < 1e12) return (x/1e9).toFixed(1) + 'Bx';
  return (x/1e12).toFixed(1) + 'Tx';
}
function fmtMoney(n) {
  if (!isFinite(n)) return '$0';
  if (n < 1e6) return '$' + Math.round(n).toLocaleString('en-US');
  if (n < 1e9) return '$' + (n/1e6).toFixed(2) + 'M';
  if (n < 1e12) return '$' + (n/1e9).toFixed(2) + 'B';
  return '$' + (n/1e12).toFixed(2) + 'T';
}
/* ---------- waitlist banner + kickoff countdown ---------- */
const KICKOFF = Date.parse('2026-06-11T19:00:00Z');
function WaitlistBanner() {
  const [dismissed, setDismissed] = useLocalStorage('ctc_wl_dismiss', false);
  const [joined, setJoined] = useLocalStorage('ctc_wl_joined', null); // {code}
  const [email, setEmail] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  if (dismissed) return null;

  const diff = Math.max(0, KICKOFF - now);
  const d = Math.floor(diff / 86400000), h = Math.floor(diff % 86400000 / 3600000),
        m = Math.floor(diff % 3600000 / 60000), s = Math.floor(diff % 60000 / 1000);
  const pad = (n) => String(n).padStart(2, '0');
  const unit = (v, l) => React.createElement('span', { className:'wl-unit' },
    React.createElement('b', { className:'tabular' }, pad(v)), React.createElement('small', null, l));

  function join() {
    const ok = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim());
    if (!ok) { setErr('Enter a valid email so we can reach you at kickoff.'); return; }
    setBusy(true); setErr('');
    setTimeout(() => {  // simulate API (can genuinely fail upstream → real sentence)
      setBusy(false);
      const code = Math.random().toString(36).slice(2, 8).toUpperCase();
      setJoined({ code });
    }, 700);
  }

  const refLink = joined ? `callthecup.app/?r=${joined.code}` : '';

  return React.createElement('div', { className:'wl' },
    React.createElement('div', { className:'wl__count' },
      React.createElement('span', { className:'wl__kick' }, window.Ico('zap',{size:13}), 'SOON')),
    React.createElement('div', { className:'wl__main' },
      React.createElement('span', { className:'wl__msg' }, React.createElement('b', null, 'Combos go live when the World Cup kicks off.'), ' Build your bracket now \u2014 your picks are ready the moment Polymarket opens trading.')),
    React.createElement('button', { className:'wl__x', onClick:()=>setDismissed(true), 'aria-label':'Dismiss' }, window.Ico('x',{size:16}))
  );
}

Object.assign(window, { WaitlistBanner });
