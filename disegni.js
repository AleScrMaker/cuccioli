// Tutta la grafica in stile cartone, disegnata su canvas senza immagini esterne.
// Chi chiama usa coordinate 128×112; qui dentro il foglio misura 320×280 (fattore 2,5).
(function () {
  const K = '#4a1d22', U = 2.5;
  let c, calm = false;
  const now = () => calm ? 0 : Date.now();
  const cache = new Map();
  const path = d => { let p = cache.get(d); if (!p) cache.set(d, p = new Path2D(d)); return p; };
  const mix = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');

  let lw = 5;
  function paint(p, fill, w) {
    if (fill) { c.fillStyle = fill; c.fill(p); }
    if (w) { c.lineWidth = w; c.strokeStyle = K; c.stroke(p); }
  }
  // Forma con contorno; P senza contorno
  const S = (d, fill, w = lw) => paint(path(d), fill, w);
  const P = (d, fill) => paint(path(d), fill, 0);
  function E(x, y, a, b, fill, w = 0, rot = 0) {
    c.beginPath(); c.ellipse(x, y, a, b, rot, 0, 7);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (w) { c.lineWidth = w; c.strokeStyle = K; c.stroke(); }
  }
  function L(d, col, w) { c.strokeStyle = col; c.lineWidth = w; c.stroke(path(d)); }
  function twin(f) { f(-1); c.save(); c.translate(320, 0); c.scale(-1, 1); f(1); c.restore(); }
  function clip(d, f) { c.save(); c.clip(path(d)); f(); c.restore(); }
  function at(x, y, k, f, rot = 0) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(k, k); f(); c.restore(); }
  function alpha(a, f) { const o = c.globalAlpha; c.globalAlpha = o * a; f(); c.globalAlpha = o; }

  /* ---------- Animali. Disegnati attorno a x=160, piedi a y=254 ---------- */
  const PAL = {
    gatto: { m: '#f6a14f', d: '#d97a2b', b: '#fff3dc', i: '#f7a3a0' }, cane: { m: '#e3b07c', d: '#b0764a', b: '#fff3dc', i: '#f7a3a0' },
    drago: { m: '#a57be3', d: '#7a50bd', b: '#e6d6fb', i: '#ff9d5c' }, germoglio: { m: '#ffd04a', d: '#e6a21f', b: '#fff1bd', i: '#3fae6a' },
    unicorno: { m: '#fff0f7', d: '#e6b7d4', b: '#ffffff', i: '#f7b6d2' }, fenice: { m: '#f7663a', d: '#cf3f1d', b: '#ffd9a0', i: '#ffc93a' },
    fantasmino: { m: '#f3f4ff', d: '#c3c8ee', b: '#ffffff', i: '#c3c8ee' }, yeti: { m: '#bfe6f5', d: '#86bdd8', b: '#f4fdff', i: '#fff3dc' },
    tartaruga: { m: '#a5dc8a', d: '#6cb35c', b: '#f8efc0', i: '#c98a4b' },
    topo: { m: '#bdb6c9', d: '#8f87a0', b: '#fbeef0', i: '#f7a8b8' }
  };
  // Colori del manto a scelta; ombra e pancia si ricavano dal colore
  const TINTE = { bianco: '#fbf7f2', grigio: '#a9acb8', nero: '#6c6479', marrone: '#a9754c', miele: '#f0bf62', rosa: '#f7a3c4', azzurro: '#8cc6ef', verde: '#93d07c', viola: '#b18be6' };
  const tinta = (sp, col) => { const q = PAL[sp] || PAL.germoglio, m = Object.hasOwn(TINTE, col || '') && TINTE[col]; return m ? { ...q, m, d: mix(m, '#4a3060', .28), b: mix(m, '#ffffff', .74) } : q; };
  // Ingrandisce un tratto attorno al punto in cui è attaccato
  const cresce = (x, y, k, f) => { c.save(); c.translate(x, y); c.scale(k, k); c.translate(-x, -y); f(); c.restore(); };
  const SPINOSO = { m: '#4fb573', d: '#2f8f57', b: '#d8f3cf', i: '#ff7d9c' };
  const HEAD = 'M232 140A72 60 0 1 1 88 140A72 60 0 1 1 232 140Z', BODY = 'M205 214A45 40 0 1 1 115 214A45 40 0 1 1 205 214Z';
  const GHOST = 'M88 140C88 92 118 72 160 72S232 92 232 140V230C232 246 216 248 208 234 200 248 184 250 176 236 168 250 152 250 144 236 136 250 120 248 112 234 104 248 88 246 88 230Z';
  // Contorno peloso dello yeti
  const fur = (x, y, a, b, n, h) => { let d = ''; for (let i = 0; i <= n; i++) { const t = i / n * Math.PI * 2, u = (i - .5) / n * Math.PI * 2; d += i ? `Q${x + Math.cos(u) * (a + h)} ${y + Math.sin(u) * (b + h)} ${x + Math.cos(t) * a} ${y + Math.sin(t) * b}` : `M${x + a} ${y}`; } return d + 'Z'; };
  const YHEAD = fur(160, 140, 70, 58, 17, 13), YBODY = fur(160, 212, 45, 38, 13, 11);

  // Quanto sono sviluppati i tratti: neonato, bambino, ragazzo, adulto
  const CODA = [.6, .85, 1, 1.1], ALI = [.5, .8, 1, 1.12], ORECCHIE = [.82, 1, 1.08, 1.14], CORNA = [.5, .8, 1.05, 1.3];
  function back(sp, q, wag, g) {
    const tail = f => { c.save(); c.translate(200, 232); c.rotate(wag * .09); c.scale(CODA[g], CODA[g]); c.translate(-200, -232); f(); c.restore(); };
    if (sp === 'topo') tail(() => { const d = 'M194 242C236 258 262 240 254 214 248 196 260 184 274 190'; L(d, K, lw * 2.6); L(d, q.i, lw * 1.1); });
    if (sp === 'gatto') tail(() => S('M196 236C236 240 252 214 240 190 236 180 222 184 224 194 230 212 216 220 196 214Z', q.d));
    if (sp === 'cane') tail(() => S('M196 236C226 232 242 212 238 192 228 184 216 200 196 216Z', q.d));
    if (sp === 'tartaruga') {
      tail(() => S('M200 236C222 236 238 244 248 256 228 262 208 256 194 248Z', q.m));
      const g = 'M78 214C70 168 112 146 160 146S250 168 242 214C238 244 206 254 160 254S82 244 78 214Z';
      S(g, q.i); clip(g, () => { L('M104 146 122 184 96 214 116 256M216 146 198 184 224 214 204 256M122 184H198M60 214H96M224 214H260', mix(q.i, K, .45), lw * .8); alpha(.35, () => E(96, 180, 9, 16, '#ffffff', 0, .5)); }); L(g, K, lw);
    }
    if (sp === 'unicorno') tail(() => [['#f0568c', 0], ['#ffc93a', 9], ['#58c3e0', 18], ['#9468d8', 27]].forEach(([f, d]) => S(`M194 ${212 + d * .5}C222 ${196 + d} 246 ${200 + d} 256 ${222 + d * .8} 236 ${212 + d} 220 ${222 + d * .7} 196 ${226 + d * .4}Z`, f, lw * .6)));
    if (sp === 'drago') {
      tail(() => S('M194 240C236 252 262 234 262 208L276 206 262 184 246 204 253 207C246 224 222 226 196 214Z', q.d));
      twin(() => cresce(122, 218, ALI[g], () => { S('M126 212C98 178 66 168 38 178 52 188 52 198 56 208 68 204 76 210 82 222 94 216 108 222 124 230Z', q.i); L('M120 214C100 198 80 190 56 188M122 220C108 212 96 208 80 208', mix(q.i, K, .35), lw * .5); }));
    }
    if (sp === 'fenice') {
      tail(() => [[-10, '#ffc93a'], [8, '#ff9a4a'], [24, '#f7663a']].forEach(([d, f]) => S(`M196 ${222 + d * .3}C222 ${206 + d} 244 ${206 + d} 262 ${196 + d} 258 ${220 + d} 232 ${236 + d * .6} 198 ${234 + d * .2}Z`, f, lw * .7)));
      twin(() => cresce(122, 216, ALI[g], () => { S('M124 204C100 172 70 160 40 134 38 156 44 170 52 178 42 180 34 178 26 174 36 200 54 208 66 210 60 214 54 216 48 216 70 234 100 236 126 230Z', '#ffc93a'); P('M120 210C98 188 76 178 56 162 60 182 74 196 88 200 98 214 110 220 122 222Z', '#ff9a4a'); }));
    }
  }
  function ears(sp, q, g) {
    const k = sp === 'drago' || sp === 'yeti' ? CORNA[g] : ORECCHIE[g];
    const coppia = f => twin(() => cresce(116, 98, k, f));
    if (g === 3 && (sp === 'gatto' || sp === 'topo')) twin(() => S('M96 146 74 156 88 162 74 174 92 176 88 190 116 190Z', q.m));
    if (sp === 'topo') coppia(() => { E(94, 84, 31, 31, q.m, lw); E(95, 86, 20, 20, q.i); });
    if (sp === 'gatto') coppia(() => { S('M94 122C90 92 92 70 100 60 116 64 134 76 144 90Z', q.m); P('M104 104C102 88 103 80 106 74 116 78 124 84 130 92Z', q.i); });
    if (sp === 'unicorno') coppia(() => { S('M104 110C94 92 92 74 98 64 114 66 128 76 134 88Z', q.m); P('M106 96C102 86 101 80 103 75 111 77 118 82 122 88Z', q.i); });
    if (sp === 'drago') coppia(() => S('M108 104C94 90 88 70 92 54 108 58 126 72 134 90Z', '#fff3dc'));
    if (sp === 'yeti') coppia(() => S('M112 98C98 92 90 78 92 62 106 64 122 74 130 88Z', q.i));
  }
  function top(sp, q, fase, hat) {
    if (sp === 'unicorno') {
      if (fase === 'fiore' || fase === 'cactus') [['#58c3e0', 98, 172, 13], ['#ffc93a', 92, 156, 14], ['#f0568c', 95, 137, 15]].forEach(([f, x, y, r]) => E(x, y, r, r, f, lw * .7));
      [['#f0568c', 112, 100, 18], ['#ffc93a', 124, 88, 17], ['#58c3e0', 140, 82, 16], ['#9468d8', 102, 118, 16]].forEach(([f, x, y, r]) => E(x, y, r, r, f, lw * .7));
    }
    if (hat) return;
    if (sp === 'gatto') P('M136 88Q142 106 147 87ZM154 82Q160 106 166 82ZM173 87Q178 106 184 88Z', q.d);
    if (sp === 'topo') P('M148 86Q150 104 158 86ZM160 84Q164 104 170 86Z', q.d);
    if (sp === 'drago') S('M138 86 146 66 156 80 164 60 172 80 182 68 186 88Q160 76 138 86Z', q.i);
    if (sp === 'tartaruga') for (const [x, y, r] of [[142, 94, 6], [160, 88, 8], [179, 95, 6]]) E(x, y, r, r * .8, q.d);
    if (sp === 'fenice') { S('M136 90C116 74 118 56 126 46 132 58 140 62 146 64 144 48 152 34 164 24 164 40 174 48 176 62 184 58 190 52 194 44 204 62 200 78 184 90Q160 78 136 90Z', '#ffc93a'); P('M150 84C144 70 154 60 162 48 164 62 174 68 170 84Z', '#ff9a4a'); }
    if (sp === 'germoglio' && fase !== 'cactus') {
      L('M160 84C160 74 158 66 160 56', K, lw * 2); L('M160 84C160 74 158 66 160 56', '#2f8f57', lw);
      if (fase === 'fiore') { for (let i = 0; i < 6; i++) { const t = i / 6 * Math.PI * 2; E(160 + Math.cos(t) * 17, 38 + Math.sin(t) * 17, 13, 13, '#f0568c', lw * .7); } E(160, 38, 11, 11, '#ffe27a', lw * .7); }
      else { S('M160 60C140 62 124 54 120 38 140 34 158 42 160 60Z', q.i); if (fase !== 'neonato') S('M160 60C162 42 180 34 200 40 196 56 180 64 160 60Z', '#7fd08f'); if (fase === 'ragazzo') { S('M160 58C142 48 146 26 160 14 174 26 178 48 160 58Z', '#f0568c'); S('M160 60C150 58 146 50 148 42Q156 48 160 46 164 48 172 42 174 50 170 58 160 60Z', '#4fb562', lw * .7); } }
    }
    if (sp === 'germoglio' && fase === 'cactus') { for (const x of [-15, 15, 0]) E(160 + x, x ? 76 : 66, 13, 12, '#ff7d9c', lw * .7); E(160, 76, 7, 6, '#ffe27a'); }
    else if (fase === 'cactus') S('M132 92 120 62 138 70 138 40 154 60 164 32 172 60 190 42 186 70 202 64 190 92Q160 78 132 92Z', q.d);
    if (fase === 'fiore' && sp !== 'germoglio') { S('M126 92 120 58 143 74 160 48 177 74 200 58 194 92Q160 78 126 92Z', '#ffd23f'); E(160, 74, 5, 5, '#e0363b'); }
  }

  function face(sp, m, eat, q, viso, eta) {
    const blink = !calm && Date.now() % 3600 < 130, shut = m === 'dorme' || blink;
    if (sp === 'yeti') E(160, 148, 54, 44, q.b);
    if (sp === 'cane') E(190, 134, 24, 26, q.d);
    if (sp !== 'fenice' && sp !== 'yeti' && sp !== 'fantasmino') E(160, 166, sp === 'cane' ? 32 : 27, sp === 'cane' ? 22 : 19, q.b);
    if (viso === 'maschera') { S('M84 130Q124 104 160 124 196 104 236 130 240 166 202 168 178 166 170 152 160 146 150 152 142 166 118 168 80 166 84 130Z', '#9468d8'); twin(() => E(130, 142, 19, 19, '#fff3dc', lw * .7)); [['#ffd23f', 96, -.5], ['#f0568c', 104, -.2]].forEach(([f, x, r], i) => E(x, 112 - i * 5, 5, 16, f, lw * .6, r)); }
    if (shut) twin(() => L('M119 142Q130 152 141 142', K, lw));
    else if (m === 'malato') twin(() => L('M121 134 139 150M139 134 121 150', K, lw));
    else { const k = eta.o, occhio = f => cresce(130, 142, k, f); twin(() => occhio(() => E(130, 142, 11, 14, K))); if (eta.g === 3 && m !== 'triste') twin(() => L('M116 121Q126 114 139 118', K, lw * .7)); for (const x of [130, 190]) { E(x - 3.5, 137, 4.5, 5, '#ffffff'); E(x + 4, 147, 2, 2, '#ffffff'); } }
    if (m === 'triste' || m === 'malato') twin(() => L('M114 124Q124 114 138 116', K, lw * .8));
    alpha([.9, .8, .6, .4][eta.g], () => twin(() => E(110, 164, 11, 6.5, m === 'malato' ? '#9fc26a' : '#ff7f86')));
    if (sp === 'fenice') { S('M142 158Q160 146 178 158 172 178 160 182 148 178 142 158Z', '#ffc93a'); L('M146 164Q160 172 174 164', K, lw * .7); if (eat && Date.now() % 300 < 150) E(160, 172, 9, 6, '#8a2430'); return; }
    if (sp === 'cane') S('M147 156Q160 148 173 156 171 167 160 168 149 167 147 156Z', K, 0);
    else if (sp === 'drago') { E(153, 158, 2.6, 3.4, K); E(167, 158, 2.6, 3.4, K); }
    else if (sp === 'tartaruga') { E(154, 158, 2, 2.6, K); E(166, 158, 2, 2.6, K); }
    else if (sp !== 'fantasmino') P('M154 157Q160 154 166 157 164 163 160 164 156 163 154 157Z', sp === 'gatto' || sp === 'topo' ? '#c2404f' : sp === 'yeti' ? '#5a9ab8' : sp === 'germoglio' ? '#e6a21f' : '#d86a95');
    if (eat && Date.now() % 300 < 150) E(160, 176, 9, 8, '#8a2430', lw * .7);
    else if (m === 'felice') { S('M147 169Q160 175 173 169 171 187 160 187 149 187 147 169Z', '#8a2430', lw * .8); E(160, 183, 6, 3, '#ff7f86'); if (sp === 'topo') S('M153 171H167V180H153ZM160 171V180', '#ffffff', lw * .4); if (sp === 'yeti') P('M151 171 154 178 157 172ZM163 172 166 178 169 171Z', '#ffffff'); }
    else if (m === 'triste' || m === 'malato') L('M150 178Q160 168 170 178', K, lw * .8);
    else L('M150 169Q155 175 160 169 165 175 170 169', K, lw * .8);
    if (sp === 'gatto' || sp === 'topo') twin(() => L('M92 156 72 152M92 166 72 168', K, lw * .6));
  }

  /* ---------- Accessori ---------- */
  function neck(a) {
    const r = '#e0363b';
    if (a === 'sciarpa') { S('M118 192Q160 212 202 192L204 206Q160 228 116 206Z', r); S('M178 208 196 204 200 238 182 240Z', r); L('M182 230 198 228', '#fff3dc', lw * .8); }
    if (a === 'papillon') { twin(() => S('M160 208C148 194 134 192 128 196 124 206 124 216 128 224 136 226 150 222 160 212Z', '#7a50bd')); E(160, 210, 8, 8, '#ffd23f', lw * .8); }
  }
  function eyewear(a) {
    if (a === 'tondi') { twin(() => { E(130, 142, 22, 22, 'rgba(255,255,255,.28)', lw); L('M108 138 92 132', K, lw * .8); }); L('M152 140Q160 134 168 140', K, lw * .8); }
    if (a === 'sole') { twin(() => { S('M104 128H154Q156 162 130 162 104 160 104 128Z', '#2b2436'); L('M114 136 124 136', '#9fc4f2', lw); }); L('M150 131H170', K, lw * 1.4); }
    if (a === 'cuori') { twin(() => S('M130 166C108 152 102 138 108 128 116 120 126 124 130 132 134 124 144 120 152 128 158 138 152 152 130 166Z', '#f0568c')); twin(() => E(118, 135, 4, 3, '#ffffff')); L('M154 138Q160 134 166 138', K, lw * .8); }
  }
  function hat(a) {
    const r = '#e0363b', d = '#a81e26';
    if (a === 'babbo') {
      const h = 'M110 92C118 52 150 32 196 40 216 44 226 58 226 68 212 58 206 66 208 92Z'; S(h, r);
      clip(h, () => P('M176 34Q206 40 224 64 210 58 206 68L206 96 184 96Q192 60 170 34Z', d)); L(h, K, lw);
      S('M104 92Q160 72 216 92 222 104 212 108 160 90 108 108 98 104 104 92Z', '#ffffff'); E(226, 70, 12, 12, '#ffffff', lw);
    }
    if (a === 'fiocco') at(200, 92, 1, () => { S('M0 0C-14 -22 -34 -24 -38 -14 -42 0 -38 14 -30 16 -18 16 -8 8 0 0Z', '#f0568c'); S('M0 0C14 -22 34 -24 38 -14 42 0 38 14 30 16 18 16 8 8 0 0Z', '#f0568c'); E(0, 0, 9, 9, '#ffd23f', lw * .8); }, .25);
    if (a === 'cilindro') { E(160, 90, 66, 13, '#3b2a3f', lw); S('M122 88 116 20Q160 8 204 20L198 88Q160 102 122 88Z', '#3b2a3f'); P('M120 66Q160 80 200 66L198 84Q160 98 122 84Z', r); L('M130 30 133 60', '#7d6484', lw); L('M122 88 116 20Q160 8 204 20L198 88', K, lw); }
    if (a === 'cuffie') { const b = 'M90 138C84 54 236 54 230 138'; L(b, K, lw * 3.6); L(b, '#7a50bd', lw * 1.9); twin(() => { E(88, 144, 16, 25, '#ffd23f', lw); E(84, 144, 6, 14, '#e6a21f'); }); }
    if (a === 'orecchie') twin(() => { S('M122 94C100 62 100 14 118 6 140 8 150 56 148 88Z', '#ffffff'); P('M126 80C114 56 112 26 120 18 132 24 138 54 138 78Z', '#f7a8c4'); });
    if (a === 'paglia') { E(160, 92, 94, 18, '#f3d27a', lw); S('M110 90C110 30 210 30 210 90Q160 106 110 90Z', '#f3d27a'); P('M111 76Q160 92 209 76L210 88Q160 104 110 88Z', r); L('M130 52Q160 42 190 52M122 64Q160 56 198 64', '#d9ab48', lw * .6); }
    if (a === 'strega') { E(160, 92, 90, 17, '#7a50bd', lw); S('M112 90C128 62 138 34 126 4 170 12 196 52 208 90Q160 106 112 90Z', '#7a50bd'); P('M118 74Q160 90 202 74L207 88Q160 104 113 88Z', '#ff9a3a'); S('M150 80H170V98H150Z', '#ffd23f', lw * .7); }
  }

  // o: { specie, fase, indosso, umore, balla, mangia, scala }
  // Crescendo la testa pesa meno sul corpo, gli occhi si rimpiccioliscono e i tratti si sviluppano
  // k: grandezza, x/y: corpo, t: testa, giu: spostamento della testa, o: occhi, g: sviluppo
  const ADULTO = { k: .72, x: 1.15, y: 1.28, t: .86, giu: -24, o: .88, g: 3 };
  const TAGLIA = { neonato: { k: .44, x: .74, y: .74, t: 1, giu: 20, o: 1.1, g: 0 }, bambino: { k: .56, x: .88, y: .88, t: 1, giu: 9, o: 1, g: 1 }, ragazzo: { k: .64, x: 1, y: 1.1, t: .93, giu: -10, o: .95, g: 2 }, fiore: ADULTO, cactus: ADULTO };
  function pet(x, y, o) {
    const sp = PAL[o.specie] ? o.specie : 'germoglio', fase = o.fase, m = o.umore || 'sereno', w = o.indosso || {}, t = now();
    const spin = sp === 'germoglio' && fase === 'cactus', ghost = sp === 'fantasmino', yeti = sp === 'yeti';
    let q = tinta(sp, o.colore); if (spin) q = q === PAL[sp] ? SPINOSO : { ...SPINOSO, m: q.m, d: q.d, b: q.b }; if (m === 'malato') q = { ...q, m: mix(q.m, '#b9cc7a', .55), d: mix(q.d, '#8fa552', .5) };
    const T = TAGLIA[fase], k0 = T.k, g = T.g, grasso = Math.max(0, Math.min(100, o.peso || 0)) / 100, k = o.scala ? (o.fissa ? o.scala : k0 * o.scala) : k0;
    const still = calm || m === 'dorme' || m === 'malato', f = t / (o.balla ? 110 : m === 'felice' ? 210 : 420);
    const up = o.balla && !calm ? Math.abs(Math.sin(f)) * 22 : still ? 0 : Math.abs(Math.sin(f)) * (m === 'felice' ? 9 : 3);
    const sq = still ? (m === 'dorme' && !calm ? Math.sin(t / 700) * .015 : 0) : Math.cos(f * 2) * (o.balla ? .05 : .02);
    const X = x * U, G = y * U;
    c.lineJoin = c.lineCap = 'round';
    alpha(.26, () => E(X, G + 3, 62 * k * (1 - up / 60) * (1 + grasso * .3), 8 * k, '#27306a'));
    c.save(); c.translate(X, G - up + (ghost ? -4 : 0)); c.rotate(o.balla && !calm ? Math.sin(f) * .08 : 0); c.scale(k * (1 - sq), k * (1 + sq)); c.translate(-160, -254);
    lw = 5 * Math.min(1.35, Math.sqrt(.7 / k));
    const head = f => { c.save(); if (!ghost) { c.translate(160, 200 + T.giu); c.scale(T.t * (1 + grasso * .08), T.t); c.translate(-160, -200); } f(); c.restore(); };
    const body = f => { c.save(); c.translate(160, 254); c.scale(T.x * (1 + grasso * .38), T.y); c.translate(-160, -254); f(); c.restore(); };
    const shade = (d, s) => { clip(d, () => alpha(.75, () => P(s, q.d))); L(d, K, lw); };
    if (ghost) {
      c.translate(160, 254); c.scale([.96, 1, .96, .94][g] * (1 + grasso * .3), [.86, .94, 1.05, 1.16][g]); c.translate(-160, -254);
      twin(() => S('M96 176C78 170 64 178 62 190 70 200 88 198 98 194Z', q.m));
      S(GHOST, q.m); shade(GHOST, 'M214 84Q236 180 196 260L250 262V84Z');
    } else body(() => {
      // Ali e coda non si allargano con la pancia
      c.save(); if (sp !== 'tartaruga') { c.translate(160, 0); c.scale((1 + grasso * .12) / (1 + grasso * .38), 1); c.translate(-160, 0); }
      back(sp, q, calm ? 0 : Math.sin(t / 260), g); c.restore();
      twin(() => E(134, 248, 17, 11, sp === 'fenice' ? '#ffc93a' : q.m, lw));
      const B = yeti ? YBODY : BODY; S(B, q.m); shade(B, 'M200 166Q208 230 156 260L230 262V166Z');
      E(160, 222, 26, 26, q.b);
      if (sp === 'drago') L('M142 214Q160 220 178 214M140 226Q160 232 180 226M146 238Q160 242 174 238', mix(q.d, '#ffffff', .3), lw * .7);
      if (sp === 'tartaruga') L('M160 197V247M136 214Q160 220 184 214M137 231Q160 238 183 231', mix(q.b, '#8a6a2a', .4), lw * .6);
      if (sp !== 'fenice') twin(() => S('M122 200C106 210 106 230 118 234 128 234 132 218 134 206Z', q.m));
      if (g === 3 && ['gatto', 'cane', 'topo', 'yeti', 'fenice'].includes(sp)) S('M130 184 136 208 147 203 153 219 160 209 167 219 173 203 184 208 190 184Z', sp === 'fenice' ? '#ffc93a' : q.b, lw * .8);
      if (spin) L('M128 232V240M192 226V234', '#fff3dc', lw * .8);
    });
    head(() => {
      if (!ghost) {
        ears(sp, q, g);
        const H = yeti ? YHEAD : HEAD; S(H, q.m); shade(H, 'M222 90Q238 176 150 204L250 216V90Z');
        alpha(.6, () => E(120, 106, 13, 7, '#ffffff', 0, -.55));
      } else alpha(.9, () => E(118, 104, 12, 7, '#ffffff', 0, -.6));
      if (spin) L('M104 118V126M214 116V124M98 160V168M222 158V166M140 98V106M182 98V106', '#fff3dc', lw * .8);
      top(sp, q, fase, w.testa && !(w.testa === 'cuffie' && fase !== 'fiore'));
      if (sp === 'cane' && w.testa) hat(w.testa);
      if (sp === 'cane') twin(() => cresce(110, 96, [.8, .95, 1.05, 1.14][g], () => S('M110 92C78 86 56 118 58 158 62 184 84 184 92 162 98 140 100 118 116 104Z', q.d)));
      face(sp, m, o.mangia, q, w.viso, T);
      if (sp === 'yeti' && g === 3) S('M110 170C108 196 120 202 128 196 132 212 146 214 151 205 156 218 166 218 170 205 176 214 190 211 193 196 202 202 212 194 210 170Q194 191 160 191 126 191 110 170Z', '#ffffff', lw * .8);
      if (g === 0 && !w.testa && sp !== 'germoglio' && sp !== 'unicorno') S('M116 94C116 58 136 42 160 42S204 58 204 94L192 84 182 97 171 85 160 98 149 85 138 97 128 84Z', '#fff6e2');
      if (fase === 'cactus') twin(() => L('M114 122 140 128', K, lw * 1.1));
      neck(w.collo); eyewear(w.viso);
      if (sp !== 'cane') hat(w.testa);
      if (sp === 'unicorno' && w.testa !== 'strega' && w.testa !== 'cilindro') { const up2 = fase === 'fiore' && !w.testa ? -26 : 0; c.translate(0, up2); cresce(160, 84, CORNA[g], () => { S('M150 84Q156 54 162 26 168 54 172 84 161 78 150 84Z', '#ffd23f'); L('M154 66 168 60M156 54 166 49', K, lw * .5); }); }
    });
    c.restore();
    if (m === 'dorme') { const r = 46 * k; c.fillStyle = '#ffffff'; c.strokeStyle = K; c.lineWidth = 3; for (let i = 0; i < 3; i++) { const p = calm ? i / 3 : (t / 1900 + i / 3) % 1; c.font = `800 ${14 + p * 12}px "Baloo 2",sans-serif`; alpha(1 - p * .7, () => { c.strokeText('z', X + r + 24 + p * 30, G - 130 * k - p * 55); c.fillText('z', X + r + 24 + p * 30, G - 130 * k - p * 55); }); } }
    lw = 5;
  }

  function egg(s) {
    const q = tinta(s.specie, s.colore), r = !calm && s.crepe ? Math.sin(Date.now() / 70) * s.crepe * .025 : 0;
    const d = 'M0 0C-34 0 -48 -24 -48 -50 -48 -84 -22 -116 0 -116S48 -84 48 -50C48 -24 34 0 0 0Z';
    c.lineJoin = c.lineCap = 'round';
    alpha(.26, () => E(160, 245, 46, 7, '#27306a'));
    at(160, 243, 1, () => {
      S(d, '#fff6e2', 4.5);
      clip(d, () => { E(-20, -80, 13, 13, q.m); E(22, -60, 17, 17, q.m); E(-16, -28, 14, 12, q.m); E(14, -104, 8, 8, q.m); E(36, -20, 12, 12, q.m); alpha(.4, () => P('M24 -120Q48 -40 -14 2L60 10V-120Z', '#d9b684')); });
      alpha(.9, () => E(-22, -92, 7, 12, '#ffffff', 0, .5)); L(d, K, 4.5);
      if (s.crepe) { c.beginPath(); for (let i = 0; i <= s.crepe * 2; i++) c[i ? 'lineTo' : 'moveTo'](-44 + i * 9.5, -58 + (i % 2 ? -9 : 4)); c.strokeStyle = K; c.lineWidth = 4; c.stroke(); }
    }, r);
  }

  /* ---------- Scena ---------- */
  const LAND = { // colline lontane, collina vicina, prato, ciuffi
    primavera: ['#b5e3a8', '#93d58f', '#74c96f', '#4ea95a'], estate: ['#cfe08a', '#afd36e', '#86c457', '#5c9f3c'],
    autunno: ['#f0c088', '#e5a45f', '#d59a4c', '#a8702f'], inverno: ['#b4dbee', '#d3eaf6', '#ffffff', '#c3d8e6']
  };
  const cloud = (x, y, k, col) => at(x, y, k, () => { c.fillStyle = col; c.beginPath(); for (const [a, b, r] of [[-30, 4, 16], [-10, -8, 22], [16, -4, 19], [36, 6, 13]]) { c.moveTo(a + r, b); c.arc(a, b, r, 0, 7); } c.rect(-32, 4, 70, 15); c.fill(); });
  let bg = null, bgKey = '';
  /* Case: finestra (o apertura) da cui si vede il cielo, arredo e lettino */
  const LETTO = { x: 236, y: 250 };
  // Case all'aperto: il cielo si vede tutto, senza finestra
  const aperta = sp => sp === 'fenice' || sp === 'tartaruga';
  const ROOM = {
    gatto: { win: 'M40 40H124V116H40Z', wall: '#ffdcb8', floor: '#d69a62' }, cane: { win: 'M40 40H124V116H40Z', wall: '#bfe0f2', floor: '#cf9a66' },
    unicorno: { win: 'M42 116V72A40 40 0 0 1 122 72V116Z', wall: '#d08f58', floor: '#f2d27c' }, drago: { win: 'M34 132C20 96 40 48 78 42 116 38 138 74 130 104 128 122 110 134 84 130 62 128 48 138 34 132Z', wall: '#77688f', floor: '#5b4e70' },
    germoglio: { win: 'M0 0H320V176H0Z', wall: '#dff3e2', floor: '#c98a5c' }, fenice: { win: 'M0 0H320V280H0Z', wall: '#ffffff', floor: '#8a5a3a' },
    fantasmino: { win: 'M44 80A38 38 0 1 1 120 80A38 38 0 1 1 44 80Z', wall: '#75629c', floor: '#8a6a58' }, yeti: { win: 'M40 124V84A40 40 0 0 1 120 84V124Z', wall: '#cfeaf6', floor: '#eef8fc' }, tartaruga: { win: 'M0 0H320V280H0Z', wall: '#ffffff', floor: '#86c457' }, topo: { win: 'M32 200V130A42 42 0 0 1 116 130V200Z', wall: '#d9a07c', floor: '#c59a6a' }
  };
  function room(sp, dim) {
    const R = ROOM[sp], w = path(R.win);
    // Parete con il buco della finestra
    if (!aperta(sp)) { const p = new Path2D(); p.rect(0, 0, 320, 206); p.addPath(w); c.fillStyle = dim(R.wall); c.fill(p, 'evenodd'); }
    const floor = () => { P('M0 200H320V280H0Z', dim(R.floor)); L('M0 200H320', K, 3.5); };
    const planks = col => L('M0 222H320M0 248H320M60 200V222M170 200V222M280 200V222M110 222V248M230 222V248M50 248V280M180 248V280M290 248V280', dim(col), 2);
    if (sp === 'gatto' || sp === 'cane') {
      const cat = sp === 'gatto'; for (let i = 0; i < 7; i++) if (cat || i % 2) alpha(.35, () => P(`M${i * 48 + 8} 0H${i * 48 + 24}V200H${i * 48 + 8}Z`, '#ffffff'));
      clip('M0 0H320V200H0Z', () => {}); floor(); planks(cat ? '#b97d48' : '#b17f4d'); P('M0 192H320V200H0Z', dim('#fff3dc')); L('M0 192H320M0 200H320', K, 2.5);
      E(150, 252, 92, 20, dim(cat ? '#7fc6b8' : '#f2a65a'), 3); E(150, 252, 74, 14, dim(cat ? '#a7ded3' : '#f7c183'));
      if (cat) { S('M36 120H52V214H36Z', dim('#e8c79a'), 3.5); L('M36 134H52M36 148H52M36 162H52M36 176H52M36 190H52', dim('#b98a55'), 3); S('M14 208H76V222H14Z', dim('#9468d8'), 3.5); S('M8 112H80V124H8Z', dim('#9468d8'), 3.5); at(100, 226, 1, () => { E(0, 0, 13, 13, dim('#f0568c'), 3); L('M-10 -5Q0 2 10 -7M-12 3Q0 10 11 3M11 6Q26 12 34 4', K, 2); }); }
      else { S('M176 52H232V96H176Z', dim('#fff3dc'), 3.5); at(204, 74, .9, () => S('M-14 -5C-20 -14 -8 -18 -7 -8 -4 -4 4 -4 7 -8 8 -18 20 -14 14 -5 20 6 8 10 7 2 4 -1 -4 -1 -7 2 -8 10 -20 6 -14 -5Z', dim('#f2a65a'), 3)); E(52, 232, 26, 8, dim('#e0363b'), 3.5); E(52, 229, 19, 5, dim('#8a5530')); at(98, 236, 1, () => { E(0, 0, 11, 11, dim('#74c96f'), 3); L('M-8 -6Q0 0 -6 9M8 -6Q0 0 6 9', '#ffffff', 2); }); }
    }
    if (sp === 'unicorno') {
      clip('M0 0H320V200H0Z', () => { const p = new Path2D(); p.rect(0, 0, 320, 206); p.addPath(w); c.clip(p, 'evenodd'); for (let i = 0; i < 9; i++) L(`M${i * 40 + 20} 0V200`, dim('#a5683a'), 3); P('M0 24H320V38H0Z', dim('#a5683a')); });
      floor(); for (let i = 0; i < 26; i++) L(`M${(i * 53) % 316} ${208 + (i * 29) % 66}l${i % 2 ? 12 : -11} ${i % 3 * 3 - 3}`, dim(i % 3 ? '#d9ab48' : '#fff0b8'), 2.6);
      at(206, 78, 1, () => { L('M-16 20C-28 -4 -18 -24 0 -24S28 -4 16 20', K, 13); L('M-16 20C-28 -4 -18 -24 0 -24S28 -4 16 20', dim('#ffd23f'), 7.5); });
      S('M0 150H112V162H0ZM0 178H112V190H0Z', dim('#f4e3cb'), 3); S('M102 138H116V210H102Z', dim('#f4e3cb'), 3);
      at(276, 70, 1, () => { L('M0 -46V-24', K, 3); S('M-13 -24H13L17 14H-17Z', dim('#ffe27a'), 3.5); S('M-17 -28H17V-20H-17ZM-19 14H19V22H-19Z', dim('#e0363b'), 3); });
    }
    if (sp === 'drago') {
      for (const [x, y, r] of [[170, 40, 26], [230, 110, 34], [290, 50, 30], [20, 20, 26], [180, 150, 20]]) E(x, y, r, r * .6, dim('#877a9f')); for (const x of [150, 200, 262, 300]) S(`M${x - 14} -4L${x} ${30 + x % 40}L${x + 13} -4Z`, dim('#5b4e70'), 3);
      floor(); for (const [x, y] of [[40, 226], [120, 262], [150, 220]]) E(x, y, 20, 6, dim('#6f6188')); L(R.win, K, 4);
      at(168, 112, 1, () => { S('M-4 0H4L3 34H-3Z', dim('#9a6237'), 3); S('M0 4C-14 0 -10 -14 -4 -18 -4 -26 2 -30 4 -34 6 -22 14 -16 10 -4 8 2 4 4 0 4Z', '#ff9a3a', 3); P('M0 1C-6 -2 -4 -10 1 -16 4 -10 6 -4 0 1Z', '#ffe27a'); });
      for (const [x, y, f] of [[34, 246, '#58c3e0'], [58, 258, '#f0568c'], [96, 240, '#74c96f']]) at(x, y, 1, () => S('M-10 -4 -5 -11H5L10 -4 0 9Z', dim(f), 3));
    }
    if (sp === 'germoglio') {
      floor(); planks('#a86c42'); for (let i = 0; i < 5; i++) L(`M${i * 72 + 16} 0V176`, K, 8), L(`M${i * 72 + 16} 0V176`, dim('#ffffff'), 4); L('M0 64H320', K, 8); L('M0 64H320', dim('#ffffff'), 4); S('M-4 168H324V182H-4Z', dim('#74c96f'), 3.5);
      for (const [x, k, f] of [[36, 1, '#f0568c'], [92, .85, '#ffc93a'], [146, .95, '#9468d8']]) at(x, 170, k, () => { L('M0 -22V-42', K, 6); L('M0 -22V-42', dim('#3fae6a'), 3); S('M0 -28C-16 -26 -20 -38 -20 -42 -8 -44 0 -38 0 -28ZM0 -26C14 -26 20 -34 20 -38 8 -42 0 -36 0 -26Z', dim('#4fb562'), 3); for (let i = 0; i < 5; i++) E(Math.cos(i * 1.257) * 8, -50 + Math.sin(i * 1.257) * 8, 6, 6, dim(f), 2); E(0, -50, 4, 4, '#fff3c4'); S('M-17 -22H17L12 2H-12Z', dim('#e07f4f'), 3); });
      at(42, 246, 1, () => { S('M-18 -14H16V12H-18Z', dim('#58c3e0'), 3.5); L('M16 6 34 -14', K, 8); L('M16 6 34 -14', dim('#58c3e0'), 3.5); L('M-18 -10C-34 -10 -34 8 -18 8', K, 4); });
    }
    if (sp === 'fenice') {
      cloud(60, 214, 1.2, dim('#ffffff')); cloud(20, 250, 1.4, dim('#ffffff')); cloud(150, 262, 1.3, dim('#ffffff'));
      S('M330 60C300 90 296 150 300 200L330 300Z', dim('#9a6237'), 4); S('M330 226C240 236 120 232 30 246 22 250 24 260 34 260 140 262 250 270 330 280Z', dim('#9a6237'), 4); L('M290 246Q220 250 160 248M314 110Q306 150 310 190', dim('#7a4a2b'), 3);
      for (const [x, y, r] of [[44, 240, .4], [70, 262, 2.6], [120, 236, -.3], [290, 64, -2], [312, 44, -1.2], [270, 84, 2.8]]) E(x, y, 17, 8, dim('#4fb562'), 3, r);
      for (const [x, y] of [[60, 238], [104, 260]]) E(x, y, 6, 6, dim('#e0363b'), 2.6);
    }
    if (sp === 'tartaruga') {
      P('M0 186C80 176 240 176 320 186V280H0Z', dim('#8fce63')); S('M-10 216C40 194 280 192 330 210V290H-10Z', dim('#e8cf8f'), 3); S('M-10 228C50 206 270 204 330 222V290H-10Z', dim('#58bfe0'), 3); alpha(.75, () => L('M20 246H52M96 268H132M150 228H176M262 272H292M66 230H84', '#ffffff', 3));
      for (const [x, h] of [[18, 92], [34, 70], [300, 80]]) { L(`M${x} 226Q${x + 5} ${226 - h * .5} ${x} ${226 - h}`, K, 7); L(`M${x} 226Q${x + 5} ${226 - h * .5} ${x} ${226 - h}`, dim('#4fb562'), 3.4); S(`M${x - 6} ${226 - h}V${206 - h}Q${x} ${198 - h} ${x + 6} ${206 - h}V${226 - h}Q${x} ${232 - h} ${x - 6} ${226 - h}Z`, dim('#8a5530'), 3); }
      for (const [x, y, k, fior] of [[46, 262, 1, 1], [104, 238, .7, 0], [150, 270, .8, 0]]) at(x, y, k, () => { S('M0 0L24 -9C34 2 18 12 0 12S-32 6 -28 -3 -8 -13 14 -11Z', dim('#4fb562'), 3); if (fior) { for (const r of [-.9, -.45, 0, .45, .9]) { c.save(); c.translate(-4, -4); c.rotate(r); S('M0 2C-7 -6 -5 -16 0 -20 5 -16 7 -6 0 2Z', dim('#f7a8c4'), 2.4); c.restore(); } E(-4, -5, 4, 3, dim('#ffd23f')); } });
    }
    if (sp === 'topo') {
      // Dentro il muro: mattoni, travi, un tubo e l'ingresso ad arco
      clip('M0 0H320V200H0Z', () => {
        const p = new Path2D(); p.rect(0, 0, 320, 206); p.addPath(w); c.clip(p, 'evenodd');
        for (let j = 0; j < 7; j++) { L(`M0 ${j * 30 + 16}H320`, dim('#f0d3b8'), 4); for (let i = 0; i < 6; i++) L(`M${i * 60 + (j % 2 ? 34 : 4)} ${j * 30 - 14}v30`, dim('#f0d3b8'), 4); }
        for (const [x, y] of [[126, 78], [246, 108], [66, 48]]) P(`M${x} ${y}h56v26h-56Z`, dim('#c98763'));
        S('M-6 14H326V30H-6Z', dim('#d98b4a'), 3.5); L('M0 19H320', dim('#f7c08a'), 3); S('M128 8H142V36H128ZM262 8H276V36H262Z', dim('#b56a35'), 3.5);
        S('M286 36H308V204H286Z', dim('#b07a4a'), 3.5); L('M294 50V190M301 60V170', dim('#8a5a34'), 2);
      });
      floor(); planks('#9d7446'); L(R.win, K, 12); L(R.win, dim('#f7e6cd'), 6.5);
      L('M146 50Q184 74 222 52 254 72 284 52', K, 2.4); [[162, 60, '#ffd23f'], [188, 65, '#f0568c'], [212, 58, '#58c3e0'], [240, 62, '#74c96f'], [266, 62, '#ffd23f']].forEach(([x, y, f]) => { alpha(.3, () => E(x, y + 6, 12, 13, f)); E(x, y + 6, 5, 7, f, 2.4); });
      at(262, 134, 1, () => { E(0, 0, 17, 17, dim('#58c3e0'), 3.5); E(0, 0, 11, 11, null, 1.6); for (const [x, y] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) E(x, y, 2, 2, K); });
      at(46, 250, 1, () => { S('M-22 -26H22V-18H16V8H22V16H-22V8H-16V-18H-22Z', dim('#f0dcb4'), 3.5); S('M-16 -18H16V8H-16Z', dim('#e0363b'), 3); L('M-16 -11 16 -9M-16 -4 16 -2M-16 3 16 5', dim('#a81e26'), 2); S('M-20 -28 16 -48Q24 -40 22 -28Z', dim('#ffd23f'), 3.5); E(2, -34, 3.6, 3, dim('#e6a21f')); E(14, -38, 2.6, 2.6, dim('#e6a21f')); });
    }
    if (sp === 'fantasmino') {
      floor(); planks('#6d5142'); for (const d of ['M-10 90 120 -20 146 -20 -10 116Z', 'M330 90 200 -20 174 -20 330 116Z']) S(d, dim('#8a6a58'), 3.5); S(R.win, null, 9); L(R.win, dim('#e8c79a'), 4); L('M82 42V118M44 80H120', K, 4);
      L('M320 0 256 18M320 0 276 56M320 0 304 74M276 12Q276 30 290 34 296 48 312 46', '#e6e0f5', 2); S('M150 150H204V200H150Z', dim('#b07a4a'), 3.5); L('M150 175H204', K, 3); for (const y of [163, 188]) E(177, y, 4, 4, dim('#ffd23f'), 2); at(177, 150, 1, () => { S('M-5 0V-18H5V0Z', '#fff6e2', 2.6); S('M0 -18C-6 -24 -2 -30 0 -34 2 -30 6 -24 0 -18Z', '#ffb03a', 2.4); }); S('M22 212H76V240H22Z', dim('#c98a55'), 3.5); L('M22 212 49 226 76 212', K, 3);
    }
    if (sp === 'yeti') {
      clip('M0 0H320V200H0Z', () => { const p = new Path2D(); p.rect(0, 0, 320, 206); p.addPath(w); c.clip(p, 'evenodd'); for (let j = 0; j < 6; j++) { L(`M0 ${j * 38}Q160 ${j * 38 - 14} 320 ${j * 38}`, dim('#93c7de'), 3); for (let i = 0; i < 6; i++) L(`M${i * 62 + (j % 2 ? 30 : 0)} ${j * 38 - 8}v38`, dim('#93c7de'), 3); } });
      floor(); for (const [x, y] of [[50, 232], [140, 262], [110, 224]]) E(x, y, 24, 5, dim('#cfe4ee')); S(R.win, null, 9); L(R.win, dim('#ffffff'), 5);
      at(190, 0, 1, () => { L('M0 0V52', K, 3); S('M-14 52H14V84H-14Z', '#ffe27a', 3.5); S('M-18 46H18V54H-18ZM-18 82H18V90H-18Z', dim('#4f8fb0'), 3); }); at(54, 226, 1, () => { S('M-22 0C-10 -14 10 -12 18 -2L30 -10V12L18 4C10 14 -10 12 -22 0Z', dim('#58a6cf'), 3.5); E(-11, -2, 2.4, 2.4, K); });
    }
    if (sp === 'gatto' || sp === 'cane' || sp === 'unicorno') { L(R.win, K, 10); L(R.win, dim('#ffffff'), 5); L(sp === 'unicorno' ? 'M82 32V116M42 76H122' : 'M82 40V116M40 78H124', K, 7); L(sp === 'unicorno' ? 'M82 32V116M42 76H122' : 'M82 40V116M40 78H124', dim('#ffffff'), 3); }
  }
  function bed(sp, front, dim = v => v) {
    at(LETTO.x, LETTO.y, 1, () => {
      c.lineCap = c.lineJoin = 'round';
      if (sp === 'gatto' || sp === 'cane') { const f = dim(sp === 'gatto' ? '#e0a45c' : '#c07f4a'), u = dim(sp === 'gatto' ? '#f7a8c4' : '#7fb6e6'); if (!front) { E(0, -16, 68, 20, f, 4); E(0, -13, 55, 14, u, 3); } else { S('M-68 -16C-66 20 66 20 68 -16Q0 16 -68 -16Z', f, 4); L('M-52 -5 -46 7M-34 1 -30 12M-12 4 -11 15M12 4 11 15M34 1 30 12M52 -5 46 7', dim('#8a5530'), 3); } }
      if (sp === 'unicorno') { const f = dim('#f2c64f'); if (!front) S('M-66 -30Q0 -40 66 -30V4H-66Z', f, 4); else { S('M-70 -6 -56 -14 -46 -4 -32 -14 -18 -4 -4 -14 10 -4 24 -14 38 -4 52 -14 70 -6 62 14H-62Z', f, 4); L('M-46 4H-30M-10 6H8M28 4H46', dim('#b98a2a'), 3); } }
      if (sp === 'drago') { const f = dim('#ffd23f'); if (!front) S('M-74 10C-60 -26 -30 -34 0 -34S60 -26 74 10Z', dim('#e6a21f'), 4); else for (const [x, y] of [[-62, 4], [-44, -3], [-26, 2], [-8, -3], [10, 2], [28, -3], [46, 2], [62, 4], [-52, 11], [-18, 11], [18, 11], [52, 11]]) { E(x, y, 11, 8, f, 3); E(x, y, 5, 3, dim('#e6a21f')); } }
      if (sp === 'germoglio') { if (!front) { E(0, -20, 62, 14, dim('#c9683c'), 4); E(0, -18, 52, 10, dim('#6b4a32')); } else { S('M-62 -20C-60 -4 60 -4 62 -20L50 18H-50Z', dim('#e07f4f'), 4); L('M-55 1Q0 14 55 1', dim('#c05f36'), 3.5); } }
      if (sp === 'fenice') { const f = dim('#b97d48'); if (!front) { E(0, -14, 66, 18, f, 4); E(0, -11, 52, 12, dim('#ff9a4a')); } else { S('M-66 -14C-62 20 62 20 66 -14Q0 14 -66 -14Z', f, 4); L('M-60 -6 -20 12M-40 -2 10 13M-10 4 40 8M10 4 58 -8M-58 -12 -66 -22M56 -10 70 -18', dim('#7a4a2b'), 3.5); } }
      if (sp === 'fantasmino') { const f = dim('#9a6237'); if (!front) { S('M-62 -14 -56 -62Q0 -78 56 -62L62 -14Z', f, 4); P('M-50 -18 -46 -54Q0 -66 46 -54L50 -18Z', dim('#6b3f63')); } else { S('M-64 -14H64V18H-64Z', f, 4); L('M-40 -14V18M40 -14V18', dim('#ffd23f'), 6); S('M-9 -18H9V-2H-9Z', dim('#ffd23f'), 3); } }
      if (sp === 'tartaruga') { if (!front) S('M-74 8C-78 -20 -40 -32 0 -32S78 -20 74 8Z', dim('#a9a3a8'), 4); else { S('M-76 8C-60 -10 -46 0 -34 -8 -20 -14 -10 0 4 -7 18 -14 30 0 42 -7 56 -12 66 -2 76 8 60 22 -60 22 -76 8Z', dim('#74c96f'), 4); L('M-50 8l-3 -6M-10 9l3 -6M34 8l-3 -6', dim('#3f8f4c'), 3); } }
      // Una scatola di fiammiferi con la copertina
      if (sp === 'topo') { if (!front) { S('M-66 -34H66V6H-66Z', dim('#f0dcb4'), 4); P('M-60 -28H60V0H-60Z', dim('#c9a877')); S('M-60 -30H-18V-8H-60Z', dim('#ffffff'), 3); } else { S('M-70 -14H70V18H-70Z', dim('#e0363b'), 4); S('M-34 -9H34V13H-34Z', dim('#fff3dc'), 3); L('M-22 7 8 0', dim('#c98a55'), 4); S('M8 4C2 -2 8 -6 14 -8 24 -6 20 4 8 4Z', dim('#ff9a3a'), 2.4); L('M-62 12H-42M42 12H62', dim('#8a2430'), 4); } }
      if (sp === 'yeti') { if (!front) S('M-70 -22Q0 -32 70 -22V8H-70Z', dim('#8fcbe6'), 4); else { S('M-72 -10C-60 -18 -50 -4 -38 -12 -26 -18 -16 -4 -4 -12 8 -18 18 -4 30 -12 42 -18 52 -4 72 -10L68 16H-68Z', dim('#fff3dc'), 4); L('M-40 4l4 5M-10 2l4 5M22 4l4 5M50 3l4 5', dim('#d9b684'), 3); } }
    });
  }
  function park(q, dim, st) {
    const leaf = dim({ primavera: '#f9b4cd', estate: '#4fb562', autunno: '#ee7d3b', inverno: '#eaf4fa' }[st]);
    for (const [x, y, r] of [[250, 176, 20], [284, 168, 26], [312, 180, 20]]) E(x, y, r, r, null, 6); for (const [x, y, r] of [[250, 176, 20], [284, 168, 26], [312, 180, 20]]) E(x, y, r, r, leaf);
    P('M0 204C80 196 240 196 320 204V280H0Z', q[2]); S('M120 290C130 250 210 232 330 226V250C250 256 214 270 210 290Z', dim('#f0dcb4'), 3);
    // Scivolo
    S('M20 128H29V218H20ZM50 128H59V218H50Z', dim('#58c3e0'), 3.5); L('M29 146H50M29 164H50M29 182H50M29 200H50', K, 7); L('M29 146H50M29 164H50M29 182H50M29 200H50', dim('#ffffff'), 3); S('M50 128C70 134 78 190 112 204L122 214H98C70 204 62 160 50 148Z', dim('#e0363b'), 3.5); S('M12 122H66L39 96Z', dim('#ffd23f'), 3.5);
    // Altalena
    L('M196 216 214 120M268 216 250 120', K, 10); L('M196 216 214 120M268 216 250 120', dim('#9468d8'), 5); L('M206 120H258', K, 10); L('M206 120H258', dim('#9468d8'), 5); L('M224 122V186M242 122V186', K, 2.6); S('M218 184H248V192H218Z', dim('#ffd23f'), 3);
  }
  function beach(q, dim, night) {
    P('M0 142H320V280H0Z', dim('#3fb1d8')); P('M0 176Q40 168 80 176T160 176T240 176T320 176V214H0Z', dim('#6fcde6')); alpha(.7, () => L('M20 156h26M110 152h34M212 160h28M66 166h20M270 152h24', '#ffffff', 3));
    S('M214 146 268 146 258 160H226Z', dim('#e0363b'), 3); L('M240 146V100', K, 4); S('M243 102C262 114 268 128 270 140H243Z', dim('#ffffff'), 3); S('M237 108C226 118 220 130 218 140H237Z', dim('#ffd23f'), 3);
    P('M0 204Q40 194 80 202T160 200T240 204T320 198V280H0Z', '#ffffff'); P('M0 211Q40 201 80 209T160 207T240 211T320 205V280H0Z', dim('#f8dfa4'));
    for (let i = 0; i < 16; i++) E((i * 83 + 9) % 316, 222 + (i * 37) % 52, 2.4, 1.6, dim('#e0bd74'));
    // Palma
    S('M34 232C40 190 38 150 52 112L62 116C52 154 54 194 52 232Z', dim('#b97d48'), 3.5); L('M41 208H52M42 184H52M45 160H54M49 138H57', dim('#7a4a2b'), 3); for (const d of ['M56 114C30 92 8 100 -6 120 14 114 34 116 56 114Z', 'M56 114C48 86 24 74 4 80 22 88 40 98 56 114Z', 'M56 114C64 84 88 72 108 80 92 88 72 98 56 114Z', 'M56 114C84 94 106 104 116 124 98 116 78 118 56 114Z']) S(d, dim('#4fb562'), 3.5); E(50, 120, 6, 6, dim('#8a5530'), 2.6); E(62, 121, 6, 6, dim('#8a5530'), 2.6);
    // Ombrellone
    L('M282 246 272 168', K, 7); L('M282 246 272 168', '#ffffff', 3); S('M228 182C232 150 264 138 288 150 310 158 320 172 322 184 290 170 262 170 228 182Z', dim('#f0568c'), 3.5); P('M256 172C258 156 266 148 274 147 284 150 290 158 293 172 280 169 268 169 256 172Z', '#ffffff'); L('M228 182C232 150 264 138 288 150 310 158 320 172 322 184 290 170 262 170 228 182Z', K, 3.5);
  }

  function sky(sc, natale, luogo = 'prato', sp = 'gatto') {
    const { st, ora, me } = sc, W = c.canvas.width, H = c.canvas.height, casa = luogo === 'casa', key = [st, ora, me, natale, W, luogo, casa && sp].join(), night = ora === 'notte', grey = me !== 'sereno';
    if (key !== bgKey) {
      bg = document.createElement('canvas'); bg.width = W; bg.height = H; bgKey = key;
      const keep = c; c = bg.getContext('2d'); c.scale(W / 320, W / 320); c.lineJoin = c.lineCap = 'round';
      let [a, b] = night ? ['#2a2360', '#7a5aa8'] : ora === 'tramonto' ? ['#f58a6b', '#fde3a8'] : ['#5cc3ec', '#d5f1fa'];
      if (grey) { const g = night ? '#2c3050' : me === 'temporale' ? '#59627a' : '#a3b5c3', k = me === 'nuvole' ? .4 : .7; a = mix(a, g, k); b = mix(b, g, k); }
      const g = c.createLinearGradient(0, 0, 0, 215); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, 320, 280);
      if (!grey) {
        if (night) { for (let i = 0; i < 22; i++) E((i * 73) % 316, (i * 47) % 130, 1 + i % 2, 1 + i % 2, '#fff6c9'); E(262, 48, 23, 23, '#fff3c4'); E(251, 42, 20, 20, mix(a, b, .2)); }
        else { const sun = ora === 'tramonto' ? '#fff0b0' : '#ffe06a'; alpha(.25, () => E(262, 50, 36, 36, sun)); E(262, 50, 24, 24, sun); }
      }
      const q = LAND[st].map(v => night ? mix(v, '#27306a', .58) : grey ? mix(v, '#7d8a98', .22) : v), dim = v => night ? mix(v, '#27306a', .45) : v;
      if (casa) {
        if (sp !== 'fenice') P('M0 150C80 120 200 140 320 126V280H0Z', q[1]);
        const buio = v => night ? mix(v, '#27306a', .32) : v; room(sp, buio); bed(sp, false, buio);
      } else if (luogo === 'spiaggia') beach(q, dim, night);
      else {
      P('M0 178C60 140 110 150 160 174S260 134 320 168V280H0Z', q[0]); P('M0 200C80 178 150 196 210 192S290 182 320 190V280H0Z', q[1]);
      if (luogo === 'parco') park(q, dim, st);
      else if (st === 'inverno') {
        S('M46 202H56V222H46Z', dim('#8a5a3a'), 3.5); const t = dim('#2f9270');
        for (const [y, w] of [[156, 38], [126, 30], [100, 22]]) { const d = `M51 ${y - 24}C${54 + w * .3} ${y} ${51 + w * .7} ${y + 26} ${51 + w} ${y + 36}Q51 ${y + 50} ${51 - w} ${y + 36}C${51 - w * .7} ${y + 26} ${48 - w * .3} ${y} 51 ${y - 24}Z`; S(d, t, 3.5); if (!natale) clip(d, () => P(`M${51 - w} ${y - 30}H${51 + w}V${y + 4}Q${51 + w * .5} ${y + 12} ${51 + w * .25} ${y + 4}T${51 - w * .25} ${y + 4}T${51 - w} ${y + 4}Z`, dim('#ffffff'))); L(d, K, 3.5); }
      } else {
        S('M42 150H58L62 222H38Z', dim('#9a6237'), 3.5); const f = dim({ primavera: '#f9b4cd', estate: '#4fb562', autunno: '#ee7d3b' }[st]), o = [[24, 142, 22], [76, 142, 22], [36, 116, 24], [66, 114, 24], [50, 134, 28]];
        for (const [x, y, r] of o) E(x, y, r, r, null, 7); for (const [x, y, r] of o) E(x, y, r, r, f);
        alpha(.5, () => { E(38, 108, 11, 7, '#ffffff', 0, -.4); }); for (const [x, y] of [[26, 144], [62, 128], [78, 146], [46, 150], [70, 106]]) E(x, y, 4, 4, dim({ primavera: '#ffffff', estate: '#e0363b', autunno: '#ffc93a' }[st]));
      }
      if (luogo !== 'parco') P('M0 216C80 206 240 206 320 216V280H0Z', q[2]);
      for (let i = 0; i < 14; i++) {
        const x = (i * 89 + 12) % 312, y = 228 + (i * 31) % 46;
        if (st === 'inverno') alpha(.7, () => E(x, y, 7, 2, q[3])); else L(`M${x} ${y}l-3 -7M${x} ${y}v-9M${x} ${y}l3 -7`, q[3], 2);
        if (st === 'primavera' && i % 2) { for (let j = 0; j < 5; j++) E(x + 9 + Math.cos(j * 1.257) * 3.2, y + Math.sin(j * 1.257) * 3.2, 2.4, 2.4, dim(i % 4 === 1 ? '#ffffff' : '#f0568c')); E(x + 9, y, 2, 2, dim('#ffd23f')); }
        if (st === 'autunno' && i % 2) E(x + 8, y, 6, 3, dim('#ee7d3b'), 1.5, i);
      }
      }
      c = keep;
    }
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(bg, 0, 0); c.restore();
    c.lineJoin = c.lineCap = 'round';
    if (casa && !aperta(sp)) return;
    const t = now(), col = night ? '#6b6a94' : me === 'temporale' ? '#78819a' : grey ? '#e4ebef' : '#ffffff';
    for (const [x, y, k] of grey ? [[0, 40, 1], [90, 64, .85], [180, 34, 1.05], [270, 58, .9], [350, 40, 1]] : night ? [] : [[20, 46, .75], [230, 84, .6]]) cloud((x + t / 360) % 430 - 55, y, k, col);
    if (natale && st === 'inverno' && luogo === 'prato') {
      at(51, 76, .55, () => S('M0 -20 6 -6 21 -5 9 5 13 20 0 11 -13 20 -9 5 -21 -5 -6 -6Z', '#ffd23f', 5));
      [[42, 112], [60, 118], [34, 136], [54, 142], [70, 150], [28, 176], [48, 180], [74, 182]].forEach(([x, y], i) => E(x, y, 4.2, 4.2, (i + Math.floor(t / 600)) % 2 ? ['#e0363b', '#ffd23f', '#58c3e0', '#f0568c'][i % 4] : '#fff3c4', 1.8));
    }
  }
  // In casa il tempo si vede solo dalla finestra
  function weather(sc, luogo, sp) {
    if (luogo !== 'casa' || aperta(sp)) return fall(sc);
    clip(ROOM[sp].win, () => { c.translate(20, 20); c.scale(.62, .62); if (sp === 'germoglio') { c.setTransform(c.canvas.width / 320, 0, 0, c.canvas.width / 320, 0, 0); } fall(sc); });
    const w = ROOM[sp].win; if (sp !== 'germoglio' && sp !== 'drago') { const m = { unicorno: 'M82 32V116M42 76H122', fantasmino: 'M82 42V118M44 80H120', yeti: '', topo: '' }[sp] ?? 'M82 40V116M40 78H124'; if (m) { L(m, K, 7); if (sp !== 'fantasmino') L(m, '#ffffff', 3); } }
  }
  function fall({ st, me }) {
    const t = calm ? 4000 : Date.now();
    if (me === 'pioggia' || me === 'temporale') { const n = me === 'temporale' ? 62 : 40; c.beginPath(); for (let i = 0; i < n; i++) { const y = (i * 77 + t / 2.4) % 300 - 14, x = (i * 131 - y * .18 + 340) % 330; c.moveTo(x, y); c.lineTo(x - 2.4, y + 13); } c.strokeStyle = 'rgba(222,241,252,.9)'; c.lineWidth = 2.4; c.stroke(); for (let i = 0; i < 7; i++) { const p = (t / 700 + i * .37) % 1; alpha(1 - p, () => { c.beginPath(); c.ellipse((i * 103) % 310, 232 + (i * 43) % 44, 4 + p * 9, 1.5 + p * 3, 0, 0, 7); c.strokeStyle = '#def1fc'; c.lineWidth = 1.8; c.stroke(); }); } }
    if (me === 'neve') { c.fillStyle = '#ffffff'; c.beginPath(); for (let i = 0; i < 46; i++) { const r = 2 + i % 3 * 1.2, y = (i * 73 + t / 19 * (1 + i % 3 * .35)) % 292 - 6, x = (i * 119 + Math.sin(t / 900 + i) * 12 + 330) % 330; c.moveTo(x + r, y); c.arc(x, y, r, 0, 7); } c.fill(); }
    if (me === 'temporale' && !calm && t % 5200 < 300) S('M226 60 204 104 222 104 210 146 246 92 226 92 240 60Z', '#fff39a', 3.5);
    if (me === 'nebbia') for (let i = 0; i < 5; i++) alpha(.4, () => E((i * 108 + t / 80) % 480 - 80, 110 + i * 33, 120, 17, '#f2f6f8'));
    if (st === 'autunno' && me !== 'neve') for (let i = 0; i < 6; i++) { const y = (i * 91 + t / 24) % 292 - 6, x = (i * 77 + Math.sin(t / 700 + i) * 24 + 330) % 325; E(x, y, 6, 3.2, i % 2 ? '#ee7d3b' : '#ffc93a', 1.6, Math.sin(t / 400 + i)); }
  }

  /* ---------- Oggetti ---------- */
  const STAR = 'M0 -11 3.4 -3.6 11.4 -2.8 5.4 2.7 7.2 10.6 0 6.4 -7.2 10.6 -5.4 2.7 -11.4 -2.8 -3.4 -3.6Z', HEART = 'M0 10C-14 0 -13 -10 -6 -10 -2 -10 0 -7 0 -5 0 -7 2 -10 6 -10 13 -10 14 0 0 10Z';
  const star = (x, y, k = 1) => at(x * U, y * U, k, () => S(STAR, '#ffd23f', 2.6));
  const heart = (x, y, k = 1) => at(x * U, y * U, k, () => S(HEART, '#f4435a', 2.6));
  const coin = (x, y) => at(x * U, y * U, 1, () => { E(0, 0, 9, 9, '#ffd23f', 2.6); E(0, 0, 4.5, 4.5, '#e6a21f'); });
  const poop = x => at(x * U, 254, 1, () => { alpha(.25, () => E(0, 2, 17, 4, '#27306a')); S('M-14 0C-20 -8 -12 -13 -8 -12 -10 -20 -2 -21 2 -28 6 -22 10 -20 8 -12 14 -12 18 -6 14 0Z', '#8a5a3a', 3); L('M-6 -11Q0 -8 7 -11', K, 2); });
  const fence = () => { for (const y of [204, 218]) S(`M-4 ${y}H324V${y + 6}H-4Z`, '#c98a55', 2.6); for (let i = 0; i < 7; i++) S(`M${14 + i * 48} 234V200L${20 + i * 48} 192 ${26 + i * 48} 200V234Z`, '#d99a63', 2.6); };
  const THING = {
    regalo: () => { S('M-16 -8H16V16H-16Z', '#e0363b'); P('M-4 -8H4V16H-4Z', '#ffd23f'); S('M-18 -12H18V-4H-18Z', '#f4555a'); S('M0 -12C-16 -14 -14 -24 -7 -22 -2 -20 0 -16 0 -12 0 -16 2 -20 7 -22 14 -24 16 -14 0 -12Z', '#ffd23f'); },
    carbone: () => { S('M-16 8 -12 -8 0 -14 13 -9 17 5 8 14 -8 15Z', '#4a4550'); L('M-6 -5 2 -7M6 2 10 0', '#8b8494', 2.5); },
    cuore: () => { S('M0 17C-24 0 -21 -17 -10 -17 -4 -17 0 -11 0 -8 0 -11 4 -17 10 -17 21 -17 24 0 0 17Z', '#f0568c'); E(-9, -9, 4, 3, '#ffffff', 0, -.6); },
    spezzato: () => { S('M0 17C-24 0 -21 -17 -10 -17 -4 -17 0 -11 0 -8 0 -11 4 -17 10 -17 21 -17 24 0 0 17Z', '#6d6578'); L('M0 -8 -5 -1 4 4 0 14', '#ffffff', 3); },
    mascherina: () => { S('M-19 -7Q-9 -15 0 -8 9 -15 19 -7 20 8 9 9 3 9 0 3 -3 9 -9 9 -20 8 -19 -7Z', '#9468d8'); E(-9, -1, 4.5, 4, K); E(9, -1, 4.5, 4, K); E(-15, -14, 3, 8, '#ffd23f', 2, -.4); E(15, -14, 3, 8, '#f0568c', 2, .4); },
    gavettone: () => { S('M0 -12C16 -8 18 16 0 17 -18 16 -16 -8 0 -12Z', '#58c3e0'); S('M0 -12 -5 -18H5Z', '#58c3e0'); E(-6, -1, 3, 5, '#ffffff', 0, .4); },
    gelato: () => { S('M-9 2 0 20 9 2Z', '#e8b56a'); E(0, -5, 12, 11, '#f7a8c4', 3); E(-4, -9, 3, 3, '#ffffff'); E(0, -17, 4, 4, '#e0363b', 2.4); },
    riccio: () => { for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; L(`M0 0L${(Math.cos(a) * 18).toFixed(1)} ${(Math.sin(a) * 18).toFixed(1)}`, K, 3.4); } E(0, 0, 11, 11, '#7a50bd', 3); E(-4, -1, 2, 2.6, '#ffffff'); E(4, -1, 2, 2.6, '#ffffff'); },
    uovo: () => { const d = 'M0 16C-15 16 -17 -2 -11 -10 -6 -18 6 -18 11 -10 17 -2 15 16 0 16Z'; S(d, '#58c3e0'); clip(d, () => { P('M-20 -3 -13 -8 -6 -3 1 -8 8 -3 15 -8 20 -3V5L15 0 8 5 1 0 -6 5 -13 0 -20 5Z', '#fff3dc'); P('M-20 9H20V13H-20Z', '#f0568c'); }); L(d, K, 3); },
    pulcino: () => { E(0, 2, 15, 14, '#ffd23f', 3); E(-5, -2, 2, 2.6, K); E(5, -2, 2, 2.6, K); S('M-3 2H3L0 6Z', '#ff9a3a', 2); L('M-2 -12 0 -17 2 -12', K, 2.4); },
    fantasma: () => { S('M-14 16V-3C-14 -20 14 -20 14 -3V16L9 11 4.5 16 0 11 -4.5 16 -9 11Z', '#ffffff'); E(-5, -3, 2.6, 3.6, K); E(5, -3, 2.6, 3.6, K); E(0, 5, 3, 3, '#8a2430'); },
    zucca: () => { E(-7, 3, 11, 12, '#ff9a3a', 3); E(7, 3, 11, 12, '#ff9a3a', 3); E(0, 3, 9, 13, '#ffab55', 3); S('M-2 -10C-2 -16 2 -18 5 -17L3 -10Z', '#2f8f57', 2.4); P('M-9 0 -5 -5 -2 0ZM2 0 5 -5 9 0Z', K); L('M-8 7 -3 10 2 7 8 10', K, 2.6); }
  };
  const COPPIE = { natale: ['regalo', 'carbone'], valentino: ['cuore', 'spezzato'], carnevale: ['mascherina', 'gavettone'], ferragosto: ['gelato', 'riccio'], pasqua: ['uovo', 'pulcino'], halloween: ['fantasma', 'zucca'] };
  const thing = (f, o) => at(o.x * U, o.y * U, 1.05, () => { lw = 3; THING[COPPIE[f][+!!o.bad]](); lw = 5; });
  const hole = (x, y, f) => { S(`M${x * U - 24} ${y * U}Q${x * U} ${y * U - 9} ${x * U + 24} ${y * U}Q${x * U} ${y * U + 12} ${x * U - 24} ${y * U}Z`, f === 'pasqua' ? '#5fb85a' : '#6b4a32', 2.8); };
  function plate(x, y, p, dish) {
    at(x * U, y * U + 14, 1, () => {
      E(0, 6, 34, 9, '#eef2f4', 3); E(0, 4, 23, 5, '#ffffff');
      const k = .35 + .65 * p; c.translate(0, 4); c.scale(k, k); lw = 3;
      if (dish === 'pappa') { S('M-20 0C-22 -16 22 -16 20 0 10 5 -10 5 -20 0Z', '#9a5530'); S('M-13 -11C-14 -23 14 -23 13 -11 6 -7 -6 -7 -13 -11Z', '#c67a45'); E(-5, -18, 4, 2.4, '#e8ab78'); }
      if (dish === 'carota') { S('M-18 -12C-12 -20 0 -16 22 0 0 4 -16 2 -18 -12Z', '#ff8f3a'); L('M-8 -13 -5 -8M2 -10 4 -5', '#c96416', 2.4); S('M-17 -11C-30 -10 -34 -16 -36 -22 -26 -22 -20 -20 -17 -11Z', '#4fb562'); S('M-17 -12C-24 -20 -24 -26 -20 -32 -14 -26 -12 -20 -17 -12Z', '#7fd08f'); }
      if (dish === 'dolce') { S('M-19 0V-14H19V0Q0 5 -19 0Z', '#fff3dc'); L('M-18 -6H18', '#f0568c', 3); S('M-20 -14C-20 -24 20 -24 20 -14 16 -8 12 -14 8 -10 4 -8 0 -14 -4 -10 -8 -6 -14 -14 -20 -14Z', '#f7a8c4'); E(0, -26, 5.5, 5.5, '#e0363b', 2.6); }
      lw = 5;
    });
  }
  function bath(m) {
    for (const [x, y, r] of m.foam) E(x * U, y * U, r * U + 3, r * U + 3, '#a9cfe4'); for (const [x, y, r] of m.foam) { E(x * U, y * U, r * U + 1.4, r * U + 1.4, '#ffffff'); }
    at(m.x * U, m.y * U, 1, () => { S('M-24 -8C-24 -18 24 -18 24 -8V8C24 17 -24 17 -24 8Z', '#ffd23f', 3.5); for (const [a, b, r] of [[-12, -4, 3], [2, 4, 4], [12, -5, 2.6], [-3, -8, 2], [-14, 7, 2.4]]) E(a, b, r, r, '#d99a1f'); }, -.15);
  }
  function germs(list) {
    c.fillStyle = '#f9a9b5'; c.fillRect(0, 0, 320, 280);
    for (let i = 0; i < 9; i++) { const x = (i * 103) % 320, y = (i * 73) % 280; E(x, y, 30, 24, '#fbc0c9'); E(x, y, 10, 8, '#ee8397'); }
    c.lineCap = c.lineJoin = 'round';
    for (const [x, y, col] of list) at(x * U, y * U, 1, () => {
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, u = Math.cos(a), v = Math.sin(a); L(`M${(u * 14).toFixed(1)} ${(v * 14).toFixed(1)}L${(u * 23).toFixed(1)} ${(v * 23).toFixed(1)}`, K, 4); E(u * 24, v * 24, 3.6, 3.6, col, 2); }
      E(0, 0, 17, 17, col, 3.4); for (const a of [-6, 6]) { E(a, -2, 4.6, 5.4, '#ffffff'); E(a, -1, 2.2, 2.8, K); } L('M-10 -9 -3 -7M10 -9 3 -7', K, 2.8); L('M-6 9Q0 5 6 9', K, 2.6);
    });
  }
  const ball = (x, y, r) => at(x * U, y * U, 1, () => { E(0, 0, 20, 20, '#ffffff', 0); c.save(); c.beginPath(); c.arc(0, 0, 20, 0, 7); c.clip(); ['#e0363b', '#ffffff', '#58c3e0', '#ffffff', '#ffd23f', '#ffffff'].forEach((f, i) => { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 21, i * Math.PI / 3, (i + 1) * Math.PI / 3); c.fillStyle = f; c.fill(); }); c.restore(); E(0, 0, 20, 20, null, 3.5); E(0, 0, 4, 4, '#ffffff', 2.4); }, r);
  const crab = (x, y) => at(x * U, y * U, 1, () => { const w = Math.sin(now() / 90) * 2; L(`M-12 4 -20 ${10 + w}M-9 8 -14 ${14 - w}M12 4 20 ${10 - w}M9 8 14 ${14 + w}M-12 -4 -18 -12M12 -4 18 -12`, K, 3.4); E(0, 0, 15, 10, '#ff7a4d', 3); for (const a of [-1, 1]) { S(`M${a * 18} -10C${a * 10} -16 ${a * 14} -26 ${a * 22} -24L${a * 18} -18 ${a * 27} -18C${a * 28} -12 ${a * 24} -9 ${a * 18} -10Z`, '#ff7a4d', 2.6); E(a * 5, -12, 4, 4.4, '#ffffff', 2); E(a * 5, -12, 1.8, 2, K); } L('M-4 2Q0 5 4 2', K, 2.4); });
  const shell = (x, y) => at(x * U, y * U, 1, () => { S('M0 12C-6 12 -18 0 -15 -7 -12 -14 12 -14 15 -7 18 0 6 12 0 12Z', '#f7a8c4', 3); L('M0 11V-11M-2 10 -9 -8M2 10 9 -8', K, 2); });
  const SIMBOLI = ['regalo', 'cuore', 'gelato', 'uovo', 'zucca', 'fantasma'];
  // Carta del gioco delle coppie. a: 0 coperta, 1 scoperta
  function card(x, y, w, h, a, i, fatta, scelta) {
    const k = Math.abs(a * 2 - 1); c.save(); c.translate(x * U, y * U); c.scale(Math.max(.05, k), 1); if (fatta) c.globalAlpha = .55;
    const W = w * U / 2, H = h * U / 2; c.beginPath(); c.roundRect(-W, -H, W * 2, H * 2, 9); c.fillStyle = a > .5 ? '#ffffff' : '#9468d8'; c.fill(); c.strokeStyle = scelta ? '#e0363b' : K; c.lineWidth = scelta ? 6 : 3.5; c.stroke();
    if (a > .5) { lw = 3; c.scale(1.15, 1.15); THING[SIMBOLI[i]](); lw = 5; } else S(STAR, '#ffd23f', 2.6);
    c.restore();
  }
  const veil = () => { c.fillStyle = 'rgba(74,29,34,.35)'; c.fillRect(0, 0, 320, 280); };
  function bar(p) { c.beginPath(); c.roundRect(20, 11, 280, 12, 6); c.fillStyle = '#ffffff'; c.fill(); if (p > 0) { c.beginPath(); c.roundRect(20, 11, Math.max(12, 280 * p), 12, 6); c.fillStyle = '#ffd23f'; c.fill(); } c.beginPath(); c.roundRect(20, 11, 280, 12, 6); c.strokeStyle = K; c.lineWidth = 3; c.stroke(); }

  // Ritratto fermo in un canvas quadrato, per scelta, negozio e album
  function still(cv, o) {
    const keep = c, kc = calm; calm = true; cv.width = cv.height = 180; c = cv.getContext('2d'); c.scale(1.2, 1.2);
    pet(30, 55.5, { umore: 'sereno', ...o, scala: .54, fissa: true }); c = keep; calm = kc;
  }
  window.Disegni = {
    usa(ctx, fermo) { c = ctx; calm = fermo; },
    sky, weather, pet, egg, star, heart, coin, poop, fence, thing, hole, plate, bath, germs, bar, still, bed, ball, crab, shell, card, veil, LETTO, aperta, tinta
  };
})();
