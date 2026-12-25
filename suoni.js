// Suoni del gioco, creati al momento dal telefono: nessun file da scaricare.
(() => {
  const CHIAVE = 'cucciolo-suoni', Audio = window.AudioContext || window.webkitAudioContext;
  let ac = null, uscita = null, fruscio = null, acceso = true;
  try { acceso = localStorage.getItem(CHIAVE) !== 'no'; } catch {}

  // I telefoni permettono l'audio solo dopo un tocco
  function sblocca() {
    if (!Audio || !acceso) return;
    if (!ac) {
      try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch {}
      ac = new Audio();
      uscita = ac.createGain(); uscita.gain.value = 1; uscita.connect(ac.destination);
      fruscio = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const d = fruscio.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ac.state !== 'running' && !document.hidden) ac.resume().catch(() => {});
  }
  for (const e of ['pointerdown', 'pointerup', 'touchend', 'keydown']) addEventListener(e, sblocca, true);
  addEventListener('visibilitychange', () => { if (ac && document.hidden) ac.suspend().catch(() => {}); });

  // Attacco e coda morbidi, così non si sentono scatti
  function volume(t, dura, v) {
    const g = ac.createGain();
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + Math.min(.015, dura / 3)); g.gain.exponentialRampToValueAtTime(.0008, t + dura);
    g.connect(uscita); return g;
  }
  // Una nota che può scivolare da una frequenza all'altra
  function nota(dopo, dura, f, { a = f, v = .3, tipo = 'triangle' } = {}) {
    const t = ac.currentTime + dopo, o = ac.createOscillator();
    o.type = tipo; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(a, t + dura * .9);
    o.connect(volume(t, dura, v)); o.start(t); o.stop(t + dura + .02);
  }
  // Un soffio, per masticare, strofinare e lanciare
  function soffio(dopo, dura, f, { a = f, v = .4, q = 1.2 } = {}) {
    const t = ac.currentTime + dopo, n = ac.createBufferSource(), b = ac.createBiquadFilter();
    n.buffer = fruscio; b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(a, t + dura);
    n.connect(b); b.connect(volume(t, dura, v)); n.start(t, Math.random() * .5, dura + .02);
  }
  const melodia = (note, passo, dura, o) => note.forEach((f, i) => nota(i * passo, dura, f, o));
  const DO = 523, RE = 587, MI = 659, SOL = 784, LA = 880, DO2 = 1047, MI2 = 1319, SOL2 = 1568;

  // Verso: ogni specie ha il suo, più acuto da piccola
  const ETA = { neonato: 1.4, bambino: 1.2, ragazzo: 1.05 };
  function verso({ specie = '', fase } = {}) {
    const k = ETA[fase] || .9;
    if (specie === 'gatto') { nota(0, .16, 520 * k, { a: 820 * k, v: .26 }); nota(.14, .3, 820 * k, { a: 460 * k, v: .26 }); return; }
    if (specie === 'cane') { for (const d of [0, .17]) { nota(d, .11, 420 * k, { a: 210 * k, v: .22, tipo: 'sawtooth' }); soffio(d, .07, 900, { v: .2 }); } return; }
    if (specie === 'topo') { for (const d of [0, .1, .2]) nota(d, .07, 1700 * k, { a: 2100 * k, v: .13 }); return; }
    if (specie === 'drago') { nota(0, .35, 170 * k, { a: 260 * k, v: .2, tipo: 'sawtooth' }); soffio(.1, .35, 500, { a: 1200, v: .22 }); return; }
    if (specie === 'fantasmino') { nota(0, .3, 380 * k, { a: 620 * k, v: .24, tipo: 'sine' }); nota(.26, .45, 620 * k, { a: 330 * k, v: .24, tipo: 'sine' }); return; }
    let h = 0; for (const c of specie) h = (h * 31 + c.charCodeAt(0)) % 97;
    const f = (420 + h * 5) * k;
    nota(0, .12, f, { a: f * 1.35, v: .24 }); nota(.13, .18, f * 1.2, { a: f * (h % 2 ? 1.6 : .9), v: .24 });
  }

  const SUONI = {
    mangia() { for (const d of [0, .26, .52]) { soffio(d, .1, 1500, { a: 500, v: .55 }); nota(d, .08, 190, { a: 120, v: .22 }); } nota(.86, .16, 300, { a: 420, v: .18 }); },
    nanna() { melodia([SOL, MI, SOL, MI, RE, DO], .34, .6, { v: .16, tipo: 'sine' }); },
    sveglia() { melodia([DO, MI, SOL], .1, .22, { v: .24 }); },
    strofina() { soffio(0, .12, 2600, { a: 3800, v: .16, q: .8 }); },
    pulito() { melodia([SOL, DO2, MI2], .08, .25, { v: .22, tipo: 'sine' }); soffio(0, .3, 3000, { a: 6000, v: .12 }); },
    bolla() { nota(0, .09, 500, { a: 1100, v: .26, tipo: 'sine' }); },
    cura() { melodia([DO, SOL, DO2], .13, .4, { v: .24, tipo: 'sine' }); },
    verso,
    crepa() { soffio(0, .06, 2200, { a: 900, v: .6 }); },
    nascita() { melodia([DO, MI, SOL, DO2], .11, .3, { v: .26 }); nota(.44, .6, MI2, { v: .2 }); },
    cresce() { melodia([DO, RE, MI, SOL, LA, DO2], .09, .28, { v: .24 }); },
    badge() { melodia([SOL, SOL, DO2, MI2], .12, .32, { v: .24 }); },
    moneta() { nota(0, .09, 988, { v: .16, tipo: 'square' }); nota(.08, .3, MI2, { v: .16, tipo: 'square' }); },
    clic() { nota(0, .06, 700, { a: 900, v: .18 }); },
    passo() { nota(0, .1, 440, { a: 660, v: .18 }); nota(.1, .12, 560, { a: 840, v: .18 }); },
    presa() { nota(0, .07, DO2, { v: .22 }); nota(.06, .16, SOL2, { v: .22 }); },
    urto() { nota(0, .22, 240, { a: 90, v: .3, tipo: 'sawtooth' }); },
    salto() { nota(0, .18, 320, { a: 760, v: .24 }); },
    palla() { nota(0, .13, 260, { a: 480, v: .34, tipo: 'sine' }); },
    carta() { soffio(0, .07, 1800, { a: 3200, v: .3 }); },
    lancio() { soffio(0, .2, 700, { a: 2400, v: .35 }); },
    neve() { for (const d of [0, .12, .24]) soffio(d, .1, 900, { a: 600, v: .45 }); },
    fine() { melodia([SOL, MI, SOL, DO2], .11, .3, { v: .25 }); },
    saluto() { nota(0, .12, MI, { v: .22 }); nota(.12, .22, LA, { v: .22 }); },
    dono() { melodia([MI2, SOL2, DO2 * 2], .07, .25, { v: .15, tipo: 'sine' }); },
    invito() { for (const d of [0, .3]) { nota(d, .14, LA, { v: .22, tipo: 'sine' }); nota(d + .12, .2, DO2 * 1.122, { v: .22, tipo: 'sine' }); } }
  };
  const ultimi = {};
  function suona(nome, dati) {
    if (!acceso || !ac || document.hidden || !Object.hasOwn(SUONI, nome)) return;
    const n = Date.now(); if (n - (ultimi[nome] || 0) < (nome === 'strofina' ? 130 : 45)) return; ultimi[nome] = n;
    if (ac.state === 'running') SUONI[nome](dati);
    // Primo tocco: l'audio si sta ancora accendendo
    else ac.resume().then(() => { if (acceso && Date.now() - n < 500) SUONI[nome](dati); }).catch(() => {});
  }
  window.Suoni = {
    suona, nomi: Object.keys(SUONI),
    get acceso() { return acceso; },
    cambia() { acceso = !acceso; try { localStorage.setItem(CHIAVE, acceso ? 'si' : 'no'); } catch {} if (acceso) sblocca(); else if (ac) ac.suspend().catch(() => {}); return acceso; }
  };
})();
