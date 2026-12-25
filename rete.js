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

  // Presenze: ogni scheda aperta è un partecipante
  function piazza() {
    if (!attiva) return null;
    const io = casuale(16), ascolta = [], messaggi = [];
    let ultimo = '{"p":null}', pronta = false, elenco = [];
    const canale = sb.channel('piazza', { config: { presence: { key: io } } });
    const invia = () => canale.track(JSON.parse(ultimo));
    // Inviti, frasi e giochi: messaggi al volo, non salvati da nessuna parte
    canale.on('broadcast', { event: 'm' }, e => { const v = e && e.payload; if (v && typeof v === 'object') messaggi.forEach(f => f(v)); });
    canale.on('presence', { event: 'sync' }, () => {
      const st = canale.presenceState();
      elenco = Object.keys(st).map(k => ({ peer: k, sameTab: k === io, kind: 'viewer', presence: st[k][st[k].length - 1] || {} }));
      ascolta.forEach(f => f());
    }).subscribe(s => { pronta = s === 'SUBSCRIBED'; if (pronta) invia(); });
    return {
      io,
      peers: () => elenco,
      onMessaggio: f => messaggi.push(f),
      manda(v) { if (pronta) Promise.resolve(canale.send({ type: 'broadcast', event: 'm', payload: { ...v, da: io } })).catch(() => {}); },
      onPeers: f => ascolta.push(f),
      // Si trasmette solo ciò che cambia, per restare nei limiti gratuiti
      async presence(v) { const t = JSON.stringify(v); if (t === ultimo) return; ultimo = t; if (pronta) await invia(); }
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
