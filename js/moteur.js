/* Les règles, sans affichage. Seul le téléphone qui crée la partie connaît tout ;
   les autres reçoivent vue(s, j) : ce que le joueur j a le droit de voir.
   Modes : watson (tout retirer), sherlock (désigner au plus vite, 3 manches),
   mycroft (deux images chacun), mycroft-sherlock (les deux à la fois). */
const Moteur = (() => {
  const OSEES = 5; // cartes +18 par manche, quand on les a demandées
  const MODES = ['watson', 'sherlock', 'mycroft', 'mycroft-sherlock'], MANCHES = 3;
  const rapide = m => m.endsWith('sherlock'), combien = m => m.startsWith('mycroft') ? 2 : 1;
  const alea = n => { const m = 2 ** 32 - 2 ** 32 % n, a = new Uint32Array(1); do crypto.getRandomValues(a); while (a[0] >= m); return a[0] % n; };
  function melange(l) { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = alea(i + 1); [l[i], l[j]] = [l[j], l[i]]; } return l; }

  function nouvelle({ n, mode, total, manche = 1, points = 0, vues = [], adultes = [], retirees = [], osee = false }) {
    const cote = n === 3 ? 5 : 4, besoin = 16 + cote, toutes = Array.from({ length: total }, (_, i) => i).filter(i => !retirees.includes(i)), q = osee ? Math.min(OSEES, adultes.length) : 0;
    const tirer = (l, nb) => { const m = l.length - nb, d = m > 0 ? vues.filter(i => l.includes(i)).slice(-m) : []; return melange(l.filter(i => !d.includes(i))).slice(0, nb); }; // les images déjà vues ne reviennent qu'en dernier
    const l = melange([...tirer(toutes.filter(i => !adultes.includes(i)), besoin - q), ...tirer(adultes, q)]), k = combien(mode), places = melange(Array.from({ length: 16 }, (_, i) => i));
    return { n, mode, manche, points, vues: vues.filter(i => !l.includes(i)).concat(l), grille: l.slice(0, 16), cote: l.slice(16), pris: [], ordre: [], secrets: Array.from({ length: n }, (_, j) => places.slice(j * k, j * k + k).map(p => l[p])), phase: 'jeu', main: null, leves: [], pointe: {}, fin: null };
  }
  const prises = s => new Set(s.pris.map(p => p.c)), reste = (s, l) => { const p = prises(s); return l.filter(c => !p.has(c)); };
  const debut = s => s.pris.length < s.n - 1; // premier tour (les deux premiers à trois) : images du côté seulement
  const auTour = (s, j) => s.phase === 'jeu' && (s.ordre.length < s.n ? !s.ordre.includes(j) : s.ordre[s.pris.length % s.n] === j);
  const peutPrendre = (s, j, c) => auTour(s, j) && !s.secrets[j].includes(c) && reste(s, debut(s) ? s.cote : [...s.grille, ...s.cote]).includes(c);
  const terminer = (s, fin) => ({ ...s, phase: 'fin', main: null, points: s.points + (rapide(s.mode) ? fin.gain : 0), fin });

  function prendre(s, j, c) {
    if (!peutPrendre(s, j, c)) return null;
    const t = { ...s, pris: [...s.pris, { j, c }], ordre: s.ordre.includes(j) ? s.ordre : [...s.ordre, j] };
    if (t.ordre.length === t.n - 1) t.ordre = [...t.ordre, [...Array(t.n).keys()].find(i => !t.ordre.includes(i))];
    const a = t.secrets.findIndex(l => l.includes(c)); if (a >= 0) return terminer(t, { gagne: false, erreur: { j, a, c }, gain: 0 });
    const g = reste(t, t.grille); if (g.length === t.secrets.flat().length) return terminer(t, { gagne: true, gain: g.length + reste(t, t.cote).length });
    return t;
  }
  // Lever la main : on propose de désigner. Après un refus, on ne peut plus proposer ; à deux, l'autre proposition ne se refuse pas.
  const peutLever = (s, j) => s.phase === 'jeu' && rapide(s.mode) && !s.leves.includes(j);
  function lever(s, j) {
    if (!peutLever(s, j)) return null; const t = { ...s, main: { par: j, ok: [j] }, phase: 'vote' };
    return s.leves.length === s.n - 1 ? { ...t, phase: 'pointe' } : t;
  }
  function repondre(s, j, oui) {
    if (s.phase !== 'vote' || s.main.ok.includes(j)) return null; if (!oui) return { ...s, phase: 'jeu', leves: [...s.leves, s.main.par], main: null, refus: j };
    const ok = [...s.main.ok, j]; return { ...s, main: { ...s.main, ok }, phase: ok.length === s.n ? 'pointe' : 'vote' };
  }
  const aPointer = s => (s.n - 1) * combien(s.mode);
  function pointer(s, j, l) {
    if (s.phase !== 'pointe' || s.pointe[j] || !Array.isArray(l) || new Set(l).size !== l.length || l.length !== aPointer(s)) return null;
    const g = reste(s, s.grille); if (!l.every(c => g.includes(c) && !s.secrets[j].includes(c))) return null;
    const t = { ...s, pointe: { ...s.pointe, [j]: l } }; if (Object.keys(t.pointe).length < t.n) return t;
    const juste = t.secrets.map((_, i) => t.pointe[i].every(c => t.secrets.some((x, a) => a !== i && x.includes(c)))), nb = juste.filter(Boolean).length, r = g.length + reste(t, t.cote).length;
    return terminer(t, { gagne: nb === t.n, juste, gain: nb === t.n ? r : nb === t.n - 1 && nb > 0 ? r >> 1 : 0 });
  }
  function suite(s, total, cartes = {}) { const continuer = rapide(s.mode) && s.manche < MANCHES; return nouvelle({ ...cartes, n: s.n, mode: s.mode, total, vues: s.vues, manche: continuer ? s.manche + 1 : 1, points: continuer ? s.points : 0 }); }
  function vue(s, j) {
    const { secrets, vues, pointe, ...v } = s, fini = s.phase === 'fin';
    return { ...v, moi: j, miens: secrets[j], secrets: fini ? secrets : null, pointe: fini ? pointe : null, attendus: s.phase === 'pointe' ? secrets.map((_, i) => i).filter(i => !pointe[i]) : [] };
  }
  return { MODES, MANCHES, rapide, combien, nouvelle, reste, debut, auTour, prendre, peutLever, lever, repondre, aPointer, pointer, suite, vue };
})();
if (typeof module !== 'undefined') module.exports = Moteur;
