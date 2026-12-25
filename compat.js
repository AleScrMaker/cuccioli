// Per telefoni e tablet meno recenti: aggiunge le funzioni che al browser mancano.
// Va caricato per primo e scritto in JavaScript semplice, così parte ovunque.
(function () {
  if (typeof globalThis === 'undefined') window.globalThis = window;
  if (!Object.hasOwn) Object.hasOwn = function (o, k) { return Object.prototype.hasOwnProperty.call(o, k); };
  if (!Object.fromEntries) Object.fromEntries = function (l) { var o = {}; Array.from(l).forEach(function (p) { o[p[0]] = p[1]; }); return o; };

  if (!Array.prototype.flatMap) Array.prototype.flatMap = function (f) { return Array.prototype.concat.apply([], this.map(f)); };

  var P = window.CanvasRenderingContext2D && CanvasRenderingContext2D.prototype;
  if (P && !P.roundRect) P.roundRect = function (x, y, w, h, r) {
    r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
    this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r);
    this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath();
  };

  // Finestre (Negozio, Personaggi, Nuovo): senza <dialog> si mostrano con lo stile .vecchio
  Array.prototype.forEach.call(document.querySelectorAll('dialog'), function (d) {
    if (d.showModal) return;
    d.className += ' vecchio';
    d.showModal = function () { d.setAttribute('open', ''); };
    d.close = function () { d.removeAttribute('open'); };
  });

  // Tocchi: senza eventi "pointer" si passa da quelli "touch"
  if (!window.PointerEvent) ['cv', 'pad'].forEach(function (id) {
    var el = document.getElementById(id), manda = function (nome) { return function (e) {
      var t = e.changedTouches[0]; e.preventDefault();
      if (el[nome]) el[nome]({ clientX: t.clientX, clientY: t.clientY, buttons: 1, pointerId: 1, pointerType: 'touch', preventDefault: function () {} });
    }; };
    el.setPointerCapture = function () {};
    el.addEventListener('touchstart', manda('onpointerdown'), { passive: false });
    el.addEventListener('touchmove', manda('onpointermove'), { passive: false });
  });

  // iPhone e iPad non guardano "user-scalable=no": il pizzico si ferma qui
  var fermo = function (e) { if (e.cancelable !== false) e.preventDefault(); };
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(function (n) { document.addEventListener(n, fermo, { passive: false }); });
  document.addEventListener('touchmove', function (e) { if (e.touches.length > 1) fermo(e); }, { passive: false });

  // Se qualcosa si rompe lo si dice, invece di lasciare il gioco fermo senza spiegazioni
  var detto = false;
  window.addEventListener('error', function (e) {
    if (detto || !e.message) return; detto = true;
    var p = document.createElement('p'), v = /OS (\d+[_.]\d+)/.exec(navigator.userAgent) || /Version\/([\d.]+)/.exec(navigator.userAgent);
    p.className = 'guasto'; p.setAttribute('role', 'alert');
    p.textContent = 'Qualcosa non ha funzionato. Chiudi e riapri il gioco: i tuoi progressi sono salvi. Se succede ancora, manda una foto di questo messaggio. (' + e.message + ', ' + String(e.filename || '').split('/').pop() + ':' + e.lineno + (v ? ', versione ' + v[1] : '') + ')';
    p.onclick = function () { p.remove(); };
    document.body.appendChild(p);
  });
})();
