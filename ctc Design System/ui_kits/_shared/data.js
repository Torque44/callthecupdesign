/* MUNDIAL — shared mock tournament data (plain JS global). */
window.MUN_DATA = (function () {
  const C = {
    blue: 'var(--blue-500)', magenta: 'var(--magenta-500)', orange: 'var(--orange-500)',
    yellow: 'var(--yellow-500)', green: 'var(--green-500)', violet: 'var(--violet-500)',
    cyan: 'var(--cyan-500)', red: 'var(--red-500)',
  };
  const t = (code, name, color, iso) => ({ code, name, color, iso });

  const teams = {
    ARG: t('ARG', 'Argentina', C.cyan, 'ar'),
    BRA: t('BRA', 'Brazil', C.yellow, 'br'),
    FRA: t('FRA', 'France', C.blue, 'fr'),
    ESP: t('ESP', 'Spain', C.red, 'es'),
    ENG: t('ENG', 'England', C.violet, 'gb-eng'),
    GER: t('GER', 'Germany', C.orange, 'de'),
    POR: t('POR', 'Portugal', C.green, 'pt'),
    NED: t('NED', 'Netherlands', C.orange, 'nl'),
    MEX: t('MEX', 'Mexico', C.green, 'mx'),
    USA: t('USA', 'United States', C.blue, 'us'),
    CAN: t('CAN', 'Canada', C.red, 'ca'),
    URU: t('URU', 'Uruguay', C.cyan, 'uy'),
    CRO: t('CRO', 'Croatia', C.red, 'hr'),
    MAR: t('MAR', 'Morocco', C.green, 'ma'),
    JPN: t('JPN', 'Japan', C.blue, 'jp'),
    SEN: t('SEN', 'Senegal', C.green, 'sn'),
  };

  // A live + upcoming + finished fixture set for schedule / match center
  const fixtures = [
    { id: 'm1', meta: 'Group F · MetLife Stadium', status: 'live', minute: "67'", home: { ...teams.ARG, score: 2 }, away: { ...teams.BRA, score: 1 } },
    { id: 'm2', meta: 'Group C · Estadio Azteca', status: 'live', minute: "31'", home: { ...teams.MEX, score: 0 }, away: { ...teams.USA, score: 0 } },
    { id: 'm3', meta: 'Group A · SoFi Stadium', status: 'upcoming', time: '19:00 ET', home: teams.FRA, away: teams.ESP },
    { id: 'm4', meta: 'Group B · BC Place', status: 'upcoming', time: '21:30 ET', home: teams.ENG, away: teams.GER },
    { id: 'm5', meta: 'Group D · Hard Rock', status: 'ft', home: { ...teams.POR, score: 3 }, away: { ...teams.NED, score: 1 } },
    { id: 'm6', meta: 'Group H · AT&T Stadium', status: 'ft', home: { ...teams.CRO, score: 1 }, away: { ...teams.MAR, score: 2 } },
  ];

  // Group standings (Group F as the showcase)
  const groups = {
    F: {
      name: 'Group F',
      rows: [
        { team: teams.ARG, p: 3, w: 3, d: 0, l: 0, gf: 7, ga: 2, pts: 9 },
        { team: teams.CRO, p: 3, w: 1, d: 1, l: 1, gf: 4, ga: 4, pts: 4 },
        { team: teams.JPN, p: 3, w: 1, d: 0, l: 2, gf: 3, ga: 5, pts: 3 },
        { team: teams.SEN, p: 3, w: 0, d: 1, l: 2, gf: 2, ga: 5, pts: 1 },
      ],
    },
  };

  // Quarterfinal bracket seed (8 teams → 4 matchups)
  const bracket = [
    [teams.ARG, teams.NED],
    [teams.FRA, teams.ENG],
    [teams.BRA, teams.URU],
    [teams.ESP, teams.POR],
  ];

  return { teams, fixtures, groups, bracket, C };
})();
