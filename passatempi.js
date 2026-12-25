// Giochi tranquilli, senza tempo e senza stancarsi: puzzle, indovinelli e disegni da colorare.
window.Passatempi = (function () {
  const LINEA = '#4a1d22', W = 640, H = 560;
  const $ = id => document.getElementById(id);
  const caso = v => v[Math.floor(Math.random() * v.length)];
  const mescola = v => { v = v.slice(); for (let i = v.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)), t = v[i]; v[i] = v[j]; v[j] = t; } return v; };
  const crea = (tag, testo, classe) => { const e = document.createElement(tag); if (testo) e.textContent = testo; if (classe) e.className = classe; return e; };
  const bottone = (testo, fa, classe) => { const b = crea('button', testo, classe); b.type = 'button'; b.onclick = fa; return b; };

  /* ---------- Indovinelli ----------
     [domanda, risposta giusta, due sbagliate, aiuto, festa]. Se le risposte sono specie si mostrano i ritratti. */
  const INDOVINELLI = [
    ['Faccio le fusa se sono contento e dormo in una cesta. Chi sono?', 'gatto', 'cane', 'tartaruga', 'Ha i baffi e le orecchie a punta.'],
    ['Scodinzolo quando torni a casa e corro a prendere la palla. Chi sono?', 'cane', 'topo', 'gatto', 'Per salutarti fa bau.'],
    ['Porto la casa sulla schiena e non ho mai fretta. Chi sono?', 'tartaruga', 'coniglio', 'topo', 'Se ha paura si nasconde nel guscio.'],
    ['Sono piccolo, ho la coda lunga e vivo dentro un muro. Chi sono?', 'topo', 'coniglio', 'cane', 'Si dice che ami il formaggio.'],
    ['Ho un corno solo in mezzo alla fronte e la criniera colorata. Chi sono?', 'unicorno', 'renna', 'drago', 'Sembra un cavallo, ma è magico.'],
    ['Ho le ali e soffio fuoco, ma con gli amici sono gentile. Chi sono?', 'drago', 'unicorno', 'tartaruga', 'Custodisce un tesoro in una grotta.'],
    ['Le mie piume sono rosse come il fuoco, e dalle ceneri rinasco. Chi sono?', 'fenice', 'drago', 'germoglio', 'È un uccello delle leggende.'],
    ['Sono grande, peloso e adoro la neve. Vivo in un igloo. Chi sono?', 'yeti', 'renna', 'fantasmino', 'Lo chiamano anche abominevole uomo delle nevi.'],
    ['Attraverso i muri e abito in soffitta. Ma non voglio farti paura! Chi sono?', 'fantasmino', 'topo', 'yeti', 'Dice sempre buuu.'],
    ['Ho una fogliolina in testa e per crescere mi serve il sole. Chi sono?', 'germoglio', 'tartaruga', 'fenice', 'Vive in una serra.'],
    ['Ho orecchie lunghissime e faccio grandi salti. Chi sono?', 'coniglio', 'gatto', 'renna', 'È ghiotto di carote.'],
    ['Ho le corna come rami e tiro la slitta nella notte. Chi sono?', 'renna', 'unicorno', 'cane', 'Lavora con Babbo Natale.'],
    ['Chi di noi è il più lento a camminare?', 'tartaruga', 'cane', 'coniglio', 'Nella favola, però, vince la gara con la lepre.'],
    ['Chi di noi ha le piume?', 'fenice', 'gatto', 'yeti', 'È rossa come il fuoco.'],
    ['Chi di noi è stato un seme?', 'germoglio', 'unicorno', 'topo', 'Se lo annaffi, cresce.'],
    ['Chi di noi non lascia impronte?', 'fantasmino', 'drago', 'cane', 'Non cammina: vola piano.'],
    ['Chi di noi ha un guscio?', 'tartaruga', 'drago', 'gatto', 'È verde e tranquilla.'],
    ['Cado dal cielo d’inverno, sono bianca e silenziosa. Cosa sono?', 'La neve', 'La pioggia', 'La sabbia', 'Con me si fanno i pupazzi.'],
    ['Ho sette colori e arrivo dopo la pioggia, se c’è il sole. Cosa sono?', 'L’arcobaleno', 'La nebbia', 'Il tramonto', 'Ho la forma di un arco.'],
    ['Di notte brillo in cielo insieme a tantissime sorelle. Cosa sono?', 'Una stella', 'Una nuvola', 'Una lampadina', 'In un gioco le raccogli al volo.'],
    ['Cambio forma ogni sera: a volte tonda, a volte una fettina. Cosa sono?', 'La luna', 'Il sole', 'Una stella', 'Si vede soprattutto di notte.'],
    ['Più mi asciughi, più mi bagno. Cosa sono?', 'L’asciugamano', 'La spugna', 'L’ombrello', 'Serve dopo il bagno.'],
    ['Mi apri quando piove e mi chiudi quando torna il sole. Cosa sono?', 'L’ombrello', 'La finestra', 'Il cappello', 'Tiene la testa asciutta.'],
    ['Ho il guscio, ma non sono una tartaruga. Da me nasce il tuo cucciolo. Cosa sono?', 'L’uovo', 'La noce', 'La conchiglia', 'Toccalo e si schiude.'],
    ['Sono arancione, cresco sotto terra e faccio bene. Cosa sono?', 'La carota', 'L’arancia', 'La zucca', 'Il coniglio ne va matto.'],
    ['Cammino di lato sulla sabbia e ho due pinze. Chi sono?', 'Il granchio', 'Il gabbiano', 'La medusa', 'Lo salti nel gioco della spiaggia.'],
    ['Ho i denti ma non mordo mai. Cosa sono?', 'Il pettine', 'Lo squalo', 'Il cucchiaio', 'Mette in ordine il pelo.'],
    ['Ho un letto, ma non dormo mai. Corro sempre verso il mare. Cosa sono?', 'Il fiume', 'Il cuscino', 'Il vento', 'In autunno ci si va in canoa.'],
    ['Salgo in cielo con l’aria calda e porto un cestino. Cosa sono?', 'La mongolfiera', 'L’aquilone', 'La nuvola', 'Si guida in vacanza, in primavera.'],
    ['In quale stagione gli alberi perdono le foglie?', 'In autunno', 'In estate', 'In primavera', 'È anche la stagione delle castagne.'],
    ['In quale stagione tornano i fiori e le farfalle?', 'In primavera', 'In inverno', 'In autunno', 'Viene subito dopo l’inverno.'],
    ['Prima sono un bruco, poi mi spuntano le ali. Chi sono?', 'La farfalla', 'L’ape', 'La lumaca', 'Vola di fiore in fiore.'],
    ['Lavoro tra i fiori e preparo il miele. Chi sono?', 'L’ape', 'La farfalla', 'La formica', 'È gialla e nera.'],
    ['Resto sempre in un angolo, eppure giro il mondo. Cosa sono?', 'Il francobollo', 'La valigia', 'La trottola', 'Si attacca alle cartoline.'],
    ['Che cosa diventa più grande quanto più ne togli?', 'Un buco', 'Una torta', 'Una pietra', 'Pensa a quando scavi nella sabbia.'],
    ['Sono verde tutto l’anno e a dicembre mi riempi di palline. Cosa sono?', 'L’abete', 'Il cactus', 'Il tulipano', 'In punta ho una stella.', 'natale'],
    ['Porto i regali e viaggio in una notte sola. Chi sono?', 'Babbo Natale', 'La Befana', 'Il postino', 'Ha la barba bianca.', 'natale'],
    ['Arrivo il 6 gennaio a cavallo di una scopa. Chi sono?', 'La Befana', 'Babbo Natale', 'Lo spazzacamino', 'Riempie le calze.', 'natale'],
    ['Non batto, eppure mi disegni per dire ti voglio bene. Cosa sono?', 'Un cuore di carta', 'Un tamburo', 'Un orologio', 'Di solito è rosso.', 'valentino'],
    ['Mi butti in aria a manciate e ricado di mille colori. Cosa sono?', 'I coriandoli', 'Le foglie', 'La neve', 'A Carnevale riempiono le strade.', 'carnevale'],
    ['Mi metti sul viso e nessuno ti riconosce. Cosa sono?', 'La maschera', 'La sciarpa', 'Il fazzoletto', 'Si usa a Carnevale.', 'carnevale'],
    ['Sono di cioccolato e dentro nascondo una sorpresa. Cosa sono?', 'L’uovo di Pasqua', 'La torta', 'Il gelato', 'Ha un guscio che si mangia.', 'pasqua'],
    ['Sono freddo e dolce, e al sole mi sciolgo. Cosa sono?', 'Il gelato', 'Il ghiacciolo sul tetto', 'La marmellata', 'Sta su un cono.', 'ferragosto'],
    ['Sono arancione, ho un sorriso intagliato e una luce dentro. Cosa sono?', 'La zucca', 'La lanterna del faro', 'L’arancia', 'Si accende ad Halloween.', 'halloween']
  ];

  /* ---------- Disegni da colorare ---------- */
  const SFONDO = { gatto: 'prato', cane: 'prato', drago: 'castello', germoglio: 'prato', unicorno: 'arcobaleno', fenice: 'castello', fantasmino: 'notte', yeti: 'neve', tartaruga: 'mare', topo: 'notte', renna: 'neve', coniglio: 'arcobaleno' };
  const COLORI = [['Rosso', '#e8453c'], ['Arancione', '#f79a3a'], ['Giallo', '#ffd84d'], ['Verde chiaro', '#a6d96a'], ['Verde', '#3fa65b'], ['Celeste', '#8fd6f2'], ['Blu', '#3f7fd6'], ['Viola', '#9a6bd8'], ['Rosa', '#f79cc0'], ['Marrone', '#a06a42'], ['Grigio', '#a9acb8'], ['Bianco', '#ffffff']];
  // Sfondi piatti, a zone chiuse: ogni zona si colora con un tocco
  function sfondo(c, tipo) {
    const forma = (colore, f, spesso = 5) => { c.beginPath(); f(); c.fillStyle = colore; c.fill(); if (spesso) { c.lineWidth = spesso; c.strokeStyle = LINEA; c.stroke(); } };
    const tondo = (x, y, r, col) => forma(col, () => c.arc(x, y, r, 0, 7));
    const nuvola = (x, y, k) => forma('#f4f8fb', () => { c.moveTo(x - 60 * k, y + 22 * k); c.bezierCurveTo(x - 100 * k, y + 20 * k, x - 90 * k, y - 26 * k, x - 48 * k, y - 18 * k); c.bezierCurveTo(x - 36 * k, y - 60 * k, x + 24 * k, y - 60 * k, x + 34 * k, y - 22 * k); c.bezierCurveTo(x + 84 * k, y - 34 * k, x + 98 * k, y + 20 * k, x + 58 * k, y + 22 * k); c.closePath(); });
    const collina = (y, alto, col) => forma(col, () => { c.moveTo(-10, y + alto); c.quadraticCurveTo(W * .3, y - alto, W * .55, y); c.quadraticCurveTo(W * .8, y + alto, W + 10, y - alto * .4); c.lineTo(W + 10, H + 10); c.lineTo(-10, H + 10); c.closePath(); });
    const fiore = (x, y, col) => { c.lineWidth = 6; c.strokeStyle = LINEA; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 62); c.stroke(); for (let i = 0; i < 5; i++) { const a = i * Math.PI * .4 - Math.PI / 2; tondo(x + Math.cos(a) * 21, y + Math.sin(a) * 21, 15, col); } tondo(x, y, 13, '#ffe9a0'); };
    const stella = (x, y, r) => forma('#ffeeb0', () => { for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * .48 : r; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); });
    const abete = (x, y, k) => { forma('#b88a60', () => c.rect(x - 11 * k, y - 4, 22 * k, 38 * k)); for (const [d, w] of [[0, 62], [-46, 50], [-88, 36]]) forma('#bfe0c2', () => { c.moveTo(x - w * k, y + d * k); c.lineTo(x, y + (d - 70) * k); c.lineTo(x + w * k, y + d * k); c.closePath(); }); };
    c.fillStyle = tipo === 'notte' ? '#dfe0f6' : '#e4f3fb'; c.fillRect(0, 0, W, H);
    c.lineJoin = c.lineCap = 'round';
    if (tipo === 'prato') { tondo(92, 88, 46, '#fff0b8'); nuvola(300, 78, .85); nuvola(540, 112, .8); collina(330, 60, '#dff0cf'); collina(430, 34, '#cfe8b8'); fiore(86, 398, '#fbd6e2'); fiore(560, 392, '#dcd2f5'); fiore(500, 452, '#fde0c0'); fiore(150, 462, '#fbeeb8'); }
    if (tipo === 'arcobaleno') { ['#fbd0cc', '#fde0c0', '#fff0b8', '#d4ecc6', '#cfe6f7', '#ddd2f3'].forEach((col, i) => tondo(W / 2, 372, 330 - i * 34, col)); tondo(W / 2, 372, 126, '#e4f3fb'); collina(400, 30, '#dff0cf'); nuvola(74, 380, .8); nuvola(566, 380, .8); fiore(120, 456, '#fbd6e2'); fiore(520, 456, '#dcd2f5'); }
    if (tipo === 'castello') { nuvola(110, 84, .7); nuvola(548, 74, .7); collina(380, 40, '#dff0cf'); for (const x of [70, 482]) { forma('#eae0ea', () => c.rect(x, 210, 88, 210)); forma('#fbd0cc', () => { c.moveTo(x - 16, 210); c.lineTo(x + 44, 112); c.lineTo(x + 104, 210); c.closePath(); }); forma('#fff0b8', () => { c.moveTo(x + 28, 300); c.lineTo(x + 28, 268); c.arc(x + 44, 268, 16, Math.PI, 0); c.lineTo(x + 60, 300); c.closePath(); }); } forma('#e4d8c8', () => c.rect(-10, 420, W + 20, 150)); for (let i = 0; i < 4; i++) stella([52, 138, 502, 588][i], [506, 482, 482, 506][i], 24); }
    if (tipo === 'notte') { forma('#fff0b8', () => { c.arc(96, 96, 52, .6, 5.2); c.bezierCurveTo(80, 60, 84, 118, 96 + Math.cos(.6) * 52, 96 + Math.sin(.6) * 52); c.closePath(); }); [[230, 60, 24], [360, 44, 18], [500, 66, 28], [590, 150, 20], [44, 210, 20], [560, 250, 24], [90, 300, 22]].forEach(q => stella(q[0], q[1], q[2])); collina(420, 36, '#d6d3ea'); abete(70, 440, .8); abete(574, 446, .8); }
    if (tipo === 'neve') { nuvola(120, 78, .7); nuvola(520, 84, .8); forma('#dfe8f2', () => { c.moveTo(-20, 400); c.lineTo(160, 160); c.lineTo(300, 340); c.lineTo(450, 130); c.lineTo(W + 30, 400); c.closePath(); }); forma('#f6fbff', () => { c.moveTo(113, 223); c.lineTo(160, 160); c.lineTo(209, 223); c.lineTo(180, 210); c.lineTo(160, 234); c.lineTo(138, 212); c.closePath(); }); collina(400, 34, '#eef5fa'); abete(72, 430, 1); abete(566, 436, 1); }
    if (tipo === 'mare') { tondo(540, 86, 46, '#fff0b8'); nuvola(150, 82, .85); forma('#cfe9f5', () => c.rect(-10, 250, W + 20, 200)); forma('#fbd0cc', () => { c.moveTo(80, 292); c.lineTo(230, 292); c.lineTo(204, 334); c.lineTo(106, 334); c.closePath(); }); forma('#fdf3dc', () => { c.moveTo(150, 284); c.lineTo(150, 170); c.lineTo(222, 284); c.closePath(); }); forma('#f8e6c0', () => { c.moveTo(-10, 420); c.quadraticCurveTo(170, 372, 330, 404); c.quadraticCurveTo(500, 436, W + 10, 384); c.lineTo(W + 10, H + 10); c.lineTo(-10, H + 10); c.closePath(); }); stella(92, 486, 32); stella(556, 494, 26); tondo(540, 420, 34, '#fbd6e2'); c.beginPath(); c.moveTo(506, 420); c.quadraticCurveTo(540, 398, 574, 420); c.stroke(); }
  }

  function avvia(o) {
    const { R, D } = o, f = $('calmi'), corpo = $('calcorpo'), titolo = $('calt');
    let apri = null;
    const foglio = () => { const v = crea('canvas'); v.width = W; v.height = H; return v; };
    const disegna = (v, fa, senzaOmbre) => { const c = v.getContext('2d'); c.save(); c.setTransform(2, 0, 0, 2, 0, 0); D.usa(c, true, senzaOmbre); try { fa(c); } finally { c.restore(); o.ripristina(); } };
    const ritratto = specie => { const v = crea('canvas'); D.still(v, { specie, fase: 'bambino', umore: 'felice' }); return v; };
    const dice = (e, t) => { if (e.textContent !== t) e.textContent = t; };
    const pagina = (t, ...cose) => { titolo.textContent = t; corpo.innerHTML = ''; cose.forEach(x => corpo.append(x)); f.scrollTop = 0; };
    const dove = (v, e) => { const b = v.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * W, (e.clientY - b.top) / b.height * H]; };

    /* ----- Puzzle: si scambiano due pezzi; quelli giusti restano fermi ----- */
    const TAGLI = { facile: ['Facile, 6 pezzi', 3, 2, 3], medio: ['Medio, 12 pezzi', 4, 3, 5], difficile: ['Difficile, 20 pezzi', 5, 4, 8] };
    function figura() {
      const s = o.stato(), v = foglio(), luogo = caso(['prato', 'parco', 'spiaggia', 'vacanza']), amici = mescola(Object.keys(R.SPECIE).filter(k => k !== s.specie));
      disegna(v, () => {
        D.sky({ st: o.scena().st, ora: caso(['giorno', 'giorno', 'tramonto']), me: caso(['sereno', 'nuvole']) }, false, luogo, s.specie);
        D.pet(25, 92, { specie: amici[0], fase: 'bambino', umore: 'felice', scala: .95 });
        D.pet(103, 92, { specie: amici[1], fase: 'ragazzo', umore: 'felice', scala: .85 });
        D.pet(64, 103, { specie: s.specie, colore: s.colore, fase: s.fase, indosso: s.indosso, umore: 'felice', scala: .95 });
      });
      return v;
    }
    function scegliPuzzle() {
      const v = figura(), d = crea('div', '', 'calscelte');
      Object.keys(TAGLI).forEach(k => d.append(bottone(TAGLI[k][0], () => puzzle(v, k))));
      pagina('Puzzle', crea('p', 'Rimetti insieme la figura. Scegli quanti pezzi vuoi.'), v, d, bottone('Cambia figura', scegliPuzzle, 'chiaro'));
    }
    function puzzle(img, k) {
      const nx = TAGLI[k][1], ny = TAGLI[k][2], n = nx * ny, v = foglio(), t = crea('p', '', 'caltesto'), a = W / nx, b = H / ny, c = v.getContext('2d');
      // Due pezzi che sembrano uguali (solo cielo) valgono lo stesso
      const mini = crea('canvas'), mc = mini.getContext('2d'), LM = 12; mini.width = nx * LM; mini.height = ny * LM; mc.drawImage(img, 0, 0, mini.width, mini.height);
      const campioni = Array.from({ length: n }, (_, i) => mc.getImageData(i % nx * LM, Math.floor(i / nx) * LM, LM, LM).data);
      const tipo = campioni.map((q, i) => campioni.findIndex((r, j) => j === i || j < i && q.every((x, k) => Math.abs(x - r[k]) < 7)));
      const giusto = i => tipo[pezzi[i]] === tipo[i], fatti = () => pezzi.filter((x, i) => giusto(i)).length;
      let prove = 0, pezzi, preso = -1, mosse = 0, guarda = false, finito = false;
      do pezzi = mescola(Array.from({ length: n }, (_, i) => i)); while (fatti() > n / 6 && ++prove < 80);
      t.setAttribute('role', 'status'); v.tabIndex = 0; v.setAttribute('role', 'img'); v.setAttribute('aria-label', 'Puzzle. Frecce per spostarti, invio per scegliere un pezzo.');
      let fuoco = -1;
      function mostra() {
        if (guarda || finito) { c.drawImage(img, 0, 0); return; }
        for (let i = 0; i < n; i++) {
          const x = i % nx * a, y = Math.floor(i / nx) * b, p = pezzi[i];
          c.drawImage(img, p % nx * a, Math.floor(p / nx) * b, a, b, x, y, a, b);
          if (!giusto(i)) { c.lineWidth = 5; c.strokeStyle = '#fff3dc'; c.strokeRect(x + 2.5, y + 2.5, a - 5, b - 5); }
        }
        for (const [i, col] of [[fuoco, '#ffffff'], [preso, '#e0363b']]) if (i >= 0) { c.lineWidth = 12; c.strokeStyle = col; c.strokeRect(i % nx * a + 6, Math.floor(i / nx) * b + 6, a - 12, b - 12); }
      }
      function scambia(i, j) {
        const x = pezzi[i]; pezzi[i] = pezzi[j]; pezzi[j] = x; mosse++; preso = -1;
        const ok = giusto(i) || giusto(j); o.suona(ok ? 'presa' : 'carta');
        if (fatti() === n) {
          finito = true; mostra(); const premio = o.premia('puzzle', TAGLI[k][3]);
          dice(t, `Evviva, puzzle finito in ${mosse} mosse! ${premio}`); vedi.replaceWith(bottone('Un altro puzzle', scegliPuzzle)); ricomincia.replaceWith(bottone('Altri giochi', indice, 'chiaro')); return;
        }
        stato(); mostra();
      }
      const stato = () => dice(t, `Pezzi a posto: ${fatti()} di ${n}. ${preso < 0 ? 'Tocca un pezzo.' : 'Ora tocca dove metterlo.'}`);
      function scegli(i) {
        if (finito || guarda || i < 0 || i >= n || giusto(i)) return;
        if (preso < 0) { preso = i; o.suona('clic'); } else if (preso === i) preso = -1; else { scambia(preso, i); return; }
        stato(); mostra();
      }
      const casella = e => { const [x, y] = dove(v, e); return x < 0 || y < 0 || x >= W || y >= H ? -1 : Math.floor(y / b) * nx + Math.floor(x / a); };
      let giu = -1;
      v.onpointerdown = e => { giu = casella(e); fuoco = -1; if (v.setPointerCapture) try { v.setPointerCapture(e.pointerId); } catch (x) { /* non serve */ } scegli(giu); };
      // Va bene anche trascinare il pezzo fino al suo posto
      v.onpointerup = e => { const i = casella(e); if (giu >= 0 && i !== giu && preso === giu) scegli(i); giu = -1; };
      v.onpointercancel = () => { giu = -1; };
      v.onkeydown = e => { const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -nx, ArrowDown: nx }[e.key]; if (d) { e.preventDefault(); fuoco = fuoco < 0 ? 0 : (fuoco + d + n) % n; mostra(); } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); scegli(fuoco); } };
      const vedi = bottone('Guarda la figura', () => { guarda = !guarda; vedi.textContent = guarda ? 'Torna al puzzle' : 'Guarda la figura'; mostra(); }, 'chiaro');
      const ricomincia = bottone('Altra figura', scegliPuzzle, 'chiaro'), d = crea('div', '', 'due'); d.append(vedi, ricomincia);
      stato(); mostra(); pagina('Puzzle', t, v, d);
    }

    /* ----- Indovinelli: cinque alla volta, si può riprovare ----- */
    const VISTI = 'cucciolo-indovinelli';
    function indovinelli() {
      const feste = o.feste().map(x => x.id); let visti = [];
      try { visti = JSON.parse(localStorage.getItem(VISTI)) || []; } catch (e) { visti = []; }
      if (!Array.isArray(visti)) visti = [];
      const buoni = INDOVINELLI.map((q, i) => i).filter(i => !INDOVINELLI[i][5] || feste.includes(INDOVINELLI[i][5]));
      const nuovi = buoni.filter(i => !visti.includes(i)); if (nuovi.length < 5) visti = [];
      const lista = mescola(nuovi).concat(mescola(buoni.filter(i => !nuovi.includes(i)))).slice(0, 5);
      try { localStorage.setItem(VISTI, JSON.stringify(visti.concat(lista).slice(-60))); } catch (e) { /* si gioca lo stesso */ }
      let k = 0, punti = 0;
      function fine() {
        const premio = o.premia('indovinelli', Math.max(1, punti)); o.suona('fine');
        const d = crea('div', '', 'due'); d.append(bottone('Altri cinque', indovinelli), bottone('Altri giochi', indice, 'chiaro'));
        pagina('Indovinelli', crea('p', `${punti === 5 ? 'Evviva, li sai tutti!' : 'Finito, ben fatto!'} Al primo colpo: ${punti} su 5. ${premio}`, 'caltesto'), ritratto(o.stato().specie), d);
      }
      function domanda() {
        const q = INDOVINELLI[lista[k]], animali = Object.hasOwn(R.SPECIE, q[1]), d = crea('div', '', animali ? 'calritratti' : 'calscelte'), t = crea('p', '', 'calaiuto');
        let primo = true, chiuso = false; t.setAttribute('role', 'status');
        mescola([q[1], q[2], q[3]]).forEach(r => {
          const b = bottone(animali ? '' : r, () => {
            if (chiuso) return;
            if (r === q[1]) { chiuso = true; if (primo) punti++; b.classList.add('giusto'); o.suona('presa'); dice(t, primo ? 'Giusto, al primo colpo!' : 'Giusto!'); avanti.hidden = false; if (avanti.scrollIntoView) avanti.scrollIntoView({ block: 'nearest' }); }
            else { primo = false; b.disabled = true; o.suona('clic'); dice(t, `Quasi! Un aiuto: ${q[4]}`); }
          });
          if (animali) b.append(ritratto(r), crea('span', R.SPECIE[r]));
          d.append(b);
        });
        const avanti = bottone(k < 4 ? 'Avanti' : 'Vedi il risultato', () => { k++; if (k < 5) domanda(); else fine(); }); avanti.hidden = true;
        pagina(`Indovinello ${k + 1} di 5`, crea('p', q[0], 'caldomanda'), d, t, avanti);
      }
      domanda();
    }

    /* ----- Da colorare: ogni zona chiusa del disegno prende il colore scelto ----- */
    const COLORATI = 'cucciolo-colori';
    const leggi = () => { try { const d = JSON.parse(localStorage.getItem(COLORATI)); return d && typeof d === 'object' ? d : {}; } catch (e) { return {}; } };
    function scrivi(sp, tocchi) { const d = leggi(); d[sp] = tocchi; try { localStorage.setItem(COLORATI, JSON.stringify(d)); } catch (e) { /* resta aperto finché non si chiude */ } }
    function scegliDisegno() {
      const d = crea('div', '', 'calritratti'), fatti = leggi();
      Object.keys(R.SPECIE).forEach(k => { const b = bottone('', () => colora(k)); b.append(ritratto(k), crea('span', R.SPECIE[k]), crea('small', Array.isArray(fatti[k]) && fatti[k].length ? 'iniziato' : '')); d.append(b); });
      pagina('Da colorare', crea('p', 'Chi vuoi colorare?'), d, bottone('Altri giochi', indice, 'chiaro'));
    }
    // Dal disegno a colori ricava i contorni e il numero di zona di ogni punto
    function zone(sp) {
      const v = foglio(), c = v.getContext('2d'); c.save(); sfondo(c, SFONDO[sp]); c.restore();
      disegna(v, () => D.pet(64, 105, { specie: sp, fase: 'bambino', umore: 'sereno', scala: 1.3 }), true);
      const p = c.getImageData(0, 0, W, H).data, N = W * H, z = new Int16Array(N), linea = new Uint8Array(N), pila = new Int32Array(N), col = new Int32Array(N);
      for (let i = 0; i < N; i++) { const l = .3 * p[i * 4] + .59 * p[i * 4 + 1] + .11 * p[i * 4 + 2]; linea[i] = Math.max(0, Math.min(255, (225 - l) / 175 * 255)); col[i] = p[i * 4] << 16 | p[i * 4 + 1] << 8 | p[i * 4 + 2]; if (l < 62) z[i] = -1; }
      const simile = (a, b) => Math.abs((a >> 16) - (b >> 16)) + Math.abs((a >> 8 & 255) - (b >> 8 & 255)) + Math.abs((a & 255) - (b & 255)) < 7;
      let num = 0, fila = [];
      for (let i = 0; i < N; i++) {
        if (z[i]) continue;
        let n = 1, k = 0; pila[0] = i; z[i] = ++num;
        while (k < n) { const q = pila[k++], x = q % W; for (const r of [x ? q - 1 : -1, x < W - 1 ? q + 1 : -1, q - W, q + W]) if (r >= 0 && r < N && !z[r] && simile(col[r], col[i])) { z[r] = num; pila[n++] = r; } }
        // Una striscia sottile o un puntino non è una zona, è il bordo sfumato di una linea
        let dentro = 0; for (k = 0; k < n && dentro < 40; k++) { const q = pila[k]; if (z[q - 1] === num && z[q + 1] === num && z[q - W] === num && z[q + W] === num) dentro++; }
        if (dentro < 40) { for (k = 0; k < n; k++) z[pila[k]] = -1; num--; } else for (k = 0; k < n; k++) linea[pila[k]] = 0;
      }
      // I bordi sfumati prendono la zona più vicina, così il colore arriva fin sotto la linea
      const bordo = new Uint8Array(N);
      for (let i = 0; i < N; i++) if (z[i] < 0) { bordo[i] = 1; const x = i % W; for (const r of [x ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) if (r >= 0 && r < N && z[r] > 0) { fila.push(i); break; } }
      for (let giro = 0; giro < 14 && fila.length; giro++) {
        const dopo = [], presi = [];
        for (const i of fila) { if (z[i] > 0) continue; const x = i % W; for (const r of [x ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) if (r >= 0 && r < N && z[r] > 0) { presi.push(i, z[r]); break; } }
        for (let j = 0; j < presi.length; j += 2) z[presi[j]] = presi[j + 1];
        for (let j = 0; j < presi.length; j += 2) { const i = presi[j], x = i % W; for (const r of [x ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) if (r >= 0 && r < N && z[r] < 0) dopo.push(r); }
        fila = dopo;
      }
      // Dove due colori si toccano senza contorno serve comunque una linea sottile
      for (let i = 0; i < N; i++) if (bordo[i] ? linea[i] < 110 : z[i] > 0 && (i % W < W - 1 && !bordo[i + 1] && z[i + 1] !== z[i] || i + W < N && !bordo[i + W] && z[i + W] !== z[i])) linea[i] = 110;
      return { z, linea, num };
    }
    function colora(sp) {
      const m = zone(sp), v = foglio(), c = v.getContext('2d'), im = c.createImageData(W, H), t = crea('p', '', 'caltesto'), rgb = COLORI.map(q => [1, 3, 5].map(i => parseInt(q[1].slice(i, i + 2), 16)));
      const L = [1, 3, 5].map(i => parseInt(LINEA.slice(i, i + 2), 16)), tinte = new Uint8Array(m.num + 1).fill(COLORI.length - 1);
      let tocchi = (leggi()[sp] || []), scelto = 0, premiati = 0; if (!Array.isArray(tocchi)) tocchi = [];
      tocchi = tocchi.filter(q => Array.isArray(q) && Number.isInteger(q[0]) && q[0] >= 0 && q[0] < W * H && COLORI[q[1]]);
      const mostra = () => { const p = im.data; for (let i = 0; i < m.z.length; i++) { const q = rgb[m.z[i] > 0 ? tinte[m.z[i]] : COLORI.length - 1], a = m.linea[i] / 255; for (let k = 0; k < 3; k++) p[i * 4 + k] = q[k] + (L[k] - q[k]) * a; p[i * 4 + 3] = 255; } c.putImageData(im, 0, 0); };
      const rifai = () => { tinte.fill(COLORI.length - 1); tocchi.forEach(q => { if (m.z[q[0]] > 0) tinte[m.z[q[0]]] = q[1]; }); mostra(); annulla.disabled = !tocchi.length; };
      const colorate = () => { let n = 0; for (let i = 1; i <= m.num; i++) if (tinte[i] !== COLORI.length - 1) n++; return n; };
      function vicino(x, y) { x = Math.round(x); y = Math.round(y); for (let r = 0; r < 22; r += 2) for (let g = 0; g < (r ? 12 : 1); g++) { const u = Math.round(x + Math.cos(g * Math.PI / 6) * r), w = Math.round(y + Math.sin(g * Math.PI / 6) * r), i = w * W + u; if (u >= 0 && w >= 0 && u < W && w < H && m.z[i] > 0 && m.linea[i] < 60) return i; } return -1; }
      v.setAttribute('role', 'img'); v.setAttribute('aria-label', `${R.SPECIE[sp]} da colorare`);
      v.onpointerdown = e => { const q = dove(v, e), i = vicino(q[0], q[1]); if (i < 0 || tinte[m.z[i]] === scelto) return; tocchi = tocchi.filter(q => m.z[q[0]] !== m.z[i]); tocchi.push([i, scelto]); scrivi(sp, tocchi); o.suona('bolla'); rifai(); dice(t, 'Scegli un colore e tocca una parte del disegno.'); };
      const tavolozza = crea('div', '', 'tavolozza'); tavolozza.setAttribute('role', 'group'); tavolozza.setAttribute('aria-label', 'Colori');
      COLORI.forEach((q, i) => { const b = bottone('', () => { scelto = i; [...tavolozza.children].forEach((x, k) => x.setAttribute('aria-pressed', k === i)); }); b.style.background = q[1]; b.setAttribute('aria-label', q[0]); b.setAttribute('aria-pressed', !i); tavolozza.append(b); });
      const annulla = bottone('Annulla', () => { tocchi.pop(); scrivi(sp, tocchi); rifai(); }, 'chiaro');
      const pronto = bottone('Ho finito', () => {
        const n = colorate();
        if (n < 5) { dice(t, 'Colora almeno 5 parti, poi me lo mostri.'); return; }
        if (n - premiati < 5) { dice(t, 'Che bello! Colora ancora un po’, o scegli un altro disegno.'); return; }
        premiati = n; o.suona('fine'); dice(t, `Che bel disegno! ${o.premia('colora', 5)}`);
      });
      const d = crea('div', '', 'due'), d2 = crea('div', '', 'due'); d.append(annulla, pronto);
      d2.append(bottone('Ricomincia', () => { tocchi = []; scrivi(sp, tocchi); rifai(); dice(t, 'Foglio pulito: si ricomincia.'); }, 'chiaro'), bottone('Altro disegno', scegliDisegno, 'chiaro'));
      pagina('Da colorare', t, v, tavolozza, d, d2); dice(t, 'Scegli un colore e tocca una parte del disegno.'); rifai(); premiati = colorate();
    }

    const GIOCHI = { puzzle: ['Puzzle', scegliPuzzle], indovinelli: ['Indovinelli', indovinelli], colora: ['Da colorare', scegliDisegno] };
    function indice() { const d = crea('div', '', 'calscelte'); Object.keys(GIOCHI).forEach(k => d.append(bottone(GIOCHI[k][0], GIOCHI[k][1]))); pagina('Giochi tranquilli', crea('p', 'Senza fretta e senza stancarsi.'), d); }
    apri = k => { (GIOCHI[k] ? GIOCHI[k][1] : indice)(); f.showModal(); f.scrollTop = 0; };
    $('calx').onclick = () => f.close();
    // L'evento arriva un attimo dopo: se nel frattempo è stata riaperta, non si svuota
    f.addEventListener('close', () => { if (!f.open) corpo.innerHTML = ''; });
    return { apri, giochi: Object.keys(GIOCHI).map(k => ({ id: k, titolo: GIOCHI[k][0] })) };
  }
  return { avvia, INDOVINELLI };
})();
