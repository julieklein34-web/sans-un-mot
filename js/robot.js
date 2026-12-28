/* Le robot : un partenaire qui tient dans le téléphone, sans internet. Il ne reçoit que Moteur.vue(s, j), comme un vrai joueur :
   il ne connaît donc jamais l'image secrète des autres. Il estime ce que chaque indice laisse penser, puis choisit. */
const Robot = (() => {
  const { IDEES: T, MEMES: M } = typeof module !== 'undefined' ? require('./idees.js') : { IDEES, MEMES };
  const FORCE = 6, FANTAISIE = .3, PRUDENCE = 20, SEUIL = .22, COULEUR = /^(le|l')\s?(rouge|bleu|vert|jaune|rose et|orange|noir|blanc)/;
  const themes = {}; for (const [t, [w, l]] of Object.entries(T)) for (const x of new Set(l.split('|'))) (themes[x] ??= {})[t] = w;
  const de = {}, sac = n => de[n] ??= (() => { const s = { ...themes[n] }; for (const [t, w] of Object.entries(themes[M[n]] || {})) if (!COULEUR.test(t)) s[t] ??= w; return s; })();
  const norme = s => Math.sqrt(Object.values(s).reduce((a, w) => a + w * w, 0)) || 1;
  const memo = new Map();
  function lien(a, b) { // de 0 (rien à voir) à 1 (la même chose)
    const k = a < b ? a + '|' + b : b + '|' + a; if (memo.has(k)) return memo.get(k);
    const x = sac(a), y = sac(b); let s = 0; for (const t in x) if (t in y) s += x[t] * y[t];
    s = Math.sqrt(s / (norme(x) * norme(y))); memo.set(k, s); return s;
  }
  const pourquoi = (a, b) => { const x = sac(a), y = sac(b); return Object.keys(x).filter(t => t in y).sort((p, q) => x[q] - x[p])[0] || ''; };

  const paires = l => l.flatMap((a, i) => l.slice(i + 1).map(b => [a, b]));
  /* Pour chaque image (ou paire) qui peut être secrète : la chance que le joueur j l'ait, vu ses indices. */
  function croire(v, noms, j, exclues, enPlus) {
    const pris = enPlus === undefined ? v.pris : [...v.pris, { j, c: enPlus }], sortis = new Set(pris.map(p => p.c)), g = v.grille.filter(c => !sortis.has(c) && !exclues.includes(c));
    const deux = v.mode.startsWith('mycroft'), hyp = deux ? paires(g) : g.map(c => [c]), log = hyp.map(() => 0), avant = new Set();
    pris.forEach((p, i) => {
      if (p.j === j) {
        const choix = (i < v.n - 1 ? v.cote : [...v.cote, ...v.grille]).filter(c => !avant.has(c));
        hyp.forEach((h, k) => { let som = 0, moi = 0, nb = 0; for (const c of choix) { if (h.includes(c)) continue; const f = Math.exp(FORCE * Math.max(...h.map(s => lien(noms[c], noms[s])))); som += f; nb++; if (c === p.c) moi = f; } log[k] += Math.log(FANTAISIE / nb + (1 - FANTAISIE) * moi / som); });
      }
      avant.add(p.c);
    });
    const m = Math.max(...log), e = log.map(x => Math.exp(x - m)), t = e.reduce((a, b) => a + b, 0); return hyp.map((l, k) => ({ l, p: e[k] / t })).sort((a, b) => b.p - a.p);
  }
  const chance = (h, c) => h.reduce((a, x) => a + (x.l.includes(c) ? x.p : 0), 0);
  function indice(v, noms) {
    const autres = Array.from({ length: v.n }, (_, i) => i).filter(i => i !== v.moi).map(j => croire(v, noms, j, v.miens));
    const choix = Moteur.reste(v, Moteur.debut(v) ? v.cote : [...v.cote, ...v.grille]).filter(c => !v.miens.includes(c));
    // Un vrai partenaire parle d'abord de son image : pour ses premiers indices, le lien compte plus que la prudence.
    const donnes = v.pris.filter(p => p.j === v.moi).length, prudence = [4, 6, 8, 10][donnes] ?? PRUDENCE, envie = [6, 6, 5, 4][donnes] ?? 2;
    let mieux = null; for (const c of choix) {
      const risque = v.grille.includes(c) ? autres.reduce((a, h) => a + chance(h, c), 0) : 0, h = croire(v, noms, v.moi, [], c).find(x => x.l.every(y => v.miens.includes(y)));
      const force = Math.max(...v.miens.map(m => lien(noms[c], noms[m]))), trop = donnes < 4 && risque > SEUIL ? 30 : 0; // jamais une image que l'autre a sans doute
      const note = Math.log(h.p) - prudence * risque - trop + envie * force - (force ? 0 : envie / 2); if (!mieux || note > mieux.note) mieux = { c, note };
    }
    return mieux.c;
  }
  const deviner = (v, noms) => croire(v, noms, 1 - v.moi, v.miens)[0];
  /* Lève la main quand il pense savoir, et qu'il se croit compris. */
  const pret = (v, noms) => v.pris.length >= 5 && deviner(v, noms).p > .8 && croire(v, noms, v.moi, [])[0].l.every(c => v.miens.includes(c));
  const accepte = (v, noms) => deviner(v, noms).p > .55 || Moteur.reste(v, v.grille).length < 6;
  return { indice, deviner, pret, accepte, lien, pourquoi, sac };
})();
if (typeof module !== 'undefined') module.exports = Robot;
