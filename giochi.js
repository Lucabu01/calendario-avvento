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
  // Sfida a sopravvivenza: tieni il dito premuto e trascinalo sui cuori/baci che volano in tutte
  // le direzioni, evita i cuori spezzati. Più vai avanti, più tutto accelera. Se stacchi il dito
  // o finisci le vite la partita finisce. Si salvano il record (cuori e tempo) e il migliore di oggi.
  function cuori(cfg) {
    const vitePartenza = cfg.vite || 3;
    const obiettivo = cfg.obiettivo || 0;            // facoltativo: a quanti cuori mostrare il "premio" (si continua a giocare)
    const buoni = Array.isArray(cfg.buoni) && cfg.buoni.length ? cfg.buoni : ['💖', '💋', '😘', '💕', '💘', '❤️'];
    const cattivi = Array.isArray(cfg.cattivi) && cfg.cattivi.length ? cfg.cattivi : ['💔'];
    const MISURA = 38;                               // dimensione di ogni emoji (px)
    const CHIAVE_RECORD = 'calendario-avvento:record:' + (cfg.idRecord || 'cuori');

    // --- Record salvati (sul telefono) ---
    const oggiStr = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
    function leggiRecord() {
      let r = {};
      try { r = JSON.parse(localStorage.getItem(CHIAVE_RECORD) || '{}'); } catch (e) { r = {}; }
      r.migliore = r.migliore || { cuori: 0, tempo: 0 };
      if (!r.oggi || r.oggi.data !== oggiStr()) r.oggi = { data: oggiStr(), cuori: 0, tempo: 0 };
      return r;
    }
    function salvaRecord(r) { try { localStorage.setItem(CHIAVE_RECORD, JSON.stringify(r)); } catch (e) { /* ignora */ } }
    let record = leggiRecord();

    const info = el('p', { class: 'gioco-info' });
    const righeRecord = el('p', { class: 'cuori-record' });
    const dito = el('div', { class: 'cuori-dito' }); dito.hidden = true;
    const messaggio = el('div', { class: 'fiocchi-centro cuori-msg' });
    const area = el('div', { class: 'cuori-area' }, dito, messaggio);

    let attivo = false, premuto = false, raf = 0, ultimo = 0, attesaNuovo = 0, tempo = 0;
    let presi = 0, vite = vitePartenza, pos = { x: -99, y: -99 }, premioMostrato = false;
    let oggetti = [];

    inPulizia(() => { attivo = false; cancelAnimationFrame(raf); });

    const sec = t => Math.floor(t);
    const hud = () => {
      info.textContent = `💖 ${presi}      ⏱ ${sec(tempo)}s      ${'❤️'.repeat(Math.max(vite, 0))}${'🖤'.repeat(Math.max(vitePartenza - vite, 0))}`;
    };
    function mostraRecord() {
      righeRecord.textContent = `🏆 Record: 💖 ${record.migliore.cuori} · ⏱ ${sec(record.migliore.tempo)}s      Oggi: 💖 ${record.oggi.cuori} · ⏱ ${sec(record.oggi.tempo)}s`;
    }

    function mostra(testo) {
      messaggio.replaceChildren(...testo.split('\n').map(r => el('p', { testo: r, style: 'margin:0;font-size:1.1rem;line-height:1.4' })));
      messaggio.hidden = false;
    }

    function leggiPos(e) {
      const r = area.getBoundingClientRect();
      pos = { x: Math.min(Math.max(e.clientX - r.left, 0), r.width), y: Math.min(Math.max(e.clientY - r.top, 0), r.height) };
      dito.style.transform = `translate(${pos.x - 20}px, ${pos.y - 20}px)`;
    }

    // Difficoltà in funzione del tempo di gioco
    const velocita = t => Math.min(520, 105 + t * 5);                       // px/s: sempre più veloci
    const pausaTra = t => Math.max(.16, .62 - t * .012);                    // secondi tra un'uscita e l'altra: sempre più fitti
    const probCattivo = t => Math.min(.55, .28 + t * .006);                 // sempre più cuori spezzati
    const probInseguitore = t => t < 12 ? 0 : Math.min(.5, (t - 12) * .02); // dopo un po' alcuni 💔 inseguono il dito

    function nuovo() {
      const W = area.clientWidth, H = area.clientHeight;
      const cattivo = Math.random() < probCattivo(tempo);
      const lista = cattivo ? cattivi : buoni;
      const e = el('span', { class: 'cuori-cosa', testo: lista[Math.floor(Math.random() * lista.length)] });
      // parte da un bordo a caso, in un punto a caso, e punta verso l'interno dell'area
      const lato = Math.floor(Math.random() * 4);
      let x, y;
      if (lato === 0) { x = -MISURA; y = Math.random() * H; }
      else if (lato === 1) { x = W; y = Math.random() * H; }
      else if (lato === 2) { x = Math.random() * W; y = -MISURA; }
      else { x = Math.random() * W; y = H; }
      const bersaglio = { x: W * (.15 + Math.random() * .7), y: H * (.15 + Math.random() * .7) };
      const ang = Math.atan2(bersaglio.y - (y + MISURA / 2), bersaglio.x - (x + MISURA / 2));
      const v = velocita(tempo) * (.8 + Math.random() * .5);
      const o = { e, cattivo, x, y, ang, v, segue: cattivo && Math.random() < probInseguitore(tempo) };
      if (o.segue) e.classList.add('segue');
      e.style.transform = `translate(${x}px, ${y}px)`;
      area.append(e); oggetti.push(o);
    }

    function togli(o, scoppio) {
      oggetti = oggetti.filter(x => x !== o);
      if (scoppio) { o.e.classList.add('scoppia'); setTimeout(() => o.e.remove(), 260); } else o.e.remove();
    }

    function ciclo(t) {
      if (!attivo) return;
      const dt = Math.min(.05, (t - ultimo) / 1000); ultimo = t;
      tempo += dt;
      attesaNuovo -= dt;
      if (attesaNuovo <= 0) { nuovo(); attesaNuovo = pausaTra(tempo) * (.6 + Math.random() * .8); }
      const W = area.clientWidth, H = area.clientHeight;
      if (sec(tempo) !== sec(tempo - dt)) hud();
      for (const o of [...oggetti]) {
        if (o.segue) { // gira piano verso il dito
          const voglio = Math.atan2(pos.y - (o.y + MISURA / 2), pos.x - (o.x + MISURA / 2));
          let d = voglio - o.ang; d = Math.atan2(Math.sin(d), Math.cos(d));
          o.ang += Math.max(-1.3 * dt, Math.min(1.3 * dt, d));
        }
        o.x += Math.cos(o.ang) * o.v * dt; o.y += Math.sin(o.ang) * o.v * dt;
        o.e.style.transform = `translate(${o.x}px, ${o.y}px)`;
        if (o.x < -MISURA - 60 || o.x > W + 60 || o.y < -MISURA - 60 || o.y > H + 60) { togli(o, false); continue; }
        const dx = o.x + MISURA / 2 - pos.x, dy = o.y + MISURA / 2 - pos.y;
        const raggio = o.cattivo ? 29 : 34;
        if (dx * dx + dy * dy < raggio * raggio) {
          togli(o, true);
          if (o.cattivo) {
            vite--; hud();
            area.classList.add('colpito'); setTimeout(() => area.classList.remove('colpito'), 300);
            if (navigator.vibrate) navigator.vibrate(60);
            if (vite <= 0) { fine('Troppi cuori spezzati! 💔'); return; }
          } else {
            presi++; hud();
            if (obiettivo && presi === obiettivo && !premioMostrato) {
              premioMostrato = true; festa();
              if (cfg.premio) toast(cfg.premio);
            }
          }
        }
      }
      raf = requestAnimationFrame(ciclo);
    }

    // piccolo avviso dentro l'area (senza fermare il gioco)
    function toast(testo) {
      const b = el('div', { class: 'cuori-avviso', testo });
      area.append(b); setTimeout(() => b.remove(), 3200);
    }

    function fine(motivo) {
      attivo = false; cancelAnimationFrame(raf);
      oggetti.forEach(o => o.e.remove()); oggetti = [];
      dito.hidden = true;
      // record
      record = leggiRecord();
      const nuoviCuori = presi > record.migliore.cuori, nuovoTempo = tempo > record.migliore.tempo;
      if (nuoviCuori) record.migliore.cuori = presi;
      if (nuovoTempo) record.migliore.tempo = tempo;
      if (presi > record.oggi.cuori) record.oggi.cuori = presi;
      if (tempo > record.oggi.tempo) record.oggi.tempo = tempo;
      salvaRecord(record);
      hud(); mostraRecord();
      const righe = [motivo, `Hai preso ${presi} 💖 in ${sec(tempo)} secondi`];
      if ((nuoviCuori && presi > 0) || nuovoTempo) righe.push('🏆 Nuovo record!');
      righe.push('Tieni premuto per riprovare');
      mostra(righe.join('\n'));
      if ((nuoviCuori && presi > 0) || nuovoTempo) festa();
    }

    function inizia() {
      presi = 0; vite = vitePartenza; tempo = 0; premioMostrato = false;
      attesaNuovo = .4; ultimo = performance.now(); attivo = true;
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
    const stacco = () => { premuto = false; if (attivo) fine('Hai staccato il dito! 🖐️'); };
    area.addEventListener('pointerup', stacco);
    area.addEventListener('pointercancel', stacco);

    info.textContent = 'Non staccare mai il dito! Prendi i 💖💋 ed evita i 💔: più vai avanti, più corrono.';
    mostraRecord();
    mostra('Tieni premuto il dito qui per iniziare\nTrascinalo sui 💖💋 e scansa i 💔');
    return el('div', {}, info, righeRecord, area);
  }

  return { el, mescola, festa, inPulizia, pulisci, riduciMovimento, giochi: { memory, gratta, fiocchi, tris, cuori } };
})();
