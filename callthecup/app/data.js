/* ============================================================
   CALL THE CUP — mock tournament data + odds engine
   Exposes window.CTC (teams, groups, bracket, fixtures, markets, helpers)
   ============================================================ */
(function () {
  const PAL = ['--c-red','--c-green','--c-lime','--c-orange','--c-teal','--c-purple',
               '--c-pink','--c-blue','--c-gold','--c-dteal','--c-coral','--c-indigo'];
  const cssv = (v) => `var(${v})`;
  // light tiles need ink text
  const LIGHT = new Set(['--c-lime','--c-gold','--c-orange','--c-pink','--c-teal']);

  // 48 teams: [name, ISO2, power]
  const RAW = [
    // A
    ['Mexico','mx',82],['Poland','pl',71],['Saudi Arabia','sa',64],['Senegal','sn',77],
    // B
    ['Canada','ca',73],['Croatia','hr',81],['Morocco','ma',83],['Japan','jp',79],
    // C
    ['USA','us',79],['Wales','gb-wls',70],['Iran','ir',69],['Ghana','gh',72],
    // D
    ['Argentina','ar',93],['Australia','au',71],['Nigeria','ng',74],['Ecuador','ec',73],
    // E
    ['Spain','es',90],['Costa Rica','cr',66],['Norway','no',78],['Egypt','eg',72],
    // F
    ['France','fr',92],['Denmark','dk',79],['Tunisia','tn',67],['South Korea','kr',76],
    // G
    ['Brazil','br',91],['Switzerland','ch',77],['Cameroon','cm',71],['Serbia','rs',75],
    // H
    ['Portugal','pt',89],['Uruguay','uy',82],['Ivory Coast','ci',72],['Panama','pa',62],
    // I
    ['England','gb-eng',90],['Colombia','co',81],['Algeria','dz',73],['New Zealand','nz',61],
    // J
    ['Netherlands','nl',87],['Mexico II','mx',0], // placeholder removed below
  ];
  // Rebuild cleanly with 12 groups of 4
  const TEAMS_FLAT = [
    ['Mexico','mx',82],['Poland','pl',71],['Saudi Arabia','sa',64],['Senegal','sn',77],
    ['Canada','ca',73],['Croatia','hr',81],['Morocco','ma',83],['Japan','jp',79],
    ['USA','us',80],['Wales','gb-wls',70],['Iran','ir',69],['Ghana','gh',72],
    ['Argentina','ar',94],['Australia','au',71],['Nigeria','ng',74],['Ecuador','ec',73],
    ['Spain','es',91],['Costa Rica','cr',66],['Norway','no',79],['Egypt','eg',72],
    ['France','fr',92],['Denmark','dk',80],['Tunisia','tn',67],['South Korea','kr',76],
    ['Brazil','br',91],['Switzerland','ch',77],['Cameroon','cm',71],['Serbia','rs',75],
    ['Portugal','pt',89],['Uruguay','uy',83],['Ivory Coast','ci',72],['Panama','pa',62],
    ['England','gb-eng',90],['Colombia','co',82],['Algeria','dz',73],['New Zealand','nz',61],
    ['Netherlands','nl',87],['Qatar','qa',63],['Peru','pe',70],['Sweden','se',74],
    ['Germany','de',88],['Turkey','tr',76],['Honduras','hn',60],['Austria','at',77],
    ['Belgium','be',86],['Chile','cl',73],['Paraguay','py',68],['Scotland','gb-sct',71],
  ];

  const CODE = {
    'Mexico':'MEX','Poland':'POL','Saudi Arabia':'KSA','Senegal':'SEN','Canada':'CAN',
    'Croatia':'CRO','Morocco':'MAR','Japan':'JPN','USA':'USA','Wales':'WAL','Iran':'IRN',
    'Ghana':'GHA','Argentina':'ARG','Australia':'AUS','Nigeria':'NGA','Ecuador':'ECU',
    'Spain':'ESP','Costa Rica':'CRC','Norway':'NOR','Egypt':'EGY','France':'FRA',
    'Denmark':'DEN','Tunisia':'TUN','South Korea':'KOR','Brazil':'BRA','Switzerland':'SUI',
    'Cameroon':'CMR','Serbia':'SRB','Portugal':'POR','Uruguay':'URU','Ivory Coast':'CIV',
    'Panama':'PAN','England':'ENG','Colombia':'COL','Algeria':'ALG','New Zealand':'NZL',
    'Netherlands':'NED','Qatar':'QAT','Peru':'PER','Sweden':'SWE','Germany':'GER',
    'Turkey':'TUR','Honduras':'HON','Austria':'AUT','Belgium':'BEL','Chile':'CHI',
    'Paraguay':'PAR','Scotland':'SCO'
  };

  const GROUP_LETTERS = ['A','B','C','D','E','F','G','H','I','J','K','L'];
  const HOST_CITY = ['Mexico City','Toronto','Los Angeles','Dallas','Atlanta','Seattle',
                     'Kansas City','Houston','New York','Boston','Miami','Vancouver'];

  const teams = {};
  const groups = [];
  TEAMS_FLAT.forEach(([name, iso, power], i) => {
    const code = CODE[name] || name.slice(0,3).toUpperCase();
    const gIdx = Math.floor(i / 4);
    const colorVar = PAL[i % 12];
    teams[code] = {
      code, name, iso, power,
      color: cssv(colorVar),
      colorVar,
      light: LIGHT.has(colorVar),
      group: GROUP_LETTERS[gIdx],
    };
  });
  GROUP_LETTERS.forEach((L, gi) => {
    const codes = TEAMS_FLAT.slice(gi*4, gi*4+4).map(([n]) => CODE[n] || n.slice(0,3).toUpperCase());
    groups.push({
      id: L,
      color: cssv(PAL[gi]),
      colorVar: PAL[gi],
      light: LIGHT.has(PAL[gi]),
      city: HOST_CITY[gi],
      teams: codes,
    });
  });

  /* ---------------- KNOCKOUT BRACKET ----------------
     16 R32 matches, each fed by two group-qualifier refs.
     Then a clean binary tree up to the final. */
  // qualifier ref: {g, pos:1|2|3}. 32 distinct slots.
  // LEFT HALF  (R32 0–7)  fed by groups A–F.  RIGHT HALF (R32 8–15) fed by G–L.
  // This keeps each side's group→R32 connectors on its own side of the map.
  const R32_SEED = [
    // left
    [['A',1],['B',2]], [['C',1],['D',2]], [['E',1],['F',2]], [['B',1],['A',2]],
    [['D',1],['C',2]], [['F',1],['E',2]], [['A',3],['D',3]], [['B',3],['C',3]],
    // right
    [['G',1],['H',2]], [['I',1],['J',2]], [['K',1],['L',2]], [['H',1],['G',2]],
    [['J',1],['I',2]], [['L',1],['K',2]], [['G',3],['J',3]], [['H',3],['I',3]],
  ];
  // Build match nodes
  let matchId = 0;
  const matches = {};            // id -> node
  const rounds = { R32: [], R16: [], QF: [], SF: [], F: [] };
  function mk(round, srcA, srcB) {
    const id = 'm' + (matchId++);
    matches[id] = { id, round, src: [srcA, srcB], slots: [null, null], winner: null, parent: null, parentSlot: null };
    rounds[round].push(id);
    return id;
  }
  R32_SEED.forEach(([a, b]) => mk('R32', { type:'q', ...{g:a[0],pos:a[1]} }, { type:'q', g:b[0], pos:b[1] }));
  // R16 from pairs of R32
  for (let i=0;i<8;i++){ const a=rounds.R32[i*2], b=rounds.R32[i*2+1]; const id=mk('R16',{type:'m',id:a},{type:'m',id:b}); matches[a].parent=id;matches[a].parentSlot=0;matches[b].parent=id;matches[b].parentSlot=1; }
  for (let i=0;i<4;i++){ const a=rounds.R16[i*2], b=rounds.R16[i*2+1]; const id=mk('QF',{type:'m',id:a},{type:'m',id:b}); matches[a].parent=id;matches[a].parentSlot=0;matches[b].parent=id;matches[b].parentSlot=1; }
  for (let i=0;i<2;i++){ const a=rounds.QF[i*2], b=rounds.QF[i*2+1]; const id=mk('SF',{type:'m',id:a},{type:'m',id:b}); matches[a].parent=id;matches[a].parentSlot=0;matches[b].parent=id;matches[b].parentSlot=1; }
  { const a=rounds.SF[0], b=rounds.SF[1]; const id=mk('F',{type:'m',id:a},{type:'m',id:b}); matches[a].parent=id;matches[a].parentSlot=0;matches[b].parent=id;matches[b].parentSlot=1; }
  const FINAL_ID = rounds.F[0];

  const ROUND_META = {
    R32: { label: 'Round of 32', short: 'R32', size: 16 },
    R16: { label: 'Round of 16', short: 'R16', size: 8 },
    QF:  { label: 'Quarter-finals', short: 'QF', size: 4 },
    SF:  { label: 'Semi-finals', short: 'SF', size: 2 },
    F:   { label: 'Final', short: 'FINAL', size: 1 },
  };

  /* ---------------- ODDS ENGINE ----------------
     Probability a team reaches a given stage, from power + light noise. */
  function seededNoise(code, salt){ let h=salt; for(const c of code) h=(h*31+c.charCodeAt(0))%9973; return (h%100)/100; }
  // base "advance one knockout round" strength
  function strength(code){ return teams[code] ? teams[code].power : 50; }
  // reach-stage odds (display %): higher stage => lower %
  const STAGE_ORDER = ['R32','R16','QF','SF','F','W']; // W = champion
  function reachOdds(code, stage){
    const t = teams[code]; if(!t) return 0;
    const p = t.power/100;
    const stageIdx = STAGE_ORDER.indexOf(stage);
    // model: each successive round multiplies survival prob ~ p adjusted
    let prob = 0.62 + (p-0.7)*1.4;            // reach R32 baseline
    prob = Math.min(0.985, Math.max(0.18, prob));
    for(let s=1;s<=stageIdx;s++){
      const roundP = 0.5 + (p-0.62)*0.95 + (seededNoise(code, s*7)-0.5)*0.06;
      prob *= Math.min(0.93, Math.max(0.12, roundP));
    }
    return Math.round(prob*1000)/10; // one decimal
  }
  // outright champion %
  function championOdds(code){ return reachOdds(code,'W'); }
  function decimalFromPct(pct){ return Math.max(1.01, Math.round((100/Math.max(0.5,pct))*100)/100); }

  /* ---------------- FIXTURES / LIVE / RESULTS ---------------- */
  // a handful of live matches
  const live = [
    { id:'L1', a:'ARG', b:'NGA', sa:2, sb:1, min:"67'", stage:'Round of 32', city:'Dallas', status:'live',
      mkt:{ label:'ARG to win', price:78, move:+4 }, affects:true },
    { id:'L2', a:'FRA', b:'KOR', sa:1, sb:1, min:"54'", stage:'Round of 32', city:'Atlanta', status:'live',
      mkt:{ label:'FRA to win', price:64, move:-3 }, affects:true },
    { id:'L3', a:'POR', b:'CIV', sa:0, sb:0, min:"23'", stage:'Round of 32', city:'Miami', status:'live',
      mkt:{ label:'POR to win', price:71, move:+1 }, affects:false },
    { id:'L4', a:'ESP', b:'EGY', sa:3, sb:0, min:"81'", stage:'Round of 32', city:'Seattle', status:'live',
      mkt:{ label:'ESP to win', price:96, move:+9 }, affects:true },
  ];
  const fixtures = [
    { id:'F1', a:'BRA', b:'SRB', date:'Jun 28', time:'15:00', stage:'Round of 32', city:'New York' },
    { id:'F2', a:'ENG', b:'NZL', date:'Jun 28', time:'18:00', stage:'Round of 32', city:'Boston' },
    { id:'F3', a:'NED', b:'SWE', date:'Jun 29', time:'12:00', stage:'Round of 32', city:'Houston' },
    { id:'F4', a:'GER', b:'AUT', date:'Jun 29', time:'15:00', stage:'Round of 32', city:'Kansas City' },
    { id:'F5', a:'BEL', b:'SCO', date:'Jun 29', time:'18:00', stage:'Round of 32', city:'Toronto' },
    { id:'F6', a:'CRO', b:'JPN', date:'Jun 30', time:'15:00', stage:'Round of 32', city:'Los Angeles' },
    { id:'F7', a:'URU', b:'PAN', date:'Jun 30', time:'18:00', stage:'Round of 32', city:'Vancouver' },
    { id:'F8', a:'COL', b:'ALG', date:'Jul 01', time:'15:00', stage:'Round of 32', city:'Miami' },
  ];
  const results = [
    { id:'R1', a:'MEX', b:'POL', sa:2, sb:0, stage:'Group A', city:'Mexico City', affects:true },
    { id:'R2', a:'MAR', b:'CAN', sa:1, sb:1, stage:'Group B', city:'Toronto', affects:false },
    { id:'R3', a:'USA', b:'IRN', sa:1, sb:0, stage:'Group C', city:'Los Angeles', affects:true },
    { id:'R4', a:'SEN', b:'KSA', sa:3, sb:1, stage:'Group A', city:'Atlanta', affects:false },
    { id:'R5', a:'JPN', b:'WAL', sa:2, sb:1, stage:'Group B/C', city:'Seattle', affects:true },
    { id:'R6', a:'NOR', b:'EGY', sa:0, sb:0, stage:'Group E', city:'Dallas', affects:false },
  ];

  /* ---------------- MARKETS (Polymarket-style) ---------------- */
  function spark(seed){ const a=[]; let v=50+seed%20; for(let i=0;i<24;i++){ v+=(seededNoise(''+seed,i)-0.48)*9; v=Math.max(8,Math.min(94,v)); a.push(Math.round(v)); } return a; }
  const markets = [
    { id:'MK1', type:'Outright winner', team:'ARG', label:'Argentina to win the World Cup', price:championOdds('ARG'), move:+2.1, vol:'4.8M', held:42, spark:spark(11) },
    { id:'MK2', type:'Outright winner', team:'FRA', label:'France to win the World Cup', price:championOdds('FRA'), move:-1.4, vol:'4.1M', held:0, spark:spark(7) },
    { id:'MK3', type:'Reach the final', team:'ESP', label:'Spain to reach the final', price:reachOdds('ESP','F'), move:+3.6, vol:'2.2M', held:18, spark:spark(19) },
    { id:'MK4', type:'Reach the semis', team:'BRA', label:'Brazil to reach the semi-finals', price:reachOdds('BRA','SF'), move:+0.8, vol:'3.0M', held:0, spark:spark(3) },
    { id:'MK5', type:'Group winner', team:'POR', label:'Portugal to win Group H', price:58.5, move:-2.2, vol:'910K', held:25, spark:spark(28) },
    { id:'MK6', type:'Reach the quarters', team:'MAR', label:'Morocco to reach the quarter-finals', price:reachOdds('MAR','QF'), move:+5.4, vol:'1.4M', held:0, spark:spark(31) },
    { id:'MK7', type:'Outright winner', team:'ENG', label:'England to win the World Cup', price:championOdds('ENG'), move:+1.1, vol:'3.7M', held:0, spark:spark(5) },
    { id:'MK8', type:'Reach the final', team:'NED', label:'Netherlands to reach the final', price:reachOdds('NED','F'), move:-0.6, vol:'1.1M', held:0, spark:spark(23) },
  ];

  /* ---------------- HIDDEN OPPORTUNITIES (arb) ---------------- */
  const opportunities = [
    {
      id:'OP1', team:'MAR', edge:6.2,
      reason:'Reach-the-final is priced higher than reach-the-semis for the same team.',
      legs:[
        { label:'Morocco · reach semis', price:reachOdds('MAR','SF') },
        { label:'Morocco · reach final', price:reachOdds('MAR','F')+6.2 },
      ],
      action:'Buy NO on reach-final, YES on reach-semis',
    },
    {
      id:'OP2', team:'ARG', edge:4.7,
      reason:'Outright winner price is above the implied reach-final price. A team cannot win without reaching the final.',
      legs:[
        { label:'Argentina · reach final', price:reachOdds('ARG','F') },
        { label:'Argentina · win it all', price:championOdds('ARG')+4.7 },
      ],
      action:'Sell win-it-all, buy reach-final',
    },
    {
      id:'OP3', team:'POR', edge:3.1,
      reason:'Group-winner and reach-R16 markets overlap. The combined price leaves a gap versus the single market.',
      legs:[
        { label:'Portugal · win Group H', price:58.5 },
        { label:'Portugal · reach R16', price:88.0 },
      ],
      action:'Pair group-winner YES with R16 hedge',
    },
    {
      id:'OP4', team:'ESP', edge:5.0,
      reason:'Reach-quarters trades below reach-semis after the latest swing. Adjacent stages are mispriced.',
      legs:[
        { label:'Spain · reach quarters', price:reachOdds('ESP','QF') },
        { label:'Spain · reach semis', price:reachOdds('ESP','SF')+5.0 },
      ],
      action:'Buy reach-quarters, fade reach-semis',
    },
  ];

  /* ---------------- A SHARED (copy-a-map) BRACKET ---------------- */
  // a friend's filled picks: map of matchId -> winning team code (champion path)
  const SHARED_MAP = {
    owner:'@laila.kits', champion:'MAR',
    combinedOdds: 184.6, stake: 50, payout: 9230,
    note:'The full Cinderella run. Morocco all the way, France out in the semis.',
    finalists:['MAR','ARG'], picks:{
      // headline path only (used for preview highlights)
      champion:'MAR', runnerUp:'ARG',
      semis:['MAR','FRA','ARG','ESP'],
      quarters:['MAR','POR','FRA','BRA','ARG','NED','ESP','ENG'],
    }
  };

  /* ---------------- PER-MATCH COMBO LEGS (Polymarket Combos) ----------------
     Real combos are built from per-match markets: moneyline, spread, total.
     Each "row" is one market with two outcomes; users stack rows across
     DIFFERENT matches. Prices are model-derived from team power (indicative). */
  function mlProb(powA, powB) { return 1 / (1 + Math.pow(10, -((powA - powB) / 38))); }
  function volStr(seed) { const v = 0.3 + (seededNoise('v'+seed, 3)); return (v).toFixed(1) + 'M'; }

  // matchday → matches (strong teams featured so "from my bracket" finds champion legs)
  const LEG_FIXTURES = [
    { day:'Sat · Jun 28', stage:'Round of 32', list:[
      ['ARG','NGA','Dallas'], ['FRA','KOR','Atlanta'], ['POR','CIV','Miami'], ['ESP','EGY','Seattle'] ] },
    { day:'Sun · Jun 29', stage:'Round of 32', list:[
      ['BRA','SRB','New York'], ['ENG','NZL','Boston'], ['NED','SWE','Houston'], ['GER','AUT','Kansas City'] ] },
    { day:'Mon · Jun 30', stage:'Round of 32', list:[
      ['BEL','SCO','Toronto'], ['CRO','JPN','Los Angeles'], ['URU','PAN','Vancouver'], ['COL','ALG','Miami'] ] },
    { day:'Tue · Jul 01', stage:'Round of 16', list:[
      ['MEX','MAR','Mexico City'], ['USA','SEN','Atlanta'] ] },
  ];

  const legRows = [];
  const legDays = [];
  let legId = 0;
  LEG_FIXTURES.forEach((fx, di) => {
    const dayRows = [];
    fx.list.forEach(([a, b, city]) => {
      const matchId = 'LM' + di + '-' + a + b;
      const pa = mlProb(teams[a].power, teams[b].power);
      const pct = (x) => Math.round(Math.max(2, Math.min(98, x)) * 10) / 10;
      const ov = pct(46 + (seededNoise(a + b, 5) - 0.5) * 30);
      const sp = pct(pa * 100 * 0.66 + 4);
      const mk = (type, label, sides) => {
        const id = 'LG' + (legId++);
        const row = { id, matchId, day: fx.day, stage: fx.stage, a, b, city, type, label,
          vol: volStr(a + b + type), sides };
        legRows.push(row); dayRows.push(row); return row;
      };
      mk('Moneyline', `${teams[a].name} v ${teams[b].name}`, [
        { key: matchId + '-ML-' + a, label: `${a} win`, code: a, pct: pct(pa * 100) },
        { key: matchId + '-ML-' + b, label: `${b} win`, code: b, pct: pct((1 - pa) * 100) }]);
      mk('Spread', `${teams[a].name} v ${teams[b].name}`, [
        { key: matchId + '-SP-A', label: `${a} −1.5`, code: a, pct: sp },
        { key: matchId + '-SP-B', label: `${b} +1.5`, code: b, pct: pct(100 - sp) }]);
      mk('Total', `${teams[a].name} v ${teams[b].name}`, [
        { key: matchId + '-TO-O', label: 'Over 2.5', pct: ov },
        { key: matchId + '-TO-U', label: 'Under 2.5', pct: pct(100 - ov) }]);
    });
    legDays.push({ day: fx.day, stage: fx.stage, rows: dayRows });
  });

  // lookup: side key -> {row, side}
  const legIndex = {};
  legRows.forEach(r => r.sides.forEach(s => { legIndex[s.key] = { row: r, side: s }; }));

  /* ---------------- MATCH DETAIL (timeline / lineups / stats) ----------------
     Event-feed payload shaped like an ESPN live match: goals, cards, subs,
     penalties, half-time and full-time. Model-generated for the prototype. */
  const SURNAMES = ['Okafor','Tanaka','Rossi','Hassan','Nguyen','Silva','Müller','Costa','Andersson','Park',
    'Diallo','Kovač','Mendoza','Ferreira','Haaland','Bauer','Sato','Mbeki','Lindqvist','Romero',
    'Vidal','Acosta','Nakamura','El-Sayed','Petrov','Yilmaz','Larsson','Owusu','Reyes','Dubois'];
  function player(code, n) { let h = n; for (const c of code) h = (h*31 + c.charCodeAt(0)) % SURNAMES.length; return SURNAMES[(h + n*7) % SURNAMES.length]; }
  function squad(code) { return Array.from({length:18}, (_,i) => ({ no: i+1, name: player(code, i) })); }

  function buildTimeline(m, finished) {
    const ev = [];
    const dur = finished ? 90 : parseInt((m.min||"0").replace(/\D/g,'')) || 45;
    ev.push({ min:1, type:'kickoff', team:null, text:'Kick-off' });
    // distribute goals
    let ga = m.sa, gb = m.sb, used = [];
    function gmin(){ let x; do { x = 3 + Math.floor((seededNoise(m.id+used.length, used.length*3)) * (dur-5)); } while(used.includes(x)); used.push(x); return x; }
    for (let i=0;i<ga;i++){ const min=gmin(); ev.push({ min, type: (i===0 && seededNoise(m.id,7)>0.7)?'pen':'goal', team:'a', player: player(m.a, i*4+3), text:`Goal — ${m.a}` }); }
    for (let i=0;i<gb;i++){ const min=gmin(); ev.push({ min, type:'goal', team:'b', player: player(m.b, i*4+5), text:`Goal — ${m.b}` }); }
    // cards
    ev.push({ min: Math.min(dur-2, 28+Math.floor(seededNoise(m.id,2)*20)), type:'yellow', team: seededNoise(m.id,9)>0.5?'a':'b', player: player(m.b, 6), text:'Yellow card' });
    if (seededNoise(m.id,4) > 0.78) ev.push({ min: Math.min(dur-1, 70+Math.floor(seededNoise(m.id,5)*15)), type:'red', team:'b', player: player(m.b, 9), text:'Red card' });
    // sub
    if (dur > 58) ev.push({ min: 61, type:'sub', team:'a', player: player(m.a, 11), playerOff: player(m.a, 2), text:'Substitution' });
    // richer play events (visible under the "All" filter) — capped at current minute
    const add = (min, type, team, idx, detail) => { if (min <= dur) ev.push({ min, type, team, player: team?player(team==='a'?m.a:m.b, idx):null, detail }); };
    ev.push({ min:0, type:'coin-toss', team:null });
    add(9, 'corner', 'a', 1); add(14, 'save', 'b', 1); add(21, 'offside', 'a', 7);
    add(26, 'foul', 'b', 8); add(31, 'shot-off', 'a', 4); add(38, 'tackle', 'b', 3);
    add(43, 'handball', 'b', 5, 'no penalty'); add(52, 'corner', 'b', 6);
    if (dur >= 52) ev.push({ min:52, type:'var', team:null, text:'VAR review — goal checked', detail:'goal stands' });
    add(58, 'clearance', 'a', 2); add(64, 'shot-on', 'b', 9); add(72, 'cross', 'a', 6); add(78, 'interception', 'b', 4);
    if (m.sa>0 && seededNoise(m.id,11)>0.72) ev.push({ min: Math.min(dur-3, 49), type:'own-goal', team:'b', player: player(m.b, 3) });
    // HT
    if (dur >= 45) ev.push({ min: 45, type:'ht', team:null, text:`Half-time · ${m.a} ${Math.min(ga, halfGoals(used,ga))} – ${Math.min(gb, halfGoals(used,gb))} ${m.b}` });
    if (finished) { ev.push({ min: 90, type:'injury', team:null, text:'+4 minutes added' }); ev.push({ min: 94, type:'ft', team:null, text:`Full-time · ${m.a} ${ga} – ${gb} ${m.b}` }); }
    return ev.sort((x,y) => y.min - x.min || (y.type==='ft'?1:-1)); // newest first
  }
  function halfGoals(){ return 1; } // simple placeholder for HT score line
  function buildStats(m) {
    const pa = 38 + Math.floor(seededNoise(m.id,1)*24);
    return {
      possession: [pa, 100-pa],
      shots: [6+Math.floor(seededNoise(m.id,2)*8), 5+Math.floor(seededNoise(m.id,3)*7)],
      onTarget: [2+Math.floor(seededNoise(m.id,4)*4), 1+Math.floor(seededNoise(m.id,5)*4)],
      corners: [2+Math.floor(seededNoise(m.id,6)*6), 1+Math.floor(seededNoise(m.id,7)*5)],
      fouls: [6+Math.floor(seededNoise(m.id,8)*8), 7+Math.floor(seededNoise(m.id,9)*8)],
    };
  }
  function attachDetail(m, finished) {
    m.events = buildTimeline(m, finished);
    m.lineups = { a: squad(m.a), b: squad(m.b) };
    m.stats = buildStats(m);
    return m;
  }
  live.forEach(m => attachDetail(m, false));
  results.forEach(m => attachDetail(m, true));
  const matchById = {};
  live.concat(results).forEach(m => { matchById[m.id] = m; });
  fixtures.forEach(m => { matchById[m.id] = m; });

  /* ---------------- PORTFOLIO SEED (Data-API-shaped holdings) ----------------
     Prices in cents (¢). Illustrative holdings representing what the Polymarket
     Data API would return for a funded account. */
  const portfolioSeed = {
    cash: 312.40,
    open: [
      { key:'OP-ARG-W', team:'ARG', outcome:'Yes', title:'Argentina to win it all', stage:'W', shares:140, avg:18, now:24 },
      { key:'OP-FRA-F', team:'FRA', outcome:'Yes', title:'France to reach the final', stage:'F', shares:90, avg:42, now:36 },
      { key:'OP-BRA-SF', team:'BRA', outcome:'Yes', title:'Brazil to reach the semis', stage:'SF', shares:70, avg:50, now:57 },
      { key:'OP-ESP-G', team:'ESP', outcome:'No', title:'Spain NOT to top Group E', stage:'G', shares:60, avg:46, now:41 },
    ],
    redeemable: [
      { key:'RD-MAR-R16', team:'MAR', outcome:'Yes', title:'Morocco to reach the R16', stage:'R16', shares:100, avg:30, now:100, won:true },
      { key:'RD-USA-R16', team:'USA', outcome:'Yes', title:'USA to reach the R16', stage:'R16', shares:55, avg:44, now:100, won:true },
    ],
    settled: [
      { key:'ST1', team:'POR', outcome:'Yes', title:'Portugal to win Group H', result:'won',  shares:80, avg:42, proceeds:80, date:'Jun 22' },
      { key:'ST2', team:'JPN', outcome:'Yes', title:'Japan to reach the R32', result:'won',  shares:60, avg:55, proceeds:60, date:'Jun 20' },
      { key:'ST3', team:'GER', outcome:'Yes', title:'Germany to top Group K', result:'lost', shares:70, avg:38, proceeds:0,  date:'Jun 21' },
      { key:'ST4', team:'BEL', outcome:'Yes', title:'Belgium to reach the final', result:'sold', shares:40, avg:33, proceeds:18, date:'Jun 19' },
    ],
    orders: [
      { id:'LO1', team:'ENG', outcome:'Yes', title:'England to reach the final', shares:60, price:40, kind:'sell', placed:'today' },
    ],
  };

  window.CTC = {
    teams, groups, matches, rounds, FINAL_ID, ROUND_META, STAGE_ORDER,
    GROUP_LETTERS, R32_SEED,
    live, fixtures, results, markets, opportunities, SHARED_MAP,
    legRows, legDays, legIndex, matchById, portfolioSeed,
    reachOdds, championOdds, decimalFromPct,
    cssv,
  };
})();
