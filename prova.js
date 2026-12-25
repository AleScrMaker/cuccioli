// Solo con ?prova nell'indirizzo: tre amici finti al posto della piazza vera, per vedere come funziona.
(function () {
  if (!new URLSearchParams(location.search).has('prova')) return;
  const caso = l => l[Math.floor(Math.random() * l.length)], poi = (f, ms) => setTimeout(f, ms);
  const base = (nome, specie, fase, colore) => ({ nome, specie, fase, colore, dove: caso(['casa', 'parco', 'vacanza']) });
  const amici = [['finto-luna', base('Luna', 'unicorno', 'fiore', '')], ['finto-pino', base('Pino', 'topo', 'ragazzo', 'miele')], ['finto-zoe', base('Zoe', 'drago', 'bambino', 'verde')]]
    .map(([id, o]) => ({ id, o, p: null }));
  // Il pupazzo di prova vive solo in questa pagina
  let neve = { g: { fintaaaa: { nome: 'Luna', n: 9 }, fintobbb: { nome: 'Pino', n: 8 } } };
  window.Rete.pupazzo = { leggi: async () => JSON.parse(JSON.stringify(neve)), scrivi: async (sett, d) => { neve = d; } };
  window.Rete.piazza = () => {
    const presenze = [], messaggi = [];
    let io = {};
    const avvisa = () => presenze.forEach(f => f());
    const di = (a, v) => messaggi.forEach(f => f({ ...v, da: a.id }));
    const entra = a => { a.p = { ...a.o, x: 16 + Math.random() * 96, m: 'felice', i: {}, c: a.o.colore, w: 0, g: null }; a.o.dove = 'piazza'; avvisa(); };
    const combatti = (a, v) => {
      let punti = 0;
      const bersagli = v.chi.filter(x => x !== a.id);
      for (let t = 4200 + Math.random() * 1500; t < 27000; t += 2200 + Math.random() * 1500) poi(() => { const b = caso(bersagli); di(a, { k: 'lancio', id: v.id, a: b }); if (b !== 'io') poi(() => { if (Math.random() < .6) { punti++; di(amici.find(x => x.id === b), { k: 'preso', id: v.id, a: a.id }); di(a, { k: 'punti', id: v.id, v: punti }); } }, 900); }, t);
      a.combatte = v.id; a.preso = () => { punti++; };
      poi(() => di(a, { k: 'fine', id: v.id, v: punti, t: 0 }), 28800);
    };
    const gioca = (a, v) => {
      if (v.gioco === 'palle') return combatti(a, v);
      let punti = 0;
      const n = v.gioco === 'coppie' ? 5 : 11, passo = v.gioco === 'coppie' ? 5500 : 1700;
      for (let i = 1; i <= n; i++) poi(() => { if (Math.random() < .75) { punti++; di(a, { k: 'punti', id: v.id, v: punti }); } }, 3500 + i * passo);
      poi(() => di(a, { k: 'fine', id: v.id, v: punti, t: v.gioco === 'coppie' ? n * passo : 0 }), 3500 + (n + 1) * passo);
    };
    setInterval(() => { const a = caso(amici); if (a.p) { a.p.x = 16 + Math.random() * 96; if (Math.random() < .35) di(a, { k: 'frase', f: caso(['ciao', 'carino', 'giochiamo', 'evviva']) }); avvisa(); } }, 4000);
    return {
      io: 'io',
      collegata: () => true,
      caduta: () => false,
      peers: () => [{ peer: 'io', sameTab: true, kind: 'viewer', presence: io }, ...amici.map(a => ({ peer: a.id, sameTab: false, kind: 'viewer', presence: { o: a.o, p: a.p } }))],
      onPeers: f => { presenze.push(f); poi(avvisa, 50); },
      onMessaggio: f => messaggi.push(f),
      async presence(v) { io = v; avvisa(); },
      manda(v) {
        amici.forEach((a, i) => {
          if (v.k === 'invito' && (!v.a || v.a === a.id) && !a.p) poi(() => { di(a, { k: 'risposta', a: 'io', si: true }); entra(a); }, 900 + i * 900);
          if (v.k === 'proposta' && a.p) poi(() => di(a, { k: 'entro', id: v.id }), 700 + i * 500);
          if (v.k === 'lancio' && v.a === a.id) poi(() => di(a, Math.random() < .65 ? { k: 'preso', id: v.id, a: 'io' } : { k: 'giu', id: v.id }), 850);
          if (v.k === 'preso' && v.a === a.id && a.preso) a.preso();
          if (v.k === 'via' && v.chi.includes(a.id)) gioca(a, v);
          if (v.k === 'frase' && a.p && i === 0) poi(() => di(a, { k: 'frase', f: { ciao: 'ciao', stai: 'bene', giochiamo: 'arrivo', notte: 'notte' }[v.f] || 'evviva' }), 1300);
        });
      }
    };
  };
})();
