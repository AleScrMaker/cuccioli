// Regole del gioco, senza grafica né accesso al browser: si riusano così come sono nell'app.
(function (root) {
  const clamp = v => Math.max(0, Math.min(100, v));
  const NEEDS = ['fame', 'gioia', 'energia', 'pulizia'];
  const H = 60; // minuti

  // Variazione all'ora, da sveglio e nel sonno
  const RATE = {
    sveglio: { fame: -8, gioia: -7, energia: -6, pulizia: -4 },
    dorme: { fame: -4, gioia: -2, energia: 14, pulizia: -2 }
  };
  const AGE = { bambino: 24 * H, adulto: 72 * H };

  const SPECIE = { gatto: 'Gatto', cane: 'Cane', drago: 'Drago', germoglio: 'Germoglio' };

  // Ogni specie ha un piatto preferito, che dà più gioia
  const CIBI = {
    pappa: { nome: 'Pappa', fame: 32, gioia: 0, salute: 0, pulizia: -3 },
    carota: { nome: 'Carota', fame: 18, gioia: 0, salute: 8, pulizia: -1 },
    dolce: { nome: 'Dolcetto', fame: 10, gioia: 14, salute: -3, pulizia: -6 }
  };
  const PREFERITO = { gatto: 'pappa', cane: 'pappa', drago: 'dolce', germoglio: 'carota' };

  // Stagione e momento del giorno servono solo alla grafica: non toccano mai i bisogni.
  function season(d) {
    const n = (d.getMonth() + 1) * 100 + d.getDate();
    return n < 320 || n >= 1221 ? 'inverno' : n < 621 ? 'primavera' : n < 923 ? 'estate' : 'autunno';
  }
  function daypart(d, stagione) {
    const h = d.getHours(), [alba, sera] = { inverno: [7, 16], primavera: [6, 18], estate: [5, 20], autunno: [6, 17] }[stagione];
    return h < alba || h >= sera + 2 ? 'notte' : h < alba + 1 || h >= sera ? 'tramonto' : 'giorno';
  }

  // Meteo a sorpresa per chi non dà la posizione: cambia ogni 3 ore, è adatto alla stagione
  // ed è uguale per tutti nello stesso momento. I numeri sono probabilità su 100.
  const CLIMA = {
    inverno: { sereno: 25, nuvole: 25, pioggia: 15, neve: 20, nebbia: 15 },
    primavera: { sereno: 40, nuvole: 25, pioggia: 25, temporale: 10 },
    estate: { sereno: 65, nuvole: 15, pioggia: 5, temporale: 15 },
    autunno: { sereno: 25, nuvole: 25, pioggia: 25, temporale: 5, nebbia: 20 }
  };
  function surpriseWeather(d, stagione) {
    let n = (d.getFullYear() * 400 + d.getMonth() * 32 + d.getDate()) * 8 + Math.floor(d.getHours() / 3);
    n = Math.imul(n ^ (n >>> 15), 0x2c1b3c6d); n = Math.imul(n ^ (n >>> 12), 0x297a2d39); n = (n ^ (n >>> 15)) >>> 0;
    let r = n % 100;
    for (const [k, p] of Object.entries(CLIMA[stagione])) { if (r < p) return k; r -= p; }
  }

  function create() {
    return { v: 1, nome: '', specie: 'gatto', fase: 'uovo', crepe: 0, eta: 0, fame: 70, gioia: 70, energia: 85,
      pulizia: 90, salute: 100, dorme: false, bisogni: 0, prossimo: 4 * H, cura: 70, stelle: 0, record: 0, conta: {}, badge: [], album: [] };
  }

  const adulto = s => s.fase === 'fiore' || s.fase === 'cactus';
  const BADGE = [
    { id: 'nascita', nome: 'Benvenuto', come: 'Fai nascere un cucciolo', ok: s => s.fase !== 'uovo' },
    { id: 'pasti', nome: 'Buona forchetta', come: 'Dai 10 pasti', ok: s => s.conta.mangia >= 10 },
    { id: 'pulito', nome: 'Casa splendente', come: 'Pulisci 5 volte', ok: s => s.conta.pulisci >= 5 },
    { id: 'nanna', nome: 'Sogni d’oro', come: 'Mettilo a letto 3 volte', ok: s => s.conta.nanna >= 3 },
    { id: 'gioco', nome: 'Acchiappastelle', come: 'Prendi 12 stelle in una partita', ok: s => s.record >= 12 },
    { id: 'medico', nome: 'Pronto soccorso', come: 'Curalo quando sta male', ok: s => s.conta.cura >= 1 },
    { id: 'saluto', nome: 'Primo incontro', come: 'Saluta qualcuno in piazza', ok: s => s.conta.saluta >= 1 },
    { id: 'dono', nome: 'Cuore grande', come: 'Regala 5 stelle', ok: s => s.conta.dona >= 5 },
    { id: 'album', nome: 'Collezionista', come: 'Riempi 4 caselle dell’album', ok: s => s.album.length >= 4 },
    { id: 'grande', nome: 'Tutto cresciuto', come: 'Accompagnalo all’età adulta', ok: adulto }
  ];
  // Restituisce lo stato aggiornato e i badge appena guadagnati
  function award(s) {
    const forma = `${s.specie}-${s.fase}`;
    if (adulto(s) && !s.album.includes(forma)) s = { ...s, album: [...s.album, forma] };
    const nuovi = BADGE.filter(b => !s.badge.includes(b.id) && b.ok(s));
    return nuovi.length ? [{ ...s, badge: [...s.badge, ...nuovi.map(b => b.id)] }, nuovi] : [s, nuovi];
  }
  // Un nuovo uovo riparte da zero, ma i badge restano al giocatore
  const restart = s => ({ ...create(), conta: s.conta, badge: s.badge, record: s.record, stelle: s.stelle, album: s.album, specie: s.specie });

  function step(s, m) {
    const r = RATE[s.dorme ? 'dorme' : 'sveglio'], h = m / H;
    for (const k of NEEDS) s[k] = clamp(s[k] + r[k] * h);
    s.pulizia = clamp(s.pulizia - s.bisogni * 4 * h);
    s.eta += m;
    s.prossimo -= m;
    if (s.prossimo <= 0) { s.bisogni = Math.min(3, s.bisogni + 1); s.prossimo = 5 * H; }
    const trascurati = NEEDS.filter(k => s[k] < 15).length;
    s.salute = clamp(s.salute + (trascurati ? -3 * trascurati : 3) * h);
    const media = NEEDS.reduce((a, k) => a + s[k], 0) / 4;
    s.cura += (media - s.cura) * Math.min(1, h / 24);
    if (s.dorme && s.energia >= 100) s.dorme = false;
    if (!s.dorme && s.energia <= 0) s.dorme = true;
    if (s.fase === 'neonato' && s.eta >= AGE.bambino) s.fase = 'bambino';
    if (s.fase === 'bambino' && s.eta >= AGE.adulto) s.fase = s.cura >= 50 ? 'fiore' : 'cactus';
  }

  // Fa passare i minuti indicati. Un'assenza conta al massimo tre giorni.
  function advance(state, minutes) {
    const s = { ...state };
    if (s.fase === 'uovo') return s;
    let left = Math.max(0, Math.min(minutes, 72 * H));
    while (left > 0) { const m = Math.min(5, left); step(s, m); left -= m; }
    return s;
  }

  // Ogni azione restituisce [nuovo stato, messaggio, riuscita]
  function act(state, what, value) {
    const s = { ...state, conta: { ...state.conta } };
    const segna = k => { s.conta[k] = (s.conta[k] || 0) + 1; };
    const n = s.nome || 'Il cucciolo';
    if (what === 'scegli') {
      if (s.fase !== 'uovo' || !SPECIE[value]) return [s, '', false];
      s.specie = value;
      return [s, `${SPECIE[value]}: tocca l’uovo per farlo nascere.`, true];
    }
    if (what === 'tocca') {
      if (s.fase !== 'uovo') return [s, '', false];
      s.crepe++;
      if (s.crepe >= 5) { s.fase = 'neonato'; return [s, 'È nato!', true]; }
      return [s, s.crepe < 3 ? 'Qualcosa si muove…' : 'Ci siamo quasi!', true];
    }
    if (s.fase === 'uovo') return [s, 'Prima fai schiudere l’uovo.', false];
    if (what === 'dormi') {
      if (!s.dorme && s.energia > 90) return [s, `${n} non ha sonno.`, false];
      s.dorme = !s.dorme;
      if (s.dorme) segna('nanna');
      return [s, s.dorme ? `Buonanotte, ${n}.` : `${n} si è svegliato.`, true];
    }
    if (what === 'pulisci') {
      if (!s.bisogni && s.pulizia > 90) return [s, 'È già tutto pulito.', false];
      s.bisogni = 0; s.pulizia = 100; segna('pulisci');
      return [s, 'Tutto splende.', true];
    }
    if (what === 'cura') {
      if (s.salute >= 70) return [s, `${n} sta bene, non serve curarlo.`, false];
      s.salute = clamp(s.salute + 40); s.gioia = clamp(s.gioia - 8); segna('cura');
      return [s, 'Germi spariti: ora sta meglio.', true];
    }
    if (what === 'ricevi') {
      s.stelle++; s.gioia = clamp(s.gioia + 12);
      return [s, `${value} ti ha regalato una stella!`, true];
    }
    if (s.dorme) return [s, `Shh, ${n} sta dormendo.`, false];
    if (what === 'mangia') {
      if (s.fame > 92) return [s, `${n} è sazio.`, false];
      const c = CIBI[value] || CIBI.pappa, ama = PREFERITO[s.specie] === value;
      for (const k of ['fame', 'gioia', 'salute', 'pulizia']) s[k] = clamp(s[k] + c[k]);
      if (ama) s.gioia = clamp(s.gioia + 10);
      segna('mangia');
      return [s, ama ? 'Gnam! È il suo piatto preferito.' : 'Gnam!', true];
    }
    if (what === 'puoGiocare') {
      if (s.energia < 12) return [s, `${n} è troppo stanco per giocare.`, false];
      return [s, '', true];
    }
    if (what === 'giocato') {
      const best = value > s.record;
      s.gioia = clamp(s.gioia + 10 + value * 4); s.energia = clamp(s.energia - 10); s.fame = clamp(s.fame - 4);
      s.stelle += value; s.record = Math.max(s.record, value);
      return [s, `${value} ${value === 1 ? 'stella presa' : 'stelle prese'}${best ? ': nuovo record!' : '.'}`, true];
    }
    if (what === 'saluta') {
      s.gioia = clamp(s.gioia + 3); segna('saluta');
      return [s, 'Ciao ciao!', true];
    }
    if (what === 'dona') {
      if (s.stelle < 1) return [s, 'Non hai stelle: vincile giocando.', false];
      s.stelle--; s.gioia = clamp(s.gioia + 5); segna('dona');
      return [s, `Hai regalato una stella a ${value}.`, true];
    }
    return [s, '', false];
  }

  function mood(s) {
    if (s.fase === 'uovo') return 'uovo';
    if (s.dorme) return 'dorme';
    if (s.salute < 40) return 'malato';
    if (Math.min(s.fame, s.gioia, s.energia, s.pulizia) < 25) return 'triste';
    return s.gioia > 65 ? 'felice' : 'sereno';
  }

  function hint(s) {
    const n = s.nome || 'Il cucciolo';
    if (s.fase === 'uovo') return s.crepe ? 'Continua a toccare l’uovo.' : 'Scegli chi crescere, poi tocca l’uovo.';
    if (s.dorme) return `${n} dorme.`;
    if (s.salute < 40) return `${n} non sta bene: tocca Cura e scaccia i germi.`;
    if (s.fame < 25) return `${n} ha fame.`;
    if (s.energia < 25) return `${n} ha sonno.`;
    if (s.bisogni || s.pulizia < 25) return 'C’è da pulire.';
    if (s.gioia < 40) return `${n} si annoia.`;
    return `${n} sta bene.`;
  }

  const api = { create, restart, season, daypart, surpriseWeather, CLIMA, SPECIE, CIBI, advance, act, award, BADGE, mood, hint, NEEDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Regole = api;
})(typeof self !== 'undefined' ? self : this);
