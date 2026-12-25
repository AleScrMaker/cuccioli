// Collega il gioco a Supabase: salvataggi con codice e presenze dal vivo in piazza.
(function () {
  const C = window.CONFIG || {};
  const attiva = !!(C.url && C.chiave && window.supabase);
  const KEY = 'cucciolo-codice', ALF = 'abcdefghjkmnpqrstuvwxyz23456789';
  const casuale = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => ALF[b % ALF.length]).join('');
  const valido = t => /^[a-z0-9]{20}$/.test(t);
  let codice = '';
  try { codice = localStorage.getItem(KEY) || ''; } catch {}
  if (!valido(codice)) { codice = casuale(20); try { localStorage.setItem(KEY, codice); } catch {} }

  const sb = attiva ? window.supabase.createClient(C.url, C.chiave, { auth: { persistSession: false } }) : null;

  const salvataggio = attiva ? {
    async leggi(c = codice) {
      const { data, error } = await sb.rpc('leggi_salvataggio', { p_codice: c });
      if (error) throw error;
      return data;
    },
    async scrivi(dati) {
      const { error } = await sb.rpc('scrivi_salvataggio', { p_codice: codice, p_dati: dati });
      if (error) throw error;
    }
  } : null;

  // Pupazzo (o castello) della settimana: una riga condivisa, con un nome uguale per tutti
  const riga = sett => sett[0] === 's' ? `castello${sett.slice(1)}sabb` : `pupazzo${sett}neve0`;
  const pupazzo = attiva ? {
    leggi: sett => salvataggio.leggi(riga(sett)),
    async scrivi(sett, dati) {
      const { error } = await sb.rpc('scrivi_salvataggio', { p_codice: riga(sett), p_dati: dati });
      if (error) throw error;
    }
  } : null;

  // Presenze: ogni scheda aperta è un partecipante.
  // Supabase accetta al massimo 5 aggiornamenti di presenza ogni 30 secondi per giocatore, poi chiude il canale.
  // Quindi ogni cambiamento parte subito come messaggio al volo, e la presenza (che serve a chi arriva dopo) si aggiorna più di rado.
  const FINESTRA = 32000, QUANTI = 3, PAZIENZA = 15000;
  function piazza() {
    if (!attiva) return null;
    const io = casuale(16), ascolta = [], messaggi = [], stati = new Map();
    let ultimo = '{"p":null}', num = 0, canale = null, giro = 0, pronta = false, giuDa = Date.now(), elenco = [], inviati = [], attesa = 0, riprova = 0, tentativi = 0, nascosta = 0;

    const avvisa = () => ascolta.forEach(f => f());
    const stato = () => Object.assign({}, JSON.parse(ultimo), { n: num });
    const spedisci = v => { if (pronta) Promise.resolve(canale.send({ type: 'broadcast', event: 'm', payload: { ...v, da: io } })).catch(() => {}); };
    const racconta = () => spedisci({ k: 'stato', v: stato() });

    function presenta() {
      if (!pronta || attesa) return;
      const ora = Date.now();
      inviati = inviati.filter(t => ora - t < FINESTRA);
      if (inviati.length < QUANTI) { inviati.push(ora); Promise.resolve(canale.track(stato())).catch(() => {}); }
      else attesa = setTimeout(() => { attesa = 0; presenta(); }, FINESTRA - (ora - inviati[0]) + 50);
    }

    function aggiorna() {
      const st = canale.presenceState(), prima = new Set(elenco.map(p => p.peer));
      let nuovi = false;
      elenco = Object.keys(st).map(k => {
        // Dopo un ricollegamento lo stesso giocatore può comparire due volte: conta lo stato più recente
        let v = st[k].reduce((x, y) => (y.n || 0) >= (x.n || 0) ? y : x, {});
        const q = stati.get(k);
        if (q && q.n > (v.n || 0)) v = q;
        if (k !== io && !prima.has(k)) nuovi = true;
        return { peer: k, sameTab: k === io, kind: 'viewer', presence: v };
      });
      stati.forEach((v, k) => { if (!st[k] && prima.has(k)) stati.delete(k); });
      if (nuovi) racconta();
      avvisa();
    }

    function collega() {
      const mio = ++giro, vecchio = canale;
      clearTimeout(riprova); clearTimeout(attesa); attesa = 0;
      if (pronta) giuDa = Date.now();
      pronta = false;
      if (vecchio) Promise.resolve(sb.removeChannel(vecchio)).catch(() => {});
      const c = canale = sb.channel('piazza', { config: { presence: { key: io } } });
      // Inviti, frasi, passi e giochi: messaggi al volo, non salvati da nessuna parte
      c.on('broadcast', { event: 'm' }, e => {
        const v = e && e.payload;
        if (mio !== giro || !v || typeof v !== 'object') return;
        if (v.k !== 'stato') { messaggi.forEach(f => f(v)); return; }
        if (typeof v.da !== 'string' || !v.v || typeof v.v !== 'object' || !Number.isFinite(v.v.n)) return;
        const q = stati.get(v.da);
        if (q && q.n >= v.v.n || !q && stati.size >= 60) return;
        stati.set(v.da, v.v);
        if (pronta) aggiorna();
      });
      c.on('presence', { event: 'sync' }, () => { if (mio === giro) aggiorna(); });
      c.subscribe(s => {
        if (mio !== giro) return;
        const era = pronta;
        pronta = s === 'SUBSCRIBED';
        if (pronta) { tentativi = 0; inviati = []; clearTimeout(riprova); clearTimeout(attesa); attesa = 0; presenta(); racconta(); avvisa(); return; }
        if (era) giuDa = Date.now();
        // La libreria riprova da sola dopo un errore di rete, ma non quando il canale viene chiuso
        clearTimeout(riprova);
        riprova = setTimeout(collega, s === 'CLOSED' ? 2000 : Math.min(60000, 15000 * ++tentativi));
        setTimeout(avvisa, PAZIENZA + 100);
      });
    }
    collega();

    // Tornando al gioco dopo un po', il telefono può aver chiuso il collegamento senza dirlo
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) nascosta = Date.now();
      else if (!pronta || nascosta && Date.now() - nascosta > 20000) collega();
    });
    window.addEventListener('online', () => { if (!pronta) collega(); });

    // Una caduta breve non si nota; se dura, si smette di mostrare amici che forse non ci sono più
    const caduta = () => !pronta && Date.now() - giuDa > PAZIENZA;
    return {
      io,
      collegata: () => pronta,
      caduta,
      peers: () => caduta() ? [] : elenco,
      onMessaggio: f => messaggi.push(f),
      manda: spedisci,
      onPeers: f => ascolta.push(f),
      // Si trasmette solo ciò che cambia, per restare nei limiti gratuiti
      async presence(v) { const t = JSON.stringify(v); if (t === ultimo) return; ultimo = t; num = Math.max(num + 1, Date.now()); racconta(); presenta(); }
    };
  }

  // Meteo reale da Open-Meteo. La posizione è arrotondata a circa 10 km e non viene salvata.
  const meteoDaCodice = n => n <= 1 ? 'sereno' : n <= 3 ? 'nuvole' : n <= 48 ? 'nebbia' : n >= 95 ? 'temporale'
    : (n >= 71 && n <= 77) || n === 85 || n === 86 ? 'neve' : 'pioggia';
  async function meteo() {
    const p = await new Promise((ok, no) => navigator.geolocation.getCurrentPosition(ok, no, { maximumAge: 36e5, timeout: 15000 }));
    const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${p.coords.latitude.toFixed(1)}&longitude=${p.coords.longitude.toFixed(1)}&current=weather_code`);
    if (!r.ok) throw new Error('meteo');
    return meteoDaCodice((await r.json()).current.weather_code);
  }

  window.Rete = {
    attiva, salvataggio, pupazzo, piazza, meteo, meteoDaCodice, valido,
    codice: () => codice,
    // Il codice nuovo vale dalla prossima apertura: chi li chiama ricarica subito la pagina. Così un salvataggio
    // ancora in viaggio resta sotto il codice di prima e non finisce in quello nuovo.
    usaCodice(c) { localStorage.setItem(KEY, c); },
    nuovoCodice() { localStorage.setItem(KEY, casuale(20)); }
  };
})();
