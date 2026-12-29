{
const $ = s => document.querySelector(s);
const lire = (k, d) => { try { return JSON.parse(localStorage.getItem('sans-un-mot-' + k)) ?? d; } catch { return d; } };
const garder = (k, v) => { try { v === null ? localStorage.removeItem('sans-un-mot-' + k) : localStorage.setItem('sans-un-mot-' + k, JSON.stringify(v)); } catch {} };
const jeton = lire('jeton') || Liaison.hasard(16); garder('jeton', jeton);
const sain = t => String(t ?? '').replace(/[<>&"]/g, '').trim().slice(0, 12); // les prénoms passent dans le HTML : sans balises
const MODES = {
  watson: ['Watson', 'Le jeu de base. Retirez toutes les images, sauf vos images secrètes.'],
  sherlock: ['Sherlock', 'Contre la montre, en 3 manches. Désignez vos images secrètes le plus tôt possible.'],
  mycroft: ['Mycroft', 'Comme Watson, mais avec deux images secrètes chacun. Pour deux joueurs.'],
  'mycroft-sherlock': ['Mycroft et Sherlock', 'Deux images secrètes chacun, en 3 manches, le plus tôt possible. Pour deux joueurs.'],
};

/* Avec le robot : comme un créateur, plus { ia: true } ; le siège 1 est le robot et aucun téléphone n'est relié.
   Créateur : p = { role: 'hote', code, n, mode, sieges: [{ jeton, nom }], jeu } ; il est toujours le joueur 0.
   Invité : p = { role: 'invite', code } ; il ne sait que ce que le créateur lui envoie (v, noms). */
let serie = 'aquarelles'; // série de cartes affichée : celle du créateur de la partie
let p = null, v = null, noms = [], lies = [], etat = '', choisis = [], ouverte = null, finVue = '', annonce = 0;
const hote = () => p?.role === 'hote', sauver = () => { if (p) garder('partie', p); };
const ecran = e => { document.body.dataset.ecran = e; if (e === 'accueil') { if (typeof p === 'object' && !p && $('#series').children.length) eventail(); const r = lire('partie'); $('#reprendre').hidden = !r; } };
const nom = j => j === v?.moi ? 'Toi' : noms[j] || 'Joueur ' + (j + 1);
const liste = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' et ' + l.at(-1);
const pl = (n, m) => n + ' ' + m + (n > 1 ? 's' : ''), img = c => `<img src="${SERIES[serie].dossier}${c}.webp" alt="${SERIES[serie].noms[c]}" draggable="false">`;
let legendes = lire('legendes', false); // noms des objets sous les cartes : au choix de chacun, sur son téléphone
const titre = c => { const t = SERIES[serie].noms[c]; return t[0].toUpperCase() + t.slice(1); };

/* ——— côté créateur : la partie avance ici ——— */
const connue = s => Object.hasOwn(SERIES, s) ? s : 'aquarelles', total = () => SERIES[connue(p.serie)].noms.length, osees = () => ({ adultes: SERIES[connue(p.serie)].adultes || [], retirees: SERIES[connue(p.serie)].retirees || [], osee: !!p.osee }), dejaVues = () => lire('vues-' + connue(p.serie), []);
function diffuser() {
  if (!hote()) return; sauver(); const ns = p.sieges.map(s => s.nom), li = p.sieges.map((s, i) => !i || p.ia || Liaison.relie(s.jeton));
  const paquet = i => ({ m: 'vue', n: p.n, mode: p.mode, serie: connue(p.serie), osee: !!p.osee, noms: ns, lies: li, v: p.jeu && Moteur.vue(p.jeu, i) });
  p.sieges.forEach((s, i) => { if (i) Liaison.envoyer(s.jeton, paquet(i)); }); recevoir(paquet(0)); if (p.ia) penser();
}
let pensee = 0;
function penser() { // le robot ne reçoit que ce que verrait un joueur à sa place
  clearTimeout(pensee); const s = p.jeu; if (!s) return;
  const delai = s.phase === 'vote' && !s.main.ok.includes(1) ? 1600 : s.phase === 'pointe' && !s.pointe[1] ? 1200 : s.phase === 'jeu' && s.pris.length && Moteur.auTour(s, 1) ? 2400 + Math.random() * 1800 : 0;
  if (delai) pensee = setTimeout(() => {
    if (!p?.ia || p.jeu !== s) return; const x = Moteur.vue(s, 1), n = SERIES[connue(p.serie)].noms;
    if (s.phase === 'vote') agir(1, { a: 'repond', oui: Robot.accepte(x, n) }); else if (s.phase === 'pointe') agir(1, { a: 'pointe', l: Robot.deviner(x, n).l });
    else if (Moteur.peutLever(s, 1) && Robot.pret(x, n)) agir(1, { a: 'leve' }); else agir(1, { a: 'prend', c: Robot.indice(x, n), t: s.pris.length });
  }, delai);
}
function agir(j, m) {
  const s = p.jeu; if (!s) return; let t = null;
  if (m.a === 'prend') t = m.t === s.pris.length && Moteur.prendre(s, j, m.c); else if (m.a === 'leve') t = Moteur.lever(s, j); else if (m.a === 'repond') t = Moteur.repondre(s, j, m.oui === true);
  else if (m.a === 'pointe') t = Moteur.pointer(s, j, m.l); else if (m.a === 'encore' && s.phase === 'fin') t = Moteur.suite(s, total(), osees());
  if (t) p.jeu = t; diffuser();
}
Liaison.accepter = t => {
  if (!hote()) return false; if (p.sieges.some(s => s.jeton === t)) return true; if (p.sieges.length >= p.n) return false;
  p.sieges.push({ jeton: t, nom: '' }); if (p.sieges.length === p.n) p.jeu = Moteur.nouvelle({ ...osees(), n: p.n, mode: p.mode, total: total(), vues: dejaVues() }); return true;
};
const jouer = m => { if (hote()) agir(0, m); else Liaison.envoyer('hote', { m: 'action', ...m }); };

Liaison.surMessage = (t, m) => {
  if (hote()) {
    const j = p.sieges.findIndex(s => s.jeton === t); if (j < 1) return;
    if (m.m === 'salut') { p.sieges[j].nom = sain(m.nom); diffuser(); } else if (m.m === 'action') agir(j, m);
  } else if (m.m === 'vue') recevoir(m);
};
Liaison.surLiens = t => { if (!p) return; if (hote()) diffuser(); else { if (t) Liaison.envoyer('hote', { m: 'salut', nom: lire('nom', '') }); lien(); } };
Liaison.surCode = c => { p.code = c; sauver(); attente(); };
Liaison.surEtat = e => {
  etat = e; if (!p) return;
  if (e === 'complet' || e === 'incompatible') { quitter(); garder('partie', null); ecran('accueil'); return note(e === 'complet' ? 'Cette partie a déjà tous ses joueurs.' : 'Ce navigateur ne permet pas de relier des téléphones.'); }
  if (document.body.dataset.ecran === 'attente') attente(); lien();
};

/* ——— affichage ——— */
let recu = 0;
async function recevoir(m) {
  if (!Array.isArray(m.noms)) return; montrerSerie(connue(m.serie));
  if (m.v && m.v.grille.join() !== v?.grille.join()) { const r = ++recu; await Promise.race([pretes([...m.v.grille, ...m.v.cote]), new Promise(f => setTimeout(f, 6000))]); if (r !== recu || !p) return; } else recu++; const avant = v; noms = m.noms.map(sain); lies = m.lies || []; p.n = m.n; p.mode = m.mode; p.osee = m.osee === true; v = m.v; if (!v) { ecran('attente'); return attente(); }
  if (hote()) garder('vues-' + serie, p.jeu.vues.slice(-total())); else sauver();
  const memes = avant && avant.grille.join() === v.grille.join(); if (!memes) { choisis = []; ouverte = null; for (const d of document.querySelectorAll('dialog[open]')) d.close(); }
  if (document.body.dataset.ecran !== 'table') ecran('table');
  if (v.phase !== 'pointe') choisis = []; dessiner();
  const d = v.pris.at(-1), neuve = memes && v.pris.length > avant.pris.length; if (neuve && d.j !== v.moi) montrer(d); else if (neuve) bruit(500);
  if (ouverte !== null && $('#image').open) regarder(ouverte);
  const voter = v.phase === 'vote' && !v.main.ok.includes(v.moi); if (voter) { $('#vote h2').textContent = nom(v.main.par) + ' lève la main'; if (!$('#vote').open) { $('#image').close(); $('#vote').showModal(); bruit(700); } } else if ($('#vote').open) $('#vote').close();
  if (v.phase === 'fin') { const cle = v.grille.join(); if (finVue !== cle) { finVue = cle; setTimeout(() => { if (v?.phase === 'fin' && v.grille.join() === cle) fin(); }, neuve && d.j !== v.moi ? 2300 : 600); } }
}
function carte(c, pris) {
  if (pris.has(c)) return '<span class="vide"></span>';
  const mienne = v.miens.includes(c), a = v.secrets ? v.secrets.findIndex(l => l.includes(c)) : mienne ? v.moi : -1;
  return `<button class="carte${mienne ? ' mienne' : a >= 0 ? ' autre' : ''}${choisis.includes(c) ? ' choisie' : ''}" data-c="${c}">${img(c)}${legendes ? `<small><span>${titre(c)}</span></small>` : a >= 0 ? `<em>${mienne ? 'La tienne' : nom(a)}</em>` : ''}</button>`;
}
function dessiner() {
  const pris = new Set(v.pris.map(x => x.c)); $('#table').style.setProperty('--n', v.n); $('#table').style.setProperty('--k', v.cote.length);
  $('#cote').innerHTML = v.cote.map(c => carte(c, pris)).join(''); $('#grille').innerHTML = v.grille.map(c => carte(c, pris)).join('');
  $('#cote').classList.toggle('appel', Moteur.auTour(v, v.moi) && Moteur.debut(v)); $('#table').classList.toggle('actif', Moteur.auTour(v, v.moi));
  const ordre = [v.moi, ...Array.from({ length: v.n }, (_, i) => i).filter(i => i !== v.moi)];
  $('#dossiers').innerHTML = ordre.map(j => `<div class="dossier${Moteur.auTour(v, j) && v.ordre.length === v.n ? ' actif' : ''}"><b>${nom(j)}</b><div>${v.pris.filter(x => x.j === j).map(x => `<button data-c="${x.c}">${img(x.c)}</button>`).join('') || '<i>Aucun indice</i>'}</div></div>`).join('');
  $('#manche').textContent = Moteur.rapide(v.mode) ? `Manche ${v.manche} sur ${Moteur.MANCHES}, ${pl(v.points, 'point')}` : MODES[v.mode][0]; if (p.osee) $('#manche').textContent += ', cartes +18';
  $('#lever').hidden = !Moteur.peutLever(v, v.moi) || Moteur.debut(v) && !v.pris.length; $('#designer').hidden = v.phase !== 'pointe' || !v.attendus.includes(v.moi); $('#designer').disabled = choisis.length !== Moteur.aPointer(v); $('#bilan').hidden = v.phase !== 'fin';
  message(); lien();
}
function message() {
  let t; const k = Moteur.aPointer(v);
  if (v.phase === 'fin') t = v.fin.gagne ? 'Gagné !' : v.fin.erreur ? 'Perdu…' : 'Manche terminée.';
  else if (v.phase === 'vote') t = v.main.ok.includes(v.moi) ? 'On attend la réponse…' : 'À toi de répondre.';
  else if (v.phase === 'pointe') t = !v.attendus.includes(v.moi) ? 'On attend ' + liste(v.attendus.map(nom)) + '…' : v.n === 3 ? 'Désigne l’image de chacun des deux autres.' : k === 2 ? `Désigne les deux images de ${nom(1 - v.moi)}.` : `Désigne l’image de ${nom(1 - v.moi)}.`;
  else if (Moteur.auTour(v, v.moi)) t = !v.pris.length && p.ia ? 'À toi de commencer, avec une image du haut.' : !v.pris.length ? 'Le premier prêt commence, avec une image du haut.' : Moteur.debut(v) ? 'Le premier prêt continue, avec une image du haut.' : v.ordre.length < v.n ? 'À toi : prends un indice.' : 'À toi : prends un indice.';
  else t = v.ordre.length < v.n ? 'Au tour des autres…' : nom(v.ordre[v.pris.length % v.n]) + ' cherche un indice…';
  if (v.phase === 'jeu' && v.refus !== undefined && v.refus !== null && v.leves.length) t = (v.refus === v.moi ? 'Tu préfères' : nom(v.refus) + ' préfère') + ' continuer. ' + t;
  $('#message').textContent = t;
}
function lien() {
  let t = ''; if (p && v) { if (!hote() && !Liaison.relie('hote')) t = 'Liaison coupée. On réessaie…'; else { const a = noms.map((_, i) => i).filter(i => i !== v.moi && lies[i] === false); if (a.length) t = liste(a.map(nom)) + (a.length > 1 ? ' sont partis' : ' est parti') + ' un instant. La partie est gardée.'; } } $('#lien').textContent = t; $('#lien').hidden = !t;
}
const peut = c => v && Liaison && Moteur.auTour(v, v.moi) && !v.miens.includes(c) && Moteur.reste(v, Moteur.debut(v) ? v.cote : [...v.cote, ...v.grille]).includes(c);
function regarder(c) {
  ouverte = c; const x = v.pris.find(x => x.c === c), ok = peut(c) && (hote() || Liaison.relie('hote')); $('#image .grande').innerHTML = img(c); $('#image h2').textContent = titre(c); $('#image h2').hidden = !legendes; $('#prendre').hidden = !ok;
  $('#image p').textContent = x ? `Indice n° ${v.pris.filter(y => y.j === x.j).indexOf(x) + 1} ${x.j === v.moi ? 'que tu as donné' : 'donné par ' + nom(x.j)}.` : v.miens.includes(c) ? 'C’est ton image secrète : fais-la deviner.' : ok ? (v.cote.includes(c) ? 'Image du haut : sans risque.' : 'Attention : si c’est une image secrète, la partie est perdue.') : Moteur.auTour(v, v.moi) && Moteur.debut(v) ? 'Pour commencer, prends une image de la rangée du haut.' : '';
  $('#image p').hidden = !$('#image p').textContent; if (!$('#image').open) $('#image').showModal();
}
function montrer(x) { const a = ++annonce, e = $('#annonce'); if ($('#image').open) $('#image').close(); e.innerHTML = `<div><b>Indice de ${nom(x.j)}</b><span class="grande">${img(x.c)}</span>${legendes ? `<b>${titre(x.c)}</b>` : ''}</div>`; e.hidden = false; bruit(620); if (navigator.vibrate) try { navigator.vibrate(40); } catch {} setTimeout(() => { if (a === annonce) e.hidden = true; }, 2100); }
$('#annonce').addEventListener('click', () => { $('#annonce').hidden = true; });

function bareme(n) { return n < 13 ? 'Vous avez encore du mal à vous comprendre.' : n < 22 ? 'De bonnes intuitions, à affiner.' : n < 31 ? 'Bravo, vous vous comprenez vraiment bien !' : n < 40 ? 'Superbe, des maîtres de la déduction !' : 'Génial ! Vous lisez dans les pensées. Essayez le mode Mycroft.'; }
function fin() {
  const f = v.fin, r = Moteur.rapide(v.mode), der = r && v.manche === Moteur.MANCHES;
  $('#fin h2').textContent = f.erreur ? 'Perdu…' : f.gagne ? 'Gagné !' : f.gain ? 'À moitié trouvé' : 'Raté…';
  let t = f.erreur ? `${f.erreur.j === v.moi ? 'Tu as' : nom(f.erreur.j) + ' a'} pris ${f.erreur.a === v.moi ? 'ton image secrète' : 'l’image secrète de ' + nom(f.erreur.a)}.` : f.juste ? `${pl(f.juste.filter(Boolean).length, 'joueur')} sur ${v.n} ${f.juste.filter(Boolean).length > 1 ? 'ont' : 'a'} tout trouvé.` : 'Il ne reste que vos images secrètes.';
  if (r) t += ` ${pl(f.gain, 'point')} pour cette manche, ${v.points} au total.` + (der ? ' ' + bareme(v.points) : ''); $('#fin p').textContent = t;
  $('#debrief').innerHTML = v.secrets.map((l, j) => `<section><b>${j === v.moi ? 'Ton dossier' : 'Dossier de ' + nom(j)}</b><div class="secrets">${l.map(c => `<span>${img(c)}</span>`).join('')}</div><div class="indices">${v.pris.filter(x => x.j === j).map(x => `<span>${img(x.c)}</span>`).join('')}</div>${p.ia && j === 1 ? idees(l) : ''}</section>`).join('');
  $('#encore').textContent = r && !der ? 'Manche suivante' : 'Nouvelle partie'; $('#mode-fin').hidden = !hote() || (r && !der); if (!$('#fin').open) { $('#fin').showModal(); $('#fin').scrollTop = 0; } bruit(f.gagne ? 880 : 220, .4);
}
function idees(l) { // après la partie, le robot explique ses indices
  const n = SERIES[serie].noms, d = v.pris.filter(x => x.j === 1 && !v.secrets[0].includes(x.c)); if (!d.length) return '';
  return '<ul class="petit"><li><b>À quoi il pensait</b></li>' + d.map(x => { const s = l.slice().sort((a, b) => Robot.lien(n[b], n[x.c]) - Robot.lien(n[a], n[x.c]))[0], t = Robot.pourquoi(n[x.c], n[s]); return `<li>${titre(x.c)} : ${t || 'rien de proche, juste sans risque'}</li>`; }).join('') + '</ul>';
}
let audio = null, son = lire('son', true);
function bruit(h, d = .12) { if (!son) return; try { audio ??= new AudioContext(); if (audio.state === 'suspended') audio.resume(); const t = audio.currentTime, o = audio.createOscillator(), g = audio.createGain(); o.type = 'triangle'; o.frequency.value = h; g.gain.setValueAtTime(.2, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + d); } catch {} }

/* ——— écrans ——— */
const note = t => { $('#note').textContent = t; };
function attente() {
  const h = hote(); $('#code').textContent = p.code; $('#attente h2').textContent = h ? (p.n === 3 ? 'Invite tes deux amis' : 'Invite ton ami') : 'On rejoint la partie'; $('#partager').hidden = !h;
  const la = noms.slice(1).map((x, i) => x || 'Joueur ' + (i + 2)); $('#attente-etat').textContent = etat === 'reseau' ? 'Pas de connexion au service de mise en relation. On réessaie…'
    : h ? (la.length ? liste(la) + (la.length > 1 ? ' sont là. ' : ' est là. Encore un joueur ! ') : '') + 'Envoie le lien ou dicte ce code, puis reviens ici : la partie démarre dès que tout le monde est là.'
    : etat === 'relie' ? 'C’est bon, tu es dans la partie. On attend le dernier joueur…' : etat === 'absent' ? 'Personne pour l’instant. Vérifie le code, et demande à ton ami de garder le jeu ouvert à l’écran.' : 'Liaison avec ton ami…';
}
function creer(n, mode, osee) { p = { role: 'hote', n, mode, osee, serie: maSerie(), sieges: [{ jeton, nom: sain(lire('nom', '')) }], jeu: null }; v = null; noms = []; etat = 'attente'; p.code = Liaison.creer(jeton); sauver(); ecran('attente'); attente(); }
function rejoindre(c) { const r = lire('partie'); if (r?.code === c) return reprendre(); p = { role: 'invite', code: c }; v = null; noms = []; etat = 'liaison'; ecran('attente'); attente(); Liaison.reprendre({ role: 'invite', code: c, jeton }); }
const maSerie = () => connue(lire('serie', 'aquarelles'));
function montrerSerie(s) { serie = s; document.body.dataset.serie = s; }
function reprendre() { p = lire('partie'); if (!p) return; v = null; noms = []; finVue = ''; etat = 'liaison'; if (hote()) p.sieges[0].nom = sain(lire('nom', '')); if (p.ia) return diffuser(); ecran('attente'); attente(); Liaison.reprendre({ role: p.role, code: p.code, jeton }); }
function creerRobot(mode, osee) { p = { role: 'hote', ia: true, n: 2, mode, osee, serie: maSerie(), sieges: [{ jeton, nom: sain(lire('nom', '')) }, { jeton: 'robot', nom: 'Robot' }] }; v = null; noms = []; finVue = ''; p.jeu = Moteur.nouvelle({ ...osees(), n: 2, mode, total: total(), vues: dejaVues() }); diffuser(); }
function quitter() { clearTimeout(pensee); Liaison.arreter(); p = v = null; annonce++; $('#annonce').hidden = true; for (const d of document.querySelectorAll('dialog[open]')) d.close(); note(''); ecran('accueil'); }

let nouveauMode = false, seul = false; // le même écran sert à créer une partie, à jouer avec le robot et à changer de mode
function reglages(change, robot = false) { nouveauMode = change; seul = robot; $('#nb').hidden = change || seul; $('#valider').textContent = change || seul ? 'Commencer' : 'Obtenir le code'; $('#reglages h2').textContent = change ? 'Changer de mode' : seul ? 'Jouer avec un robot' : 'Nouvelle partie'; $('#osees').hidden = !SERIES[change ? connue(p.serie) : maSerie()].adultes?.length; $('#osee').checked = change && !!p.osee; filtrer(); $('#reglages').showModal(); }
const nbJoueurs = () => nouveauMode ? p.n : seul ? 2 : +$('#reglages [name=n]:checked').value;
function filtrer() { const trois = nbJoueurs() === 3; for (const i of document.querySelectorAll('[name=mode]')) { i.disabled = trois && i.value.startsWith('mycroft'); if (i.disabled && i.checked) $('[name=mode][value=watson]').checked = true; } }
$('#modes').innerHTML = Object.entries(MODES).map(([k, [t, d]], i) => `<label class="option"><input type="radio" name="mode" value="${k}"${i ? '' : ' checked'}><span><b>${t}</b>${d}</span></label>`).join('');
$('#reglages').addEventListener('change', filtrer);
$('#reglages form').addEventListener('submit', e => {
  e.preventDefault(); const mode = $('[name=mode]:checked').value, osee = !$('#osees').hidden && $('#osee').checked; $('#reglages').close();
  if (nouveauMode) { p.mode = mode; p.osee = osee; p.jeu = Moteur.nouvelle({ ...osees(), n: p.n, mode, total: total(), vues: p.jeu.vues }); diffuser(); } else if (seul) creerRobot(mode, osee); else creer(nbJoueurs(), mode, osee);
});

const FAIRE = {
  creer: () => reglages(false), robot: () => reglages(false, true), legendes: () => { nommer(!legendes); $('#menu').close(); }, mode() { $('#fin').close(); reglages(true); }, reprendre, quitter,
  regles() { $('#menu').close(); $('#regles').showModal(); $('#regles').scrollTop = 0; }, menu() { $('#son').textContent = son ? 'Couper le son' : 'Remettre le son'; $('#legendes').textContent = legendes ? 'Masquer les noms' : 'Afficher les noms'; $('#menu').showModal(); }, fermer(b) { b.closest('dialog').close(); },
  son() { son = !son; garder('son', son); $('#son').textContent = son ? 'Couper le son' : 'Remettre le son'; bruit(620); },
  prendre() { const c = ouverte; $('#image').close(); if (peut(c)) jouer({ a: 'prend', c, t: v.pris.length }); },
  lever() { jouer({ a: 'leve' }); }, oui() { jouer({ a: 'repond', oui: true }); }, non() { jouer({ a: 'repond', oui: false }); },
  designer() { jouer({ a: 'pointe', l: choisis }); }, encore() { jouer({ a: 'encore' }); }, bilan: () => fin(),
  async partager(b) {
    const url = location.origin + location.pathname + '#' + p.code;
    try { if (navigator.share) return await navigator.share({ title: 'Sans un mot', text: 'Viens jouer avec moi, code ' + p.code, url }); } catch (e) { if (e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(url); b.textContent = 'Lien copié'; setTimeout(() => { b.textContent = 'Envoyer le lien'; }, 2000); } catch { $('#attente-etat').textContent = url; }
  }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (b) FAIRE[b.dataset.do](b); else if (e.target.matches('dialog:not(#vote)')) e.target.close(); });
$('#vote').addEventListener('cancel', e => e.preventDefault());
$('#table').addEventListener('click', e => {
  const b = e.target.closest('[data-c]'); if (!b || !v) return; const c = +b.dataset.c;
  if (v.phase === 'pointe' && v.attendus.includes(v.moi) && v.grille.includes(c) && !v.pris.some(x => x.c === c)) { if (v.miens.includes(c)) return; const max = Moteur.aPointer(v); choisis = choisis.includes(c) ? choisis.filter(x => x !== c) : max === 1 ? [c] : choisis.length < max ? [...choisis, c] : choisis; return dessiner(); }
  regarder(c);
});
$('#nom').value = lire('nom', ''); $('#nom').addEventListener('input', e => garder('nom', sain(e.target.value)));
$('#joindre').addEventListener('submit', e => { e.preventDefault(); const c = $('#saisie').value.toUpperCase().replace(/[^A-Z0-9]/g, ''); $('#saisie').blur(); c.length === 4 ? rejoindre(c) : note('Le code compte 4 lettres ou chiffres.'); });
function invitation() { const c = location.hash.slice(1).toUpperCase(); if (!/^[A-Z0-9]{4}$/.test(c)) return; history.replaceState(null, '', location.pathname + location.search); if (p) quitter(); $('#saisie').value = c; note('On t’invite ! Écris ton prénom, puis touche « Rejoindre ».'); }
function nommer(o) { legendes = o; garder('legendes', o); document.body.classList.toggle('legendes', o); $('#avec-noms').checked = o; if (v) dessiner(); }
$('#avec-noms').addEventListener('change', e => nommer(e.target.checked)); nommer(legendes);
addEventListener('hashchange', invitation); ecran('accueil'); invitation();
// Les images d'une série sont chargées dès l'accueil et gardées en mémoire : aucune carte ne s'affiche vide.
const reserve = {}, charger = s => reserve[s] ??= SERIES[s].noms.map((_, i) => { if (SERIES[s].retirees?.includes(i)) return null; const e = new Image(); e.src = `${SERIES[s].dossier}${i}.webp`; return e; });
const pretes = l => { const r = charger(serie); return Promise.all(l.map(c => r[c]?.decode().catch(() => {}))); };
$('#series').innerHTML = Object.entries(SERIES).map(([k, s]) => `<label data-s="${k}"><input type="radio" name="serie" value="${k}"${k === maSerie() ? ' checked' : ''}><span>${(k === 'aquarelles' ? [2, 3, 8] : [168, 0, 50]).map(c => `<img src="${s.dossier}${c}.webp" alt="">`).join('')}</span><b>${s.nom}</b></label>`).join('');
$('#series').addEventListener('change', e => { garder('serie', e.target.value); charger(maSerie()); eventail(); });
function eventail() { const s = maSerie(); montrerSerie(s); document.querySelectorAll('.eventail img').forEach((e, i) => { e.src = SERIES[s].dossier + (s === 'aquarelles' ? [2, 3, 8] : [108, 0, 50])[i] + '.webp'; }); }
eventail(); charger(maSerie());
/* Pas de zoom : Safari ignore le réglage de la page, on y bloque aussi le geste à deux doigts. */
for (const g of ['gesturestart', 'gesturechange']) document.addEventListener(g, e => e.preventDefault(), { passive: false });
document.addEventListener('touchmove', e => { if (e.touches.length > 1 && e.cancelable) e.preventDefault(); }, { passive: false });
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
}
