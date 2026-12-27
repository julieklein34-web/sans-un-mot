/* Le décor : des papiers découpés, cachés sous les cartes et dévoilés à mesure qu'on les retire.
   La même graine donne le même décor : tous les joueurs d'une partie voient donc la même composition. */
const Fond = (() => {
  const PALETTES = [ // fond, puis quatre papiers
    ['#cbb8fb', '#ff7a59', '#3f5cf0', '#ffe066', '#8fe3c0'], ['#a4e5cd', '#ff8fb8', '#4a50e0', '#ffd84d', '#ff6a4a'],
    ['#ffb3cf', '#ff5a3c', '#17907c', '#ffe27a', '#6d6bf0'], ['#a9dcff', '#ff7d4d', '#7b4fe0', '#fff07a', '#ff9dc6'],
  ];
  function peindre(graine) {
    let g = graine * 2654435761 >>> 0; const al = (a = 1, b = 0) => { g = g + 0x6D2B79F5 | 0; let t = Math.imul(g ^ g >>> 15, 1 | g); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return b + ((t ^ t >>> 14) >>> 0) / 4294967296 * (a - b); }, f = n => n.toFixed(1);
    const [fond, ...papiers] = PALETTES[graine % PALETTES.length];
    const rond = pts => { const m = pts.map((p, i) => { const q = pts[(i + 1) % pts.length]; return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; }); return `M${m.at(-1).map(f)}` + pts.map((p, i) => `Q${p.map(f)} ${m[i].map(f)}`).join('') + 'z'; };
    const FORMES = [
      c => { // algue : une tige et des doigts arrondis
        let d = 'M0 62Q8 0 0 -58'; for (let i = 0; i < 5; i++) { const y = 44 - i * 23, l = al(46, 32) - i * 4; d += `M2 ${y}Q${f(l * .8)} ${y - 2} ${f(l)} ${f(y - 26)}M2 ${y - 6}Q${f(-l * .8)} ${y - 8} ${f(-l)} ${f(y - 32)}`; }
        return `<path d="${d}" fill="none" stroke="${c}" stroke-width="15" stroke-linecap="round"/>`; },
      c => `<path fill="${c}" d="${rond(Array.from({ length: 9 }, (_, i) => { const a = i / 9 * 6.283, r = al(74, 38); return [Math.cos(a) * r, Math.sin(a) * r]; }))}"/>`, // galet
      c => `<path fill="${c}" d="${rond(Array.from({ length: 18 }, (_, i) => { const a = i / 18 * 6.283, r = i % 2 ? 30 : al(84, 68); return [Math.cos(a) * r, Math.sin(a) * r]; }))}"/>`, // étoile de mer
      c => `<path fill="${c}" d="M-52 -34A62 62 0 1 0 52 -34A54 46 0 0 1 -52 -34z"/>`, // croissant
      c => `<path fill="none" stroke="${c}" stroke-width="24" stroke-linecap="round" d="M-70 0q17 -44 35 0t35 0t35 0t35 0"/>`, // vague
      c => `<path fill="${c}" d="M0 -72Q58 -14 0 72Q-58 -14 0 -72z"/><path fill="none" stroke="${fond}" stroke-width="5" stroke-linecap="round" d="M0 -40V52"/>`, // feuille
    ];
    let o = '', k = Math.floor(al(4)), n = Math.floor(al(6));
    for (let y = 0; y < 5; y++) for (let x = 0; x < 3; x++) if ((x + y + graine) % 2) { const X = x * 134 - 10, Y = y * 164 - 10, e = () => al(14, -14); o += `<path fill="${papiers[(x + y * 2 + k) % 4]}" d="M${f(X + e())} ${f(Y + e())}L${f(X + 142 + e())} ${f(Y + e())}L${f(X + 142 + e())} ${f(Y + 172 + e())}L${f(X + e())} ${f(Y + 172 + e())}z"/>`; }
    for (let y = 0; y < 5; y++) for (let x = 0; x < 3; x++) { const feuille = (x + y + graine) % 2, c = papiers[(x + y * 2 + k + (feuille ? 1 + Math.floor(al(3)) : Math.floor(al(4)))) % 4]; o += `<g transform="translate(${f(x * 134 + 66 + al(14, -14))} ${f(y * 164 + 74 + al(18, -18))}) rotate(${f(al(50, -50))}) scale(${f(al(1.05, .8))})">${FORMES[n++ % FORMES.length](c)}</g>`; }
    document.querySelector('#fond').innerHTML = `<svg viewBox="0 0 400 820" preserveAspectRatio="xMidYMid slice">${o}</svg>`;
    document.documentElement.style.setProperty('--fond', fond); document.querySelector('meta[name=theme-color]').content = fond;
  }
  return { peindre };
})();
