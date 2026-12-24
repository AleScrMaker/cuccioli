// Solo con ?prova nell'indirizzo e senza Supabase: tre amici finti per vedere come funziona la piazza.
(function () {
  if (window.Rete.attiva || !new URLSearchParams(location.search).has('prova')) return;
  const caso = l => l[Math.floor(Math.random() * l.length)], poi = (f, ms) => setTimeout(f, ms);
  const base = (nome, specie, fase, colore) => ({ nome, specie, fase, colore, dove: caso(['casa', 'parco', 'vacanza']) });
  const amici = [['finto-luna', base('Luna', 'unicorno', 'fiore', '')], ['finto-pino', base('Pino', 'topo', 'ragazzo', 'miele')], ['finto-zoe', base('Zoe', 'drago', 'bambino', 'verde')]]
    .map(([id, o]) => ({ id, o, p: null }));
  window.Rete.piazza = () => {
    const presenze = [], messaggi = [];
    let io = {};
    const avvisa = () => presenze.forEach(f => f());
    const di = (a, v) => messaggi.forEach(f => f({ ...v, da: a.id }));
    const entra = a => { a.p = { ...a.o, x: 16 + Math.random() * 96, m: 'felice', i: {}, c: a.o.colore, w: 0, g: null }; a.o.dove = 'piazza'; avvisa(); };
    const gioca = (a, v) => {
      let punti = 0;
      const n = v.gioco === 'coppie' ? 5 : 11, passo = v.gioco === 'coppie' ? 5500 : 1700;
      for (let i = 1; i <= n; i++) poi(() => { if (Math.random() < .75) { punti++; di(a, { k: 'punti', id: v.id, v: punti }); } }, 3500 + i * passo);
      poi(() => di(a, { k: 'fine', id: v.id, v: punti, t: v.gioco === 'coppie' ? n * passo : 0 }), 3500 + (n + 1) * passo);
    };
    setInterval(() => { const a = caso(amici); if (a.p) { a.p.x = 16 + Math.random() * 96; if (Math.random() < .35) di(a, { k: 'frase', f: caso(['ciao', 'carino', 'giochiamo', 'evviva']) }); avvisa(); } }, 4000);
    return {
      io: 'io',
      peers: () => [{ peer: 'io', sameTab: true, kind: 'viewer', presence: io }, ...amici.map(a => ({ peer: a.id, sameTab: false, kind: 'viewer', presence: { o: a.o, p: a.p } }))],
      onPeers: f => { presenze.push(f); poi(avvisa, 50); },
      onMessaggio: f => messaggi.push(f),
      async presence(v) { io = v; avvisa(); },
      manda(v) {
        amici.forEach((a, i) => {
          if (v.k === 'invito' && (!v.a || v.a === a.id) && !a.p) poi(() => { di(a, { k: 'risposta', a: 'io', si: true }); entra(a); }, 900 + i * 900);
          if (v.k === 'proposta' && a.p) poi(() => di(a, { k: 'entro', id: v.id }), 700 + i * 500);
          if (v.k === 'via' && v.chi.includes(a.id)) gioca(a, v);
          if (v.k === 'frase' && a.p && i === 0) poi(() => di(a, { k: 'frase', f: { ciao: 'ciao', stai: 'bene', giochiamo: 'arrivo', notte: 'notte' }[v.f] || 'evviva' }), 1300);
        });
      }
    };
  };
})();
