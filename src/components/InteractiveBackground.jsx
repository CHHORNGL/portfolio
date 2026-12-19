// Each signal follows a copper trace. Moving only the three signal dots keeps
// the grid and the wiring static as the viewport scales.
const traces = [
  'M0 124H65L105 164V272L67 310H0',
  'M0 140H58L93 175V260L55 298H0',
  'M0 412H128L172 456H270',
  'M350 0V48L385 83H493',
  'M674 0V96L705 127V181',
  'M936 0V48L971 83H1065L1091 109H1203L1235 77H1440',
  'M1440 144H1342L1306 180V279L1267 318H1180',
  'M1440 158H1348L1318 188V286L1275 329H1218',
  'M1440 372H1382L1320 434H1224',
  'M1440 538H1354L1318 502H1143L1112 533H995',
  'M794 610V555L829 520V486',
];

export default function InteractiveBackground() {
  return (
    <div className="circuit-field" aria-hidden="true">
      <svg viewBox="0 0 1440 610" preserveAspectRatio="none" fill="none">
        {traces.map((d) => <path className="circuit-wire" key={d} d={d} />)}
        {[[105, 272], [270, 456], [493, 83], [705, 181], [1180, 318], [1218, 329], [1224, 434], [995, 533], [829, 486]].map(([x,y]) =>
          <circle key={x} className="circuit-pad" cx={x} cy={y} r="3" />)}
        {[2, 5, 8].map((n, i) =>
          <circle key={n} r="2.3" className="circuit-signal" style={{ offsetPath: `path('${traces[n]}')`, animationDelay: `-${i * 3}s` }} />)}
      </svg>
    </div>
  );
}
