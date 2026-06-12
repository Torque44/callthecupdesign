/* MUNDIAL — interactive prediction bracket map. Attaches window.BracketMap. */
(function () {
  const { useState } = React;
  const { TeamCrest } = window.MundialDesignSystem_26db81;

  // Fixed geometry (design coordinates)
  const QF_Y = [0, 122, 244, 366];
  const SF_Y = [61, 305];
  const F_Y = 183;
  const NODE_W = 220;
  const COL_X = { qf: 0, sf: 290, f: 580, champ: 862 };
  const cy = (top) => top + 48;

  function Slot({ team, picked, dim, onPick }) {
    if (!team) {
      return <div className="bslot bslot--empty"><span className="bslot__q">?</span></div>;
    }
    const cls = ['bslot', picked ? 'bslot--picked' : '', dim ? 'bslot--dim' : ''].filter(Boolean).join(' ');
    return (
      <button className={cls} onClick={onPick} style={picked ? { '--pick': team.color } : undefined}>
        <TeamCrest code={team.code} color={team.color} size="sm" />
        <span className="bslot__name">{team.name}</span>
        {picked && <span className="bslot__check">✓</span>}
      </button>
    );
  }

  function Node({ x, top, pair, winner, onPick }) {
    const [a, b] = pair;
    return (
      <div className="bnode" style={{ left: x, top }}>
        <Slot team={a} picked={winner && a && winner.code === a.code} dim={winner && a && winner.code !== a.code} onPick={() => a && onPick(a)} />
        <Slot team={b} picked={winner && b && winner.code === b.code} dim={winner && b && winner.code !== b.code} onPick={() => b && onPick(b)} />
      </div>
    );
  }

  window.BracketMap = function BracketMap() {
    const QF = window.MUN_DATA.bracket;
    const [qfW, setQfW] = useState([null, null, null, null]);
    const [sfW, setSfW] = useState([null, null]);
    const [fW, setFW] = useState(null);

    const pickQF = (i, team) => {
      const next = qfW.slice(); next[i] = team; setQfW(next);
      setSfW([null, null]); setFW(null);
    };
    const pickSF = (i, team) => {
      const next = sfW.slice(); next[i] = team; setSfW(next); setFW(null);
    };

    const sfPairs = [[qfW[0], qfW[1]], [qfW[2], qfW[3]]];
    const fPair = [sfW[0], sfW[1]];

    const line = (x1, y1, x2, y2) => {
      const midx = (x1 + x2) / 2;
      return `M ${x1} ${y1} L ${midx} ${y1} L ${midx} ${y2} L ${x2} ${y2}`;
    };
    const paths = [
      line(NODE_W, cy(QF_Y[0]), COL_X.sf, cy(SF_Y[0])),
      line(NODE_W, cy(QF_Y[1]), COL_X.sf, cy(SF_Y[0])),
      line(NODE_W, cy(QF_Y[2]), COL_X.sf, cy(SF_Y[1])),
      line(NODE_W, cy(QF_Y[3]), COL_X.sf, cy(SF_Y[1])),
      line(COL_X.sf + NODE_W, cy(SF_Y[0]), COL_X.f, cy(F_Y)),
      line(COL_X.sf + NODE_W, cy(SF_Y[1]), COL_X.f, cy(F_Y)),
      line(COL_X.f + NODE_W, cy(F_Y), COL_X.champ, cy(F_Y)),
    ];

    const Header = ({ x, label }) => <div className="bcol-label" style={{ left: x }}>{label}</div>;

    return (
      <div className="bracket-wrap">
        <div className="bracket" style={{ width: COL_X.champ + 190, height: 462 }}>
          <Header x={COL_X.qf} label="Quarter-finals" />
          <Header x={COL_X.sf} label="Semi-finals" />
          <Header x={COL_X.f} label="Final" />
          <Header x={COL_X.champ} label="Champion" />

          <svg className="bracket-lines" width={COL_X.champ + 190} height={462} aria-hidden="true">
            {paths.map((d, i) => <path key={i} d={d} className="bline" />)}
          </svg>

          {QF.map((pair, i) => (
            <Node key={'qf' + i} x={COL_X.qf} top={QF_Y[i]} pair={pair} winner={qfW[i]} onPick={(t) => pickQF(i, t)} />
          ))}
          {sfPairs.map((pair, i) => (
            <Node key={'sf' + i} x={COL_X.sf} top={SF_Y[i]} pair={pair} winner={sfW[i]} onPick={(t) => pickSF(i, t)} />
          ))}
          <Node x={COL_X.f} top={F_Y} pair={fPair} winner={fW} onPick={(t) => setFW(t)} />

          <div className="bchamp" style={{ left: COL_X.champ, top: F_Y }}>
            {fW ? (
              <React.Fragment>
                <TeamCrest code={fW.code} color={fW.color} size="lg" />
                <div className="bchamp__name">{fW.name}</div>
                <div className="bchamp__tag">Your champion</div>
              </React.Fragment>
            ) : (
              <React.Fragment>
                <div className="bchamp__trophy">★</div>
                <div className="bchamp__tag">Pick the winner</div>
              </React.Fragment>
            )}
          </div>
        </div>
      </div>
    );
  };
})();
