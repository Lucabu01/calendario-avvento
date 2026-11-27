/* ==========================================================================
   Utility e mini-giochi (memory, gratta, fiocchi, tris)
   Non serve modificare questo file: i giochi si configurano da contenuti.js
   ========================================================================== */

const AV = (() => {
  'use strict';

  const riduciMovimento = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /** Crea un elemento HTML: el('div', {class:'x', testo:'ciao'}, figlio1, figlio2) */
  function el(tag, attrs = {}, ...figli) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v === false || v == null) continue;
      if (k === 'class') e.className = v;
      else if (k === 'testo') e.textContent = v;
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v);
    }
    for (const f of figli.flat()) if (f != null) e.append(f);
    return e;
  }

  /** Mescola una copia dell'array (rnd = generatore di numeri casuali, opzionale) */
  function mescola(arr, rnd = Math.random) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // Funzioni da eseguire quando si chiude la scheda (timer dei giochi, ecc.)
  const pulizie = [];
  const inPulizia = fn => pulizie.push(fn);
  function pulisci() { while (pulizie.length) { try { pulizie.pop()(); } catch (e) { /* ignora */ } } }

  /** Coriandoli! */
  let festaInCorso = false;
  function festa() {
    if (riduciMovimento || festaInCorso) return;
    festaInCorso = true;
    let c = document.getElementById('coriandoli');
    if (!c) { c = el('canvas', { id: 'coriandoli', 'aria-hidden': 'true' }); document.body.append(c); }
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = innerWidth, H = innerHeight;
    c.width = W * dpr; c.height = H * dpr;
    const ctx = c.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const colori = ['#e8c067', '#b3202a', '#fff6e0', '#2e7d46', '#e0556b', '#5aa9e6'];
    const pezzi = Array.from({ length: 110 }, () => ({
      x: W / 2 + (Math.random() - .5) * 100, y: H * .55,
      vx: (Math.random() - .5) * 12, vy: -Math.random() * 14 - 4,
      r: Math.random() * 6 + 4, c: colori[Math.floor(Math.random() * colori.length)],
      rot: Math.random() * 6, vr: (Math.random() - .5) * .4
    }));
    let frame = 0;
    (function passo() {
      ctx.clearRect(0, 0, W, H);
      let vivi = 0;
      for (const p of pezzi) {
        p.vy += .35; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.rot += p.vr;
        if (p.y < H + 20) vivi++;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.fillStyle = p.c; ctx.fillRect(-p.r / 2, -p.r / 2, p.r, p.r * 1.6);
        ctx.restore();
      }
      if (vivi && ++frame < 260) requestAnimationFrame(passo);
      else { ctx.clearRect(0, 0, W, H); festaInCorso = false; }
    })();
  }

  /* ---------------------------------------------------------------- MEMORY */
  function memory(cfg) {
    const immagini = Array.isArray(cfg.immagini) && cfg.immagini.length > 0;
    const simboli = immagini ? cfg.immagini
      : (Array.isArray(cfg.coppie) && cfg.coppie.length ? cfg.coppie : ['🎄', '🎁', '⭐', '🦌', '🍪', '🔔']);
    const info = el('p', { class: 'gioco-info', testo: 'Trova tutte le coppie!' });
    const griglia = el('div', { class: 'memory' });
    let prima = null, blocco = false, trovate = 0, mosse = 0;

    mescola(simboli.flatMap(s => [s, s])).forEach(s => {
      const faccia = el('div', { class: 'carta-faccia' },
        immagini ? el('img', { src: s, alt: '', draggable: 'false' }) : s);
      const carta = el('button', { class: 'carta', type: 'button', 'aria-label': 'Carta coperta' },
        el('div', { class: 'carta-in' }, el('div', { class: 'carta-dorso', testo: '🎄' }), faccia));
      carta.dataset.valore = s;
      carta.addEventListener('click', () => {
        if (blocco || carta.classList.contains('girata')) return;
        carta.classList.add('girata');
        if (!prima) { prima = carta; return; }
        const a = prima; prima = null; mosse++;
        if (a.dataset.valore === carta.dataset.valore) {
          a.classList.add('trovata'); carta.classList.add('trovata');
          if (++trovate === simboli.length) {
            info.textContent = (cfg.premio || 'Hai vinto!') + `  (${mosse} mosse)`;
            festa();
          } else info.textContent = `Coppie trovate: ${trovate} / ${simboli.length}`;
        } else {
          blocco = true;
          setTimeout(() => { a.classList.remove('girata'); carta.classList.remove('girata'); blocco = false; }, 850);
        }
      });
      griglia.append(carta);
    });
    return el('div', {}, info, griglia);
  }

  /* ---------------------------------------------------------------- GRATTA */
  function gratta(cfg) {
    const info = el('p', { class: 'gioco-info', testo: 'Gratta con il dito!' });
    const cv = el('canvas');
    const box = el('div', { class: 'gratta' }, el('div', { class: 'gratta-sotto', testo: cfg.testo || '🎁' }), cv);

    requestAnimationFrame(() => {
      const w = box.clientWidth, h = box.clientHeight;
      if (!w || !h) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = w * dpr; cv.height = h * dpr;
      const ctx = cv.getContext('2d', { willReadFrequently: true });
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#b9b9c4'); g.addColorStop(.5, '#f1f1f6'); g.addColorStop(1, '#a3a3ae');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#6a6a75'; ctx.font = 'bold 22px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText('✨ Gratta qui ✨', w / 2, h / 2 + 8);
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineWidth = 36; ctx.lineCap = 'round'; ctx.lineJoin = 'round';

      let giu = false, ultimo = null, fatto = false;
      const pos = e => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
      const tratto = (a, b) => {
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        ctx.beginPath(); ctx.arc(b.x, b.y, 18, 0, 7); ctx.fill();
      };
      function controlla() {
        if (fatto) return;
        const d = ctx.getImageData(0, 0, cv.width, cv.height).data;
        let vuoti = 0, tot = 0;
        for (let i = 3; i < d.length; i += 64) { tot++; if (d[i] === 0) vuoti++; }
        if (vuoti / tot > .5) {
          fatto = true; cv.classList.add('svanita');
          info.textContent = cfg.premio || 'Bravo!'; festa();
        }
      }
      cv.addEventListener('pointerdown', e => { giu = true; cv.setPointerCapture(e.pointerId); ultimo = pos(e); tratto(ultimo, ultimo); });
      cv.addEventListener('pointermove', e => { if (!giu) return; const p = pos(e); tratto(ultimo, p); ultimo = p; });
      const fine = () => { if (giu) { giu = false; controlla(); } };
      cv.addEventListener('pointerup', fine);
      cv.addEventListener('pointercancel', fine);
    });
    return el('div', {}, info, box);
  }

  /* --------------------------------------------------------------- FIOCCHI */
  function fiocchi(cfg) {
    const secondi = cfg.secondi || 20, obiettivo = cfg.obiettivo || 15;
    const info = el('p', { class: 'gioco-info', testo: `Prendi ${obiettivo} fiocchi in ${secondi} secondi!` });
    const area = el('div', { class: 'fiocchi-area' });
    let punti = 0, resto = secondi, tFiocchi = null, tOrologio = null, attivo = false;

    const ferma = () => { clearInterval(tFiocchi); clearInterval(tOrologio); attivo = false; };
    inPulizia(ferma);

    const aggiorna = () => { info.textContent = `❄️ ${punti} / ${obiettivo}      ⏱ ${resto}s`; };

    function schermata(messaggio, etichetta) {
      area.querySelectorAll('.fiocco').forEach(f => f.remove());
      area.append(el('div', { class: 'fiocchi-centro' },
        messaggio ? el('p', { testo: messaggio, style: 'margin:0;font-size:1.2rem' }) : null,
        el('button', { class: 'bottone', type: 'button', testo: etichetta, onclick: inizia })));
    }

    function nuovoFiocco() {
      const f = el('span', { class: 'fiocco', testo: '❄️' });
      f.style.left = Math.random() * Math.max(10, area.clientWidth - 56) + 'px';
      f.style.animationDuration = (2.4 + Math.random() * 1.8) + 's';
      f.addEventListener('pointerdown', e => {
        e.preventDefault();
        if (!attivo) return;
        punti++; f.remove(); aggiorna();
      });
      f.addEventListener('animationend', () => f.remove());
      area.append(f);
    }

    function fine() {
      ferma();
      const vinto = punti >= obiettivo;
      info.textContent = vinto ? (cfg.premio || 'Hai vinto!') : `Ne hai presi ${punti}: ancora un tentativo?`;
      schermata(vinto ? `Ne hai presi ${punti}! 🎉` : `Ne hai presi ${punti}…`, vinto ? 'Gioca ancora' : 'Riprova');
      if (vinto) festa();
    }

    function inizia() {
      area.querySelector('.fiocchi-centro')?.remove();
      punti = 0; resto = secondi; attivo = true; aggiorna();
      nuovoFiocco();
      tFiocchi = setInterval(nuovoFiocco, 520);
      tOrologio = setInterval(() => { resto--; aggiorna(); if (resto <= 0) fine(); }, 1000);
    }

    schermata('', 'Inizia ❄️');
    return el('div', {}, info, area);
  }

  /* ------------------------------------------------------------------ TRIS */
  function tris(cfg) {
    const LINEE = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    let b, finito;
    const info = el('p', { class: 'gioco-info' });
    const griglia = el('div', { class: 'tris' });
    const azioni = el('div', { class: 'centrato', style: 'margin-top:14px' });

    const esito = () => {
      for (const l of LINEE) if (b[l[0]] && b[l[0]] === b[l[1]] && b[l[0]] === b[l[2]]) return { chi: b[l[0]], linea: l };
      return b.every(Boolean) ? { chi: '=' } : null;
    };
    const cerca = s => { // cella che completa un tris per il giocatore s
      for (const l of LINEE) {
        const v = l.map(i => b[i]);
        if (v.filter(x => x === s).length === 2 && v.includes('')) return l[v.indexOf('')];
      }
      return null;
    };
    function mossaPc() {
      let m = cerca('O');
      if (m === null && Math.random() < .7) m = cerca('X');   // non sempre para: si può battere!
      if (m === null && !b[4] && Math.random() < .6) m = 4;
      if (m === null) { const l = b.map((v, i) => v ? null : i).filter(i => i !== null); m = l[Math.floor(Math.random() * l.length)]; }
      b[m] = 'O';
    }
    function disegna(e) {
      griglia.replaceChildren(...b.map((v, i) => el('button', {
        type: 'button', 'aria-label': `Cella ${i + 1}`,
        class: 'tris-cella' + (v === 'O' ? ' o' : '') + (e?.linea?.includes(i) ? ' vincente' : ''),
        testo: v, onclick: () => gioca(i)
      })));
    }
    function gioca(i) {
      if (finito || b[i]) return;
      b[i] = 'X';
      let e = esito();
      if (!e) { mossaPc(); e = esito(); }
      disegna(e);
      if (e) {
        finito = true;
        if (e.chi === 'X') { info.textContent = cfg.premio || 'Hai vinto!'; festa(); }
        else info.textContent = e.chi === 'O' ? 'Ha vinto il computer… rivincita?' : 'Pareggio! Rivincita?';
        azioni.replaceChildren(el('button', { class: 'bottone secondario', type: 'button', testo: 'Rigioca', onclick: nuova }));
      }
    }
    function nuova() {
      b = Array(9).fill(''); finito = false;
      info.textContent = 'Tu sei la X. Tocca una cella!';
      azioni.replaceChildren(); disegna();
    }
    nuova();
    return el('div', {}, info, griglia, azioni);
  }

  /* ----------------------------------------------------------------- CUORI */
  // Tieni il dito premuto e trascinalo sui cuori/baci che volano; evita i cuori spezzati.
  // Se stacchi il dito (o finisci le vite) la partita finisce.
  function cuori(cfg) {
    const obiettivo = cfg.obiettivo || 15, vitePartenza = cfg.vite || 3;
    const buoni = Array.isArray(cfg.buoni) && cfg.buoni.length ? cfg.buoni : ['💖', '💋', '😘', '💕', '💘', '❤️'];
    const cattivi = Array.isArray(cfg.cattivi) && cfg.cattivi.length ? cfg.cattivi : ['💔'];
    const MISURA = 38;                         // dimensione di ogni emoji (px)

    const info = el('p', { class: 'gioco-info' });
    const dito = el('div', { class: 'cuori-dito' }); dito.hidden = true;
    const messaggio = el('div', { class: 'fiocchi-centro cuori-msg' });
    const area = el('div', { class: 'cuori-area' }, dito, messaggio);

    let attivo = false, premuto = false, raf = 0, ultimo = 0, attesaNuovo = 0;
    let presi = 0, vite = vitePartenza, pos = { x: -99, y: -99 };
    let oggetti = [];

    inPulizia(() => { attivo = false; cancelAnimationFrame(raf); });

    const hud = () => { info.textContent = `${'💖'} ${presi} / ${obiettivo}      ${'❤️'.repeat(Math.max(vite, 0))}${'🖤'.repeat(Math.max(vitePartenza - vite, 0))}`; };

    function mostra(testo) {
      messaggio.replaceChildren(...testo.split('\n').map(r => el('p', { testo: r, style: 'margin:0;font-size:1.1rem;line-height:1.4' })));
      messaggio.hidden = false;
    }

    function leggiPos(e) {
      const r = area.getBoundingClientRect();
      pos = { x: Math.min(Math.max(e.clientX - r.left, 0), r.width), y: Math.min(Math.max(e.clientY - r.top, 0), r.height) };
      dito.style.transform = `translate(${pos.x - 20}px, ${pos.y - 20}px)`;
    }

    function nuovo() {
      const cattivo = Math.random() < Math.min(.4, .25 + presi * .01);
      const daSinistra = Math.random() < .5;
      const W = area.clientWidth, H = area.clientHeight;
      const e = el('span', { class: 'cuori-cosa', testo: (cattivo ? cattivi : buoni)[Math.floor(Math.random() * (cattivo ? cattivi : buoni).length)] });
      const v = (95 + Math.random() * 90 + presi * 4) * (daSinistra ? 1 : -1);
      const o = { e, cattivo, x: daSinistra ? -MISURA : W, y: 8 + Math.random() * (H - MISURA - 16), vx: v };
      e.style.transform = `translate(${o.x}px, ${o.y}px)`;
      area.append(e); oggetti.push(o);
    }

    function togli(o, scoppio) {
      oggetti = oggetti.filter(x => x !== o);
      if (scoppio) { o.e.classList.add('scoppia'); setTimeout(() => o.e.remove(), 260); } else o.e.remove();
    }

    function ciclo(t) {
      if (!attivo) return;
      const dt = Math.min(.05, (t - ultimo) / 1000); ultimo = t;
      attesaNuovo -= dt;
      if (attesaNuovo <= 0) { nuovo(); attesaNuovo = Math.max(.32, .85 - presi * .025) * (.7 + Math.random() * .6); }
      const W = area.clientWidth;
      for (const o of [...oggetti]) {
        o.x += o.vx * dt;
        o.e.style.transform = `translate(${o.x}px, ${o.y}px)`;
        if (o.x < -MISURA - 10 || o.x > W + 10) { togli(o, false); continue; }
        const dx = o.x + MISURA / 2 - pos.x, dy = o.y + MISURA / 2 - pos.y;
        const raggio = o.cattivo ? 28 : 34;                  // i cuori spezzati sono un po' più "stretti": giusto per lui
        if (dx * dx + dy * dy < raggio * raggio) {
          togli(o, true);
          if (o.cattivo) {
            vite--; hud();
            area.classList.add('colpito'); setTimeout(() => area.classList.remove('colpito'), 300);
            if (navigator.vibrate) navigator.vibrate(60);
            if (vite <= 0) { fine(false, 'Troppi cuori spezzati! 💔'); return; }
          } else {
            presi++; hud();
            if (presi >= obiettivo) { fine(true); return; }
          }
        }
      }
      raf = requestAnimationFrame(ciclo);
    }

    function fine(vinto, motivo) {
      attivo = false; cancelAnimationFrame(raf);
      oggetti.forEach(o => o.e.remove()); oggetti = [];
      dito.hidden = true;
      if (vinto) {
        info.textContent = cfg.premio || 'Hai raccolto tutti i cuori! 💖';
        mostra(`Ne hai presi ${presi}! 🎉\nTieni premuto per rigiocare`);
        festa();
      } else {
        hud();
        mostra(`${motivo}\nTieni premuto il dito per riprovare`);
      }
    }

    function inizia() {
      presi = 0; vite = vitePartenza; attesaNuovo = .4; ultimo = performance.now(); attivo = true;
      messaggio.hidden = true; dito.hidden = false; hud();
      raf = requestAnimationFrame(ciclo);
    }

    area.addEventListener('pointerdown', e => {
      e.preventDefault();
      premuto = true;
      try { area.setPointerCapture(e.pointerId); } catch (err) { /* ignora */ }
      leggiPos(e);
      if (!attivo) inizia();
    });
    area.addEventListener('pointermove', e => { if (premuto) leggiPos(e); });
    const stacco = () => { premuto = false; if (attivo) fine(false, 'Hai staccato il dito! 🖐️'); };
    area.addEventListener('pointerup', stacco);
    area.addEventListener('pointercancel', stacco);

    info.textContent = `Raccogli ${obiettivo} cuori e baci senza staccare il dito. Evita i 💔!`;
    mostra('Tieni premuto il dito qui per iniziare\nPoi trascinalo sui 💖💋 e scansa i 💔');
    return el('div', {}, info, area);
  }

  return { el, mescola, festa, inPulizia, pulisci, riduciMovimento, giochi: { memory, gratta, fiocchi, tris, cuori } };
})();
