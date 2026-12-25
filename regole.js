// Regole del gioco, senza grafica né accesso al browser: si riusano così come sono nell'app.
(function (root) {
  const clamp = v => Math.max(0, Math.min(100, v));
  const NEEDS = ['fame', 'gioia', 'energia', 'pulizia'];
  const H = 60; // minuti

  // Variazione all'ora, da sveglio e nel sonno
  const RATE = {
    sveglio: { fame: -8, gioia: -7, energia: -6, pulizia: -4 },
    dorme: { fame: -4, gioia: -2, energia: 80, pulizia: -2 }
  };
  // Malattie: in media una ogni 48 ore passate a casa, ogni 16 all'aperto. Finché non lo si cura resta malato
  // e sporca più spesso: un bisogno ogni 2 ore invece di 5, e la pulizia cala al doppio della velocità.
  const SALUTE_CASA = 48 * H, ALL_APERTO = 3, SPORCA = { sano: 5 * H, malato: 2 * H };
  // Si cresce solo giocando e accudendo, mai col passare delle ore. Punti necessari per ogni età,
  // con un massimo al giorno: servono almeno 8 giorni di gioco per arrivare adulti.
  const ETA = { neonato: 0, bambino: 10, ragazzo: 35, adulto: 80 }, AL_GIORNO = 10;
  const VALE = { giochi: 2, insieme: 1, mangia: 1, pulisci: 1, nanna: 1, cura: 1, coccole: .1 };
  const giornoDi = d => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;

  const SPECIE = { gatto: 'Gatto', cane: 'Cane', drago: 'Drago', germoglio: 'Germoglio',
    unicorno: 'Unicorno', fenice: 'Fenice', fantasmino: 'Fantasmino', yeti: 'Yeti', tartaruga: 'Tartaruga', topo: 'Topo', renna: 'Renna', coniglio: 'Coniglio' };
  // Personaggi delle feste: si scelgono solo nel periodo della loro festa, poi chi li ha li tiene
  const SPECIALI = { renna: 'natale', coniglio: 'pasqua', fantasmino: 'halloween' };
  const aperte = () => holidays(new Date()).map(f => f.id);
  const libera = (specie, feste = aperte()) => Object.hasOwn(SPECIE, specie) && (!SPECIALI[specie] || feste.includes(SPECIALI[specie]));
  // Colore del manto: si sceglie prima della nascita. Vuoto = quello naturale della specie.
  const COLORI = { '': 'Naturale', bianco: 'Bianco', grigio: 'Grigio', nero: 'Nero', marrone: 'Marrone', miele: 'Miele', rosa: 'Rosa', azzurro: 'Azzurro', verde: 'Verde', viola: 'Viola' };
  // Peso in più, da 0 a 100: sale mangiando senza fame, scende giocando
  const SAZIO = 75, INGRASSA = { pappa: 12, carota: 6, dolce: 18 }, DIMAGRISCE = 20;

  // Luoghi: ognuno ha il suo gioco. La casa cambia con la specie.
  const LUOGHI = {
    casa: { nome: 'Casa', gioco: 'coppie', titolo: 'Trova le coppie' },
    prato: { nome: 'Prato', gioco: 'stelle', titolo: 'Stelle cadenti' },
    parco: { nome: 'Parco', gioco: 'palla', titolo: 'Palla in aria' },
    spiaggia: { nome: 'Spiaggia', gioco: 'corsa', titolo: 'Corsa sulla sabbia' },
    vacanza: { nome: 'Vacanza' }
  };
  // La meta della vacanza cambia con la stagione. "tocca": si toccano le cose che spuntano, altrimenti si guida.
  const VACANZE = {
    inverno: { nome: 'settimana bianca', giochi: [{ id: 'slitta', titolo: 'Discesa in slitta' }, { id: 'pupazzi', titolo: 'Pupazzi di neve', tocca: true }] },
    primavera: { nome: 'gita tra i tulipani', giochi: [{ id: 'mongolfiera', titolo: 'Volo in mongolfiera' }, { id: 'farfalle', titolo: 'Caccia alle farfalle', tocca: true }] },
    estate: { nome: 'isola tropicale', giochi: [{ id: 'sottomarino', titolo: 'Giro in sottomarino' }, { id: 'granchi', titolo: 'Acchiappa i granchi', tocca: true }] },
    autunno: { nome: 'baita nel bosco', giochi: [{ id: 'canoa', titolo: 'Giù per il fiume' }, { id: 'funghi', titolo: 'Cerca i funghi', tocca: true }] }
  };
  const TANE = { gatto: 'la sua cesta', cane: 'la sua cesta', drago: 'la grotta del tesoro', germoglio: 'la serra', unicorno: 'la stalla', fenice: 'il nido', fantasmino: 'la soffitta', yeti: 'l’igloo', tartaruga: 'il laghetto', topo: 'la tana dentro il muro', renna: 'la stalla del Polo Nord', coniglio: 'la tana sotto il prato' };

  // Ogni specie ha un piatto preferito, che dà più gioia
  const CIBI = {
    pappa: { nome: 'Pappa', fame: 32, gioia: 0, salute: 0, pulizia: -3 },
    carota: { nome: 'Carota', fame: 18, gioia: 0, salute: 8, pulizia: -1 },
    dolce: { nome: 'Dolcetto', fame: 10, gioia: 14, salute: -3, pulizia: -6 }
  };
  const PREFERITO = { gatto: 'pappa', cane: 'pappa', drago: 'dolce', germoglio: 'carota',
    unicorno: 'dolce', fenice: 'carota', fantasmino: 'dolce', yeti: 'pappa', tartaruga: 'carota', topo: 'dolce', renna: 'carota', coniglio: 'carota' };

  // Accessori: si comprano solo con le monete finte del gioco. Con "festa" si vendono solo in quel periodo.
  const ACCESSORI = {
    fiocco: { nome: 'Fiocco', posto: 'testa', prezzo: 25 },
    papillon: { nome: 'Papillon', posto: 'collo', prezzo: 30 },
    tondi: { nome: 'Occhiali tondi', posto: 'viso', prezzo: 40 },
    sciarpa: { nome: 'Sciarpa', posto: 'collo', prezzo: 50 },
    sole: { nome: 'Occhiali da sole', posto: 'viso', prezzo: 60 },
    cilindro: { nome: 'Cilindro', posto: 'testa', prezzo: 80 },
    cuffie: { nome: 'Cuffie', posto: 'testa', prezzo: 100 },
    babbo: { nome: 'Berretto di Natale', posto: 'testa', prezzo: 45, festa: 'natale' },
    cuori: { nome: 'Occhiali a cuore', posto: 'viso', prezzo: 45, festa: 'valentino' },
    maschera: { nome: 'Maschera', posto: 'viso', prezzo: 45, festa: 'carnevale' },
    orecchie: { nome: 'Orecchie da coniglio', posto: 'testa', prezzo: 45, festa: 'pasqua' },
    paglia: { nome: 'Cappello di paglia', posto: 'testa', prezzo: 45, festa: 'ferragosto' },
    strega: { nome: 'Cappello da strega', posto: 'testa', prezzo: 45, festa: 'halloween' }
  };

  // Pasqua, calendario gregoriano
  function easter(y) {
    const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = b >> 2, e = b % 4, g = Math.floor((8 * b + 13) / 25);
    const h = (19 * a + b - d - g + 15) % 30, i = c >> 2, k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7;
    const m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114;
    return new Date(y, Math.floor(n / 31) - 1, n % 31 + 1);
  }
  // Martedì grasso, 47 giorni prima di Pasqua
  const carnival = y => { const p = easter(y); return new Date(y, p.getMonth(), p.getDate() - 47); };
  // Ogni gioco a tema si apre un mese prima della festa e chiude "dopo" giorni più tardi.
  const FESTE = [
    { id: 'natale', nome: 'Natale', gioco: 'Acchiappa i regali', viaggio: 'Corsa dei regali', giorno: y => new Date(y, 11, 25), dopo: 12 },
    { id: 'valentino', nome: 'San Valentino', gioco: 'Pioggia di cuori', viaggio: 'Corsa dei cuori', giorno: y => new Date(y, 1, 14), dopo: 0 },
    { id: 'carnevale', nome: 'Carnevale', gioco: 'Maschere al volo', viaggio: 'Corsa in maschera', giorno: carnival, dopo: 0 },
    { id: 'pasqua', nome: 'Pasqua', gioco: 'Caccia alle uova', viaggio: 'Corsa delle uova', tocca: true, giorno: easter, dopo: 1 },
    { id: 'ferragosto', nome: 'Ferragosto', gioco: 'Gelati in spiaggia', viaggio: 'Corsa dei gelati', giorno: y => new Date(y, 7, 15), dopo: 0 },
    { id: 'halloween', nome: 'Halloween', gioco: 'Acchiappafantasmi', viaggio: 'Corsa stregata', tocca: true, giorno: y => new Date(y, 9, 31), dopo: 1 }
  ];
  // Ultimo giorno del periodo in corso (o del prossimo)
  function scade(f, d) {
    const oggi = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    return [-1, 0, 1].map(k => { const g = f.giorno(oggi.getFullYear() + k); return new Date(g.getFullYear(), g.getMonth(), g.getDate() + f.dopo); }).find(x => x >= oggi);
  }
  // Frasi pronte della piazza: in rete viaggia solo la sigla, mai testo libero
  const FRASI = {
    ciao: 'Ciao a tutti!', stai: 'Come stai?', bene: 'Tutto bene!', carino: 'Che carino!', giochiamo: 'Giochiamo insieme?', arrivo: 'Arrivo!',
    aspetta: 'Aspettami!', bravo: 'Sei fortissimo!', grazie: 'Grazie!', ancora: 'Ancora una!', evviva: 'Evviva!', notte: 'Buonanotte!'
  };
  const AUGURI = { natale: 'Buon Natale!', valentino: 'Ti voglio bene!', carnevale: 'Viva Carnevale!', pasqua: 'Buona Pasqua!', ferragosto: 'Buon Ferragosto!', halloween: 'Dolcetto o scherzetto?' };
  // Giochi da fare insieme in piazza. "squadra": si sommano i punti di tutti per arrivare alla meta.
  const INSIEME = {
    gara: { nome: 'Gara di stelle', dur: 20000, come: 'chi ne prende di più vince' },
    barattolo: { nome: 'Barattolo di stelle', dur: 20000, squadra: 13, come: 'tutti insieme per riempirlo' },
    palle: { nome: 'Palle di neve', dur: 25000, stagione: 'inverno', come: 'colpisci gli amici e abbassati in tempo' },
    consegne: { nome: 'Aiuta Babbo Natale', dur: 25000, squadra: 8, festa: 'natale', come: 'tutti insieme a consegnare i regali' },
    coppie: { nome: 'Sfida delle coppie', dur: 45000, come: 'chi ne trova di più vince' }
  };
  // Il pupazzo della settimana: ognuno aggiunge le palle di neve vinte giocando.
  // In rete c'è un conteggio per giocatore e vale sempre il più alto, così due invii insieme non si cancellano.
  // D'inverno è un pupazzo di neve, d'estate un castello di sabbia (la settimana comincia con "s")
  const OPERE = {
    inverno: { id: 'pupazzo', nome: 'Pupazzo della settimana', cosa: 'Pupazzo', uno: 'palla di neve', tanti: 'palle di neve', prima: '' },
    estate: { id: 'castello', nome: 'Castello della settimana', cosa: 'Castello', uno: 'secchiello di sabbia', tanti: 'secchielli di sabbia', prima: 's' }
  };
  const operaDi = sett => String(sett)[0] === 's' ? OPERE.estate : OPERE.inverno;
  const PUPAZZO = { fasi: [5, 12, 20, 26, 33, 40], premio: 40 };
  const lunedi = d => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() - (d.getDay() + 6) % 7); return `${x.getFullYear()}${String(x.getMonth() + 1).padStart(2, '0')}${String(x.getDate()).padStart(2, '0')}`; };
  function unisci(dati, io) {
    const g = {};
    for (const [id, v] of Object.entries((dati && typeof dati === 'object' && dati.g) || {}).slice(0, 40)) {
      if (/^[a-z0-9]{8}$/.test(id) && v && Number.isFinite(v.n) && v.n > 0) g[id] = { nome: String(v.nome || 'Ospite').slice(0, 12), n: Math.min(999, Math.round(v.n)) };
    }
    const manca = !!(io && io.n > 0 && (!g[io.id] || g[io.id].n < io.n));
    if (manca) g[io.id] = { nome: io.nome, n: io.n };
    const totale = Object.values(g).reduce((a, v) => a + v.n, 0);
    return { g, manca, totale, fase: PUPAZZO.fasi.filter(x => totale >= x).length, finito: totale >= PUPAZZO.fasi[5] };
  }
  // Classifica: punti, poi il più veloce. A pari merito stesso posto.
  function classifica(l) {
    const o = [...l].sort((a, b) => b.v - a.v || a.t - b.t);
    let posto = 0;
    return o.map((x, i) => { if (!i || x.v !== o[i - 1].v || x.t !== o[i - 1].t) posto = i + 1; return { ...x, posto }; });
  }
  // Le feste aperte in un giorno: possono essere più di una, come Carnevale e San Valentino.
  function holidays(d) {
    const oggi = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    return FESTE.filter(f => [oggi.getFullYear() - 1, oggi.getFullYear()].some(y => {
      const g = f.giorno(y), fine = new Date(y, g.getMonth(), g.getDate() + f.dopo);
      const ultimo = new Date(y, g.getMonth(), 0).getDate();
      return oggi >= new Date(y, g.getMonth() - 1, Math.min(g.getDate(), ultimo)) && oggi <= fine;
    }));
  }

  // Missioni: ne arriva una alla volta. "k" è il contatore che la fa avanzare.
  const MISSIONI = [
    { id: 'pasti', testo: 'Dai 3 pasti', k: 'mangia', n: 3, premio: 15 },
    { id: 'carote', testo: 'Fai mangiare 2 carote', k: 'cibo_carota', n: 2, premio: 15 },
    { id: 'bagno', testo: 'Fai un bel bagno', k: 'pulisci', n: 1, premio: 10 },
    { id: 'coccole', testo: 'Fai 15 coccole toccandolo', k: 'coccole', n: 15, premio: 10 },
    { id: 'partite', testo: 'Gioca 2 partite', k: 'giochi', n: 2, premio: 20 },
    { id: 'stelle', testo: 'Raccogli 20 stelle', k: 'stelle', n: 20, premio: 25 },
    { id: 'nanna', testo: 'Mettilo a dormire', k: 'nanna', n: 1, premio: 10 },
    { id: 'coppie', testo: 'Gioca a casa', k: 'gioco_coppie', n: 1, premio: 15 },
    { id: 'palla', testo: 'Gioca a palla al parco', k: 'gioco_palla', n: 1, premio: 15 },
    { id: 'corsa', testo: 'Corri sulla spiaggia', k: 'gioco_corsa', n: 1, premio: 15 },
    { id: 'vacanza', testo: 'Gioca in vacanza', k: 'vacanze', n: 1, premio: 20 },
    { id: 'puzzle', testo: 'Finisci un puzzle', k: 'gioco_puzzle', n: 1, premio: 15 },
    { id: 'indovinelli', testo: 'Rispondi agli indovinelli', k: 'gioco_indovinelli', n: 1, premio: 15 },
    { id: 'colora', testo: 'Colora un disegno', k: 'gioco_colora', n: 1, premio: 15 },
    { id: 'insieme', testo: 'Gioca con gli amici in piazza', k: 'insieme', n: 1, premio: 30, dove: 'piazza' },
    { id: 'saluti', testo: 'Saluta 2 volte in piazza', k: 'saluta', n: 2, premio: 20, dove: 'piazza' },
    { id: 'regali', testo: 'Regala una stella in piazza', k: 'dona', n: 1, premio: 25, dove: 'piazza' },
    { id: 'festa', testo: 'Gioca al gioco della festa', k: 'feste', n: 1, premio: 25, dove: 'festa' }
  ];
  const PAUSA = 90 * 6e4, SALTO = 10 * 6e4;
  // Propone o chiude la missione. Restituisce lo stato e che cosa è successo: null, 'nuova' o 'fatta'.
  // ctx: { ora, piazza, festa, caso } con caso tra 0 e 1
  function quest(s, ctx) {
    if (s.fase === 'uovo' || !s.nome) return [s, null];
    const m = s.missione, def = m && MISSIONI.find(x => x.id === m.id);
    if (def) {
      if (questDone(s) < def.n) return [s, null];
      const conta = { ...s.conta, missioni: (s.conta.missioni || 0) + 1 };
      return [{ ...s, conta, monete: s.monete + def.premio, missione: null, ultima: def.id, prossimaMissione: ctx.ora + PAUSA }, 'fatta', def];
    }
    if (ctx.ora < s.prossimaMissione) return [s, null];
    const scelte = MISSIONI.filter(x => x.id !== s.ultima && (!x.dove || ctx[x.dove]));
    const x = scelte[Math.min(scelte.length - 1, Math.floor(ctx.caso * scelte.length))];
    return [{ ...s, missione: { id: x.id, base: s.conta[x.k] || 0 } }, 'nuova', x];
  }
  function questDone(s) {
    const x = MISSIONI.find(q => q.id === s.missione.id);
    return Math.min(x.n, (s.conta[x.k] || 0) - s.missione.base);
  }
  const skipQuest = (s, ora) => s.missione ? { ...s, ultima: s.missione.id, missione: null, prossimaMissione: ora + SALTO } : s;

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
    return { v: 1, nome: '', specie: 'gatto', colore: '', peso: 0, luogo: 'prato', fase: 'uovo', crepe: 0, eta: 0, crescita: 0, cresciOggi: 0, giorno: '', fame: 70, gioia: 70, energia: 85,
      pulizia: 90, salute: 100, dorme: false, bisogni: 0, prossimo: 4 * H, malato: false, alMale: SALUTE_CASA, cura: 70, stelle: 0, record: 0, conta: {}, badge: [], album: [],
      monete: 0, armadio: [], indosso: {}, missione: null, prossimaMissione: 0, ultima: '',
      neve: 0, pupazzo: { sett: '', id: '', n: 0, premio: false }, riposo: [], riposoVivo: true };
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
    { id: 'missioni', nome: 'Tuttofare', come: 'Completa 10 missioni', ok: s => s.conta.missioni >= 10 },
    { id: 'moda', nome: 'Alla moda', come: 'Compra 3 accessori', ok: s => s.armadio.length >= 3 },
    { id: 'festa', nome: 'Spirito di festa', come: 'Gioca a un gioco delle feste', ok: s => s.conta.feste >= 1 },
    { id: 'luoghi', nome: 'Esploratore', come: 'Gioca in tutti e 4 i luoghi', ok: s => Object.values(LUOGHI).every(l => !l.gioco || s.conta['gioco_' + l.gioco] >= 1) },
    { id: 'testafina', nome: 'Testa fina', come: 'Finisci 3 puzzle e 3 giri di indovinelli', ok: s => s.conta.gioco_puzzle >= 3 && s.conta.gioco_indovinelli >= 3 },
    { id: 'pittore', nome: 'Piccolo pittore', come: 'Colora 3 disegni', ok: s => s.conta.gioco_colora >= 3 },
    { id: 'vacanza', nome: 'Valigia pronta', come: 'Gioca 5 partite in vacanza', ok: s => s.conta.vacanze >= 5 },
    { id: 'giramondo', nome: 'Giramondo', come: 'Vai in vacanza in tutte le stagioni', ok: s => Object.keys(VACANZE).every(v => s.conta['vacanza_' + v] >= 1) },
    { id: 'insieme', nome: 'Gioco di squadra', come: 'Gioca 3 partite con gli amici', ok: s => s.conta.insieme >= 3 },
    { id: 'pupazzo', nome: 'Naso di carota', come: 'Completa con gli amici il pupazzo o il castello della settimana', ok: s => s.conta.pupazzi >= 1 },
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
  // Un nuovo uovo riparte da zero, ma ciò che il giocatore ha guadagnato resta
  const TIENI = ['conta', 'badge', 'record', 'stelle', 'album', 'specie', 'luogo', 'monete', 'armadio', 'indosso', 'missione', 'prossimaMissione', 'ultima', 'neve', 'pupazzo', 'riposo'];
  function restart(s, feste) {
    const n = TIENI.reduce((n, k) => ({ ...n, [k]: s[k] }), create());
    if (!libera(n.specie, feste)) n.specie = create().specie;
    return n;
  }
  // Più cuccioli: uno è in gioco, gli altri sono in "riposo": non crescono, ma fame, energia e pulizia cambiano per tutti. Qui i dati che sono di ciascuno
  const MAX_CUCCIOLI = 6;
  const SUOI = ['nome', 'specie', 'colore', 'peso', 'fase', 'crepe', 'eta', 'crescita', 'cresciOggi', 'giorno', 'fame', 'gioia', 'energia', 'pulizia', 'salute', 'dorme', 'bisogni', 'prossimo', 'malato', 'alMale', 'cura'];
  const suoi = s => SUOI.reduce((n, k) => ({ ...n, [k]: s[k] }), {});
  const posto = s => s.riposo.length < MAX_CUCCIOLI - 1;
  // Quello in gioco va a riposo e arriva un uovo
  function nuovo(s, feste) {
    if (s.fase === 'uovo' || !posto(s)) return s;
    return restart({ ...s, riposo: [...s.riposo, suoi(s)] }, feste);
  }
  // Entra in gioco il cucciolo i; quello di prima prende il suo posto (un uovo non ancora schiuso si lascia)
  function scambia(s, i) {
    if (!s.riposo[i]) return s;
    const riposo = s.fase === 'uovo' ? s.riposo.filter((_, j) => j !== i) : s.riposo.map((c, j) => j === i ? suoi(s) : c);
    return { ...s, ...s.riposo[i], riposo };
  }
  // Cancella per sempre: senza indice quello in gioco, e al suo posto entra il primo a riposo o un uovo
  function elimina(s, i, feste) {
    if (i !== undefined) return { ...s, riposo: s.riposo.filter((_, j) => j !== i) };
    return s.riposo.length ? { ...s, ...s.riposo[0], riposo: s.riposo.slice(1) } : restart(s, feste);
  }

  function step(s, m, fuori) {
    const r = RATE[s.dorme ? 'dorme' : 'sveglio'], h = m / H;
    for (const k of NEEDS) s[k] = clamp(s[k] + r[k] * h);
    s.pulizia = clamp(s.pulizia - s.bisogni * 4 * h + (s.malato ? r.pulizia * h : 0));
    s.eta += m;
    s.prossimo -= m;
    if (s.prossimo <= 0) { s.bisogni = Math.min(3, s.bisogni + 1); s.prossimo = s.malato ? SPORCA.malato : SPORCA.sano; }
    const trascurati = NEEDS.filter(k => s[k] < 15).length;
    s.salute = clamp(s.salute + (trascurati ? -3 * trascurati : 3) * h);
    if (!s.malato) s.alMale -= m * (fuori ? ALL_APERTO : 1);
    if (!s.malato && (s.alMale <= 0 || s.salute < 40)) { s.malato = true; s.prossimo = Math.min(s.prossimo, 20); }
    if (s.malato) s.salute = Math.min(s.salute, 35);
    const media = NEEDS.reduce((a, k) => a + s[k], 0) / 4;
    s.cura += (media - s.cura) * Math.min(1, h / 24);
    if (s.dorme && s.energia >= 100) s.dorme = false;
    if (!s.dorme && s.energia <= 0) s.dorme = true;
    if (s.fase === 'neonato' && s.crescita >= ETA.bambino) s.fase = 'bambino';
    if (s.fase === 'bambino' && s.crescita >= ETA.ragazzo) s.fase = 'ragazzo';
    if (s.fase === 'ragazzo' && s.crescita >= ETA.adulto) s.fase = s.cura >= 50 ? 'fiore' : 'cactus';
  }

  // Fa passare i minuti indicati. Un'assenza conta al massimo tre giorni.
  // In piazza si sta all'aperto; chi è a riposo sta a casa.
  function advance(state, minutes, inPiazza) {
    const passa = (c, fuori) => {
      const s = { ...c };
      if (s.fase === 'uovo') return s;
      let left = Math.max(0, Math.min(minutes, 72 * H));
      while (left > 0) { const m = Math.min(5, left); step(s, m, fuori); left -= m; }
      return s;
    };
    const s = passa(state, !!inPiazza || state.luogo !== 'casa');
    // Prima chi era a riposo restava fermo: a quei cuccioli il tempo già passato non si conta
    if (s.riposoVivo) s.riposo = s.riposo.map(c => passa(c, false)); else s.riposoVivo = true;
    return s;
  }

  // Ogni azione restituisce [nuovo stato, messaggio, riuscita]
  function cresci(s, punti, oggi = giornoDi(new Date())) {
    if (s.fase === 'uovo' || adulto(s) || punti <= 0) return s;
    const fatti = s.giorno === oggi ? s.cresciOggi : 0, q = Math.min(punti, AL_GIORNO - fatti);
    return q > 0 ? { ...s, giorno: oggi, cresciOggi: fatti + q, crescita: s.crescita + q } : s;
  }
  // Quanto manca alla prossima età, da 0 a 99; null se è già adulto
  function progresso(s) {
    if (s.fase === 'uovo' || adulto(s)) return null;
    const da = ETA[s.fase], a = ETA[{ neonato: 'bambino', bambino: 'ragazzo', ragazzo: 'adulto' }[s.fase]];
    return Math.max(0, Math.min(99, Math.floor((s.crescita - da) / (a - da) * 100)));
  }
  // I salvataggi di prima crescevano a ore: si tiene l'età raggiunta e la parte già fatta
  function aggiorna(vecchio) {
    const s = { ...create(), ...vecchio, riposoVivo: vecchio.riposoVivo === true };
    s.riposo = (Array.isArray(s.riposo) ? s.riposo : []).map(c => ({ ...suoi(create()), ...c }));
    if (vecchio.crescita === undefined && Object.hasOwn(ETA, s.fase)) {
      const giorni = { neonato: 0, bambino: 1, ragazzo: 2 }[s.fase], a = ETA[{ neonato: 'bambino', bambino: 'ragazzo', ragazzo: 'adulto' }[s.fase]];
      s.crescita = ETA[s.fase] + Math.max(0, Math.min(.9, s.eta / (24 * H) - giorni)) * (a - ETA[s.fase]);
    }
    return s;
  }

  // Ogni azione riuscita fa crescere un po'. Un pasto senza fame no.
  function act(state, what, value, feste) {
    const r = azione(state, what, value, feste);
    if (!r[2] || r[0].peso > state.peso) return r;
    const punti = Object.entries(VALE).reduce((a, [k, v]) => a + v * ((r[0].conta[k] || 0) - (state.conta[k] || 0)), 0);
    return [cresci(r[0], punti), r[1], r[2]];
  }
  function azione(state, what, value, feste) {
    const s = { ...state, conta: { ...state.conta } };
    const segna = (k, q = 1) => { s.conta[k] = (s.conta[k] || 0) + q; };
    const n = s.nome || 'Il cucciolo';
    if (what === 'scegli') {
      if (s.fase !== 'uovo' || !libera(value, feste)) return [s, '', false];
      s.specie = value;
      return [s, `${SPECIE[value]}: tocca l’uovo per farlo nascere.`, true];
    }
    if (what === 'neve') {
      if (s.neve < 1) return [s, `Gioca una partita per avere ${operaDi(value.sett).tanti}.`, false];
      const p = s.pupazzo.sett === value.sett ? s.pupazzo : { sett: value.sett, id: s.pupazzo.id || value.id, n: 0, premio: false }, q = s.neve;
      s.pupazzo = { ...p, n: p.n + q }; s.neve = 0; s.gioia = clamp(s.gioia + 3); segna('neve', q);
      return [s, `Hai aggiunto ${q} ${operaDi(value.sett)[q === 1 ? 'uno' : 'tanti']}!`, true];
    }
    if (what === 'pupazzoFinito') {
      if (!s.pupazzo.n || s.pupazzo.premio) return [s, '', false];
      s.pupazzo = { ...s.pupazzo, premio: true }; s.monete += PUPAZZO.premio; segna('pupazzi');
      return [s, `${operaDi(s.pupazzo.sett).cosa} finito! +${PUPAZZO.premio} monete a chi ha aiutato.`, true];
    }
    if (what === 'colora') {
      if (s.fase !== 'uovo' || !Object.hasOwn(COLORI, value)) return [s, '', false];
      s.colore = value;
      return [s, `Colore: ${COLORI[value].toLowerCase()}.`, true];
    }
    if (what === 'tocca') {
      if (s.fase !== 'uovo') return [s, '', false];
      s.crepe++;
      if (s.crepe >= 5) { s.fase = 'neonato'; return [s, 'È nato!', true]; }
      return [s, s.crepe < 3 ? 'Qualcosa si muove…' : 'Ci siamo quasi!', true];
    }
    if (what === 'vai') {
      if (!LUOGHI[value] || s.luogo === value) return [s, '', false];
      if (s.dorme) return [s, `Shh, ${n} sta dormendo.`, false];
      s.luogo = value;
      if (value === 'vacanza') return [s, `${n} è in vacanza!`, true];
      return [s, value === 'casa' ? `Casa di ${n}: ${TANE[s.specie]}.` : `${n} è arrivato: ${LUOGHI[value].nome.toLowerCase()}.`, true];
    }
    // Toglie dall'album un personaggio cresciuto; quello in gioco si cancella con restart
    if (what === 'dimentica') {
      if (!s.album.includes(value) || [s, ...s.riposo].some(c => value === `${c.specie}-${c.fase}`)) return [s, '', false];
      s.album = s.album.filter(f => f !== value);
      return [s, 'Personaggio cancellato dall’album.', true];
    }
    if (what === 'compra') {
      const a = ACCESSORI[value];
      if (!a || s.armadio.includes(value)) return [s, '', false];
      if (s.monete < a.prezzo) return [s, `Ti mancano ${a.prezzo - s.monete} monete: completa le missioni.`, false];
      s.monete -= a.prezzo; s.armadio = [...s.armadio, value]; s.indosso = { ...s.indosso, [a.posto]: value };
      return [s, `${a.nome}: è tuo!`, true];
    }
    if (what === 'indossa') {
      const a = ACCESSORI[value];
      if (!a || !s.armadio.includes(value)) return [s, '', false];
      const via = s.indosso[a.posto] === value;
      s.indosso = { ...s.indosso, [a.posto]: via ? null : value };
      return [s, via ? `${a.nome}: tolto.` : `${a.nome}: indossato.`, true];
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
      s.salute = Math.max(75, clamp(s.salute + 40)); s.malato = false; s.alMale = SALUTE_CASA * (.7 + Math.random() * .6); s.prossimo = Math.max(s.prossimo, SPORCA.sano); s.gioia = clamp(s.gioia - 8); segna('cura');
      return [s, 'Germi spariti: ora sta meglio.', true];
    }
    if (what === 'ricevi') {
      s.stelle++; s.gioia = clamp(s.gioia + 12);
      return [s, `${value} ti ha regalato una stella!`, true];
    }
    if (s.dorme) return [s, `Shh, ${n} sta dormendo.`, false];
    if (what === 'mangia') {
      if (s.peso >= 100) return [s, `${n} è sazio: è il momento di giocare!`, false];
      const troppo = s.fame >= SAZIO;
      if (troppo) s.peso = clamp(s.peso + (INGRASSA[value] || INGRASSA.pappa));
      const c = CIBI[value] || CIBI.pappa, ama = PREFERITO[s.specie] === value;
      for (const k of ['fame', 'gioia', 'salute', 'pulizia']) s[k] = clamp(s[k] + c[k]);
      if (ama) s.gioia = clamp(s.gioia + 10);
      segna('mangia'); if (CIBI[value]) segna('cibo_' + value);
      if (troppo) return [s, `${n} era già sazio: ora ha voglia di muoversi!`, true];
      return [s, ama ? 'Gnam! È il suo piatto preferito.' : 'Gnam!', true];
    }
    if (what === 'coccola') {
      s.gioia = clamp(s.gioia + 1); segna('coccole');
      return [s, '', true];
    }
    if (what === 'festeggiato') {
      const monete = Math.min(15, Math.floor(value / 2));
      s.gioia = clamp(s.gioia + 10 + value * 2); s.energia = clamp(s.energia - 10); s.fame = clamp(s.fame - 4); s.peso = clamp(s.peso - DIMAGRISCE); s.neve = Math.min(15, s.neve + (what === 'insieme' ? 2 : 1));
      s.monete += monete; segna('giochi'); segna('feste');
      return [s, `Punti: ${value}. Hai guadagnato ${monete} monete.`, true];
    }
    if (what === 'giocoLuogo') {
      const { gioco, punti, vacanza, festa } = value, stelle = Math.min(12, punti);
      s.gioia = clamp(s.gioia + 10 + stelle * 3); s.energia = clamp(s.energia - 10); s.fame = clamp(s.fame - 4); s.peso = clamp(s.peso - DIMAGRISCE); s.neve = Math.min(15, s.neve + (what === 'insieme' ? 2 : 1));
      s.stelle += stelle; segna('stelle', stelle); segna('giochi'); segna('gioco_' + gioco);
      if (vacanza) { segna('vacanze'); segna('vacanza_' + vacanza); }
      if (festa) { segna('feste'); s.monete += stelle; return [s, `Hai vinto ${stelle} ${stelle === 1 ? 'stella' : 'stelle'} e altrettante monete.`, true]; }
      return [s, stelle === 1 ? 'Hai vinto 1 stella.' : `Hai vinto ${stelle} stelle.`, true];
    }
    // Puzzle, indovinelli e disegni: non stancano, quindi vanno bene anche quando ha poca energia
    if (what === 'tranquillo') {
      const monete = Math.max(0, Math.min(8, Math.round(value.monete)));
      s.gioia = clamp(s.gioia + 14); s.monete += monete; segna('giochi'); segna('tranquilli'); segna('gioco_' + value.gioco);
      return [s, `Hai guadagnato ${monete} ${monete === 1 ? 'moneta' : 'monete'}.`, true];
    }
    if (what === 'insieme') {
      const { punti, premio } = value, stelle = Math.min(12, punti);
      s.gioia = clamp(s.gioia + 15 + stelle * 2); s.energia = clamp(s.energia - 10); s.fame = clamp(s.fame - 4); s.peso = clamp(s.peso - DIMAGRISCE); s.neve = Math.min(15, s.neve + (what === 'insieme' ? 2 : 1));
      s.stelle += stelle; s.monete += premio; segna('stelle', stelle); segna('giochi'); segna('insieme');
      return [s, '', true];
    }
    if (what === 'puoGiocare') {
      if (s.energia < 12) return [s, `${n} è troppo stanco per giocare.`, false];
      return [s, '', true];
    }
    if (what === 'giocato') {
      const best = value > s.record;
      s.gioia = clamp(s.gioia + 10 + value * 4); s.energia = clamp(s.energia - 10); s.fame = clamp(s.fame - 4); s.peso = clamp(s.peso - DIMAGRISCE); s.neve = Math.min(15, s.neve + (what === 'insieme' ? 2 : 1));
      s.stelle += value; segna('stelle', value); segna('giochi'); segna('gioco_stelle'); s.record = Math.max(s.record, value);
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

  // Vero se il cucciolo ha bisogno di qualcosa
  const bisogno = s => s.fase !== 'uovo' && !s.dorme && (s.salute < 40 || s.fame < 25 || s.energia < 25 || s.bisogni > 0 || s.pulizia < 25 || s.gioia < 40);
  function hint(s) {
    const n = s.nome || 'Il cucciolo';
    if (s.fase === 'uovo') return s.crepe ? 'Continua a toccare l’uovo.' : 'Scegli chi crescere, poi tocca l’uovo.';
    if (s.dorme) return `${n} dorme.`;
    if (s.salute < 40) return `${n} non sta bene: tocca Cura e scaccia i germi.`;
    if (s.fame < 25) return `${n} ha fame.`;
    if (s.energia < 25) return `${n} ha sonno.`;
    if (s.bisogni || s.pulizia < 25) return 'C’è da pulire.';
    if (s.gioia < 40) return `${n} si annoia.`;
    if (s.peso >= 40) return `${n} ha voglia di muoversi: giocate un po’ insieme!`;
    return `${n} sta bene.`;
  }

  const api = { create, restart, nuovo, scambia, elimina, posto, MAX_CUCCIOLI, cresci, progresso, aggiorna, AL_GIORNO, season, daypart, surpriseWeather, CLIMA, SPECIE, SPECIALI, FRASI, AUGURI, INSIEME, OPERE, PUPAZZO, lunedi, unisci, classifica, libera, scade, VACANZE, COLORI, CIBI, LUOGHI, ACCESSORI, FESTE, MISSIONI, holidays, easter, carnival, quest, questDone, skipQuest, advance, act, award, BADGE, mood, hint, bisogno, NEEDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Regole = api;
})(typeof self !== 'undefined' ? self : this);
