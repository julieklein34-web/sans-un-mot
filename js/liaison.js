/* Relie 2 ou 3 téléphones directement (WebRTC) : les invités parlent au créateur, jamais entre eux.
   PeerJS ne sert qu'à la mise en relation, grâce au code. Un téléphone en veille perd la liaison : on réessaie sans fin. */
const Liaison = (() => {
  const PREFIXE = 'sans-un-mot-', ALPHA = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  let peer = null, role = null, code = '', jeton = '', neuf = false, session = 0, minuteur = 0, cache = 0;
  const liens = new Map(); // jeton de l'autre téléphone → { c, entendu } ; chez l'invité, un seul : 'hote'
  const L = { surEtat() {}, surMessage() {}, surCode() {}, surLiens() {}, accepter: () => true };
  const hasard = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), v => ALPHA[v % ALPHA.length]).join('');
  const lib = () => window.Peer ? Promise.resolve() : new Promise((ok, non) => { const e = document.createElement('script'); e.src = 'js/peerjs.min.js'; e.onload = ok; e.onerror = () => { e.remove(); non(); }; document.head.append(e); });
  const dire = (c, m) => { if (c.open) try { c.send(JSON.stringify(m)); } catch {} };
  L.envoyer = (t, m) => { const l = liens.get(t); if (l) dire(l.c, m); };
  L.relie = t => liens.has(t);

  function fermer() { clearTimeout(minuteur); const p = peer; peer = null; for (const l of liens.values()) l.c.close(); liens.clear(); if (p) p.destroy(); }
  const plusTard = ms => { const my = session; clearTimeout(minuteur); minuteur = setTimeout(() => { if (my === session && !liens.size) lancer(); }, ms); };

  async function lancer() {
    const my = ++session; fermer(); L.surLiens(); L.surEtat(role === 'hote' ? 'attente' : 'liaison');
    try { await lib(); } catch { if (my === session) { L.surEtat('reseau'); plusTard(4000); } return; }
    if (my !== session) return;
    const opts = { debug: 0, token: jeton, ...window.PEER_OPTS }, p = peer = role === 'hote' ? new Peer(PREFIXE + code, opts) : new Peer(opts), actuel = () => my === session && peer === p;
    p.on('error', e => {
      if (!actuel()) return;
      if (e.type === 'browser-incompatible') return L.surEtat('incompatible');
      if (e.type === 'unavailable-id') { if (neuf) { code = hasard(4); L.surCode(code); return lancer(); } return plusTard(3000); }
      if (liens.size) return;
      if (e.type === 'peer-unavailable') L.surEtat('absent'); else if (e.type !== 'webrtc') L.surEtat('reseau');
      if (role === 'invite' || e.type !== 'webrtc') plusTard(3000);
    });
    p.on('open', () => {
      if (!actuel()) return; neuf = false; if (role === 'hote') return L.surEtat('attente');
      const c = p.connect(PREFIXE + code, { reliable: true, serialization: 'raw', metadata: { jeton } }); c.on('open', () => { if (actuel()) brancher('hote', c); }); plusTard(9000);
    });
    p.on('disconnected', () => { if (role === 'hote' && actuel()) setTimeout(() => { if (actuel() && !p.destroyed && p.disconnected) p.reconnect(); }, 1500); });
    p.on('connection', c => c.on('open', () => {
      if (!actuel()) return c.close(); const t = String(c.metadata?.jeton || '');
      if (!t || !L.accepter(t)) { dire(c, { m: 'complet' }); return setTimeout(() => c.close(), 800); }
      const vieux = liens.get(t); liens.delete(t); if (vieux) vieux.c.close(); brancher(t, c);
    }));
    if (role === 'invite') plusTard(12000);
  }
  function brancher(t, c) {
    if (role === 'invite') clearTimeout(minuteur); const l = { c, entendu: Date.now() }; liens.set(t, l);
    c.on('data', d => {
      if (liens.get(t) !== l) return; let m; try { m = JSON.parse(d); } catch { return; } if (!m || typeof m !== 'object') return; l.entendu = Date.now();
      if (m.m === 'complet') { L.arreter(); return L.surEtat('complet'); } if (m.m !== 'coucou') L.surMessage(t, m);
    });
    const fin = () => { if (liens.get(t) === l) perdu(t); }; c.on('close', fin); c.on('error', fin); L.surEtat('relie'); L.surLiens(t);
  }
  function perdu(t) { const l = liens.get(t); liens.delete(t); if (l) l.c.close(); L.surLiens(); if (role === 'invite') { L.surEtat('liaison'); plusTard(500); } else if (!peer || peer.destroyed) lancer(); }

  L.creer = j => { role = 'hote'; jeton = j; neuf = true; code = hasard(4); lancer(); return code; };
  L.reprendre = o => { ({ role, code, jeton } = o); neuf = false; lancer(); };
  L.arreter = () => { session++; role = null; fermer(); };
  L.hasard = hasard;
  setInterval(() => { for (const [t, l] of [...liens]) { dire(l.c, { m: 'coucou' }); if (Date.now() - l.entendu > 8000) perdu(t); } }, 2000);
  document.addEventListener('visibilitychange', () => { // au retour de veille, les anciennes liaisons sont souvent mortes sans le dire
    if (document.hidden) { cache = Date.now(); return; } if (!role) return; for (const l of liens.values()) l.entendu = Date.now();
    if (!liens.size || Date.now() - cache > 15000) lancer();
  });
  addEventListener('online', () => { if (role && !liens.size) lancer(); });
  return L;
})();
