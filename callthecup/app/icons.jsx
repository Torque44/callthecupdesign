/* ============================================================
   CALL THE CUP — inline line icons (Lucide-style, 2px stroke)
   ============================================================ */
(function () {
  const P = (d) => ({ d });
  const svg = (children, opts = {}) => (props = {}) => {
    const { size = 22, ...rest } = props;
    return React.createElement('svg', {
      width: size, height: size, viewBox: '0 0 24 24', fill: opts.fill ? 'currentColor' : 'none',
      stroke: opts.fill ? 'none' : 'currentColor', strokeWidth: 2,
      strokeLinecap: 'round', strokeLinejoin: 'round', ...rest,
    }, ...children);
  };
  const path = (d, extra={}) => React.createElement('path', { d, ...extra });
  const line = (x1,y1,x2,y2) => React.createElement('line', { x1,y1,x2,y2 });
  const circle = (cx,cy,r,extra={}) => React.createElement('circle', { cx,cy,r, ...extra });
  const rect = (x,y,w,h,r=2) => React.createElement('rect', { x,y,width:w,height:h,rx:r });
  const poly = (pts) => React.createElement('polyline', { points: pts });

  const ICONS = {
    plus: svg([line(12,5,12,19), line(5,12,19,12)]),
    minus: svg([line(5,12,19,12)]),
    check: svg([poly('20 6 9 17 4 12')]),
    x: svg([line(18,6,6,18), line(6,6,18,18)]),
    bracket: svg([path('M6 4H4a2 2 0 0 0-2 2v3'), path('M2 15v3a2 2 0 0 0 2 2h2'),
                  path('M22 9V6a2 2 0 0 0-2-2h-2'), path('M18 20h2a2 2 0 0 0 2-2v-3'),
                  line(12,4,12,20), line(12,9,18,9), line(12,15,18,15), line(6,12,12,12)]),
    activity: svg([path('M22 12h-4l-3 9L9 3l-3 9H2')]),
    trending: svg([poly('22 7 13.5 15.5 8.5 10.5 2 17'), poly('16 7 22 7 22 13')]),
    ticket: svg([path('M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z'), line(9,5,9,19)]),
    copy: svg([rect(9,9,13,13,2), path('M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1')]),
    target: svg([circle(12,12,10), circle(12,12,6), circle(12,12,2)]),
    wallet: svg([path('M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1H5a2 2 0 0 1-2-2V5'), path('M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4'), circle(16,13,1,{fill:'currentColor',stroke:'none'})]),
    bell: svg([path('M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9'), path('M10.3 21a1.94 1.94 0 0 0 3.4 0')]),
    search: svg([circle(11,11,8), line(21,21,16.65,16.65)]),
    flame: svg([path('M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5Z')]),
    zap: svg([path('M13 2 3 14h9l-1 8 10-12h-9l1-8z')], { fill: true }),
    chevronL: svg([poly('15 18 9 12 15 6')]),
    chevronR: svg([poly('9 18 15 12 9 6')]),
    share: svg([circle(18,5,3), circle(6,12,3), circle(18,19,3), line(8.59,13.51,15.42,17.49), line(15.41,6.51,8.59,10.49)]),
    trophy: svg([path('M6 9H4.5a2.5 2.5 0 0 1 0-5H6'), path('M18 9h1.5a2.5 2.5 0 0 0 0-5H18'),
                 path('M4 22h16'), path('M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22'),
                 path('M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22'), path('M18 2H6v7a6 6 0 0 0 12 0V2Z')]),
    sparkles: svg([path('M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z'), path('M19 15l.9 2.4L22 18l-2.1.6L19 21l-.9-2.4L16 18l2.1-.6z')]),
    refresh: svg([path('M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8'), path('M3 3v5h5'), path('M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16'), path('M21 21v-5h-5')]),
    link: svg([path('M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71'), path('M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71')]),
    arrowR: svg([line(5,12,19,12), poly('12 5 19 12 12 19')]),
    clock: svg([circle(12,12,10), poly('12 6 12 12 16 14')]),
    users: svg([path('M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2'), circle(9,7,4), path('M22 21v-2a4 4 0 0 0-3-3.87'), path('M16 3.13a4 4 0 0 1 0 7.75')]),
    info: svg([circle(12,12,10), line(12,16,12,12), line(12,8,12.01,8)]),
    lock: svg([rect(3,11,18,11,2), path('M7 11V7a5 5 0 0 1 10 0v4')]),
    ball: svg([circle(12,12,9), path('M12 7.5l3.2 2.3-1.2 3.7h-4l-1.2-3.7z')]),
    whistle: svg([path('M2 12a4 4 0 0 0 4 4h5l5 3V8l-5 3H6a4 4 0 0 0-4 4z'), circle(18,7,3)]),
    arrowUp: svg([line(12,19,12,5), poly('5 12 12 5 19 12')]),
    arrowDown: svg([line(12,5,12,19), poly('19 12 12 19 5 12')]),
    play: svg([path('M6 4l14 8-14 8z')], { fill:true }),
  };

  window.Ico = (name, props) => {
    const fn = ICONS[name];
    if (!fn) return null;
    return fn(props || {});
  };
})();
