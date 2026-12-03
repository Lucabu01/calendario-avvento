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

  /* ------------------------------------------------- RECORD (aiuto generico) */
  function registro(chiave) {
    const oggiStr = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
    const leggi = () => {
      let r = {};
      try { r = JSON.parse(localStorage.getItem(chiave) || '{}'); } catch (e) { r = {}; }
      r.migliore = r.migliore || { tempo: 0, uccisioni: 0 };
      if (!r.oggi || r.oggi.data !== oggiStr()) r.oggi = { data: oggiStr(), tempo: 0, uccisioni: 0 };
      return r;
    };
    const salva = r => { try { localStorage.setItem(chiave, JSON.stringify(r)); } catch (e) { /* ignora */ } };
    return { leggi, salva };
  }

  /* ------------------------------------------------------------------ ORDA */
  // Survivor a orde + oggetti che si impilano e si combinano da soli (stile The Binding of Isaac).
  // Ogni livello: 3 potenziamenti tra cui scegliere. I potenziamenti modificano i colpi (perforanti, a ventaglio,
  // che rimbalzano, a ricerca...), aggiungono effetti (fuoco, gelo, veleno, elettricità, esplosioni...)
  // e armi/famigli. Tutti i danni passano dalla stessa "pipeline", quindi gli effetti si propagano
  // tra le armi e nascono combo inattese. 3 potenziamenti della stessa famiglia = trasformazione.
  function orda(cfg) {
    const GIOC = cfg.giocatore || '🎅', PROIE = cfg.proiettile || '❄️';
    const EMOJI_NEMICI = ['👻', '🦇', '🧌', '🧙', '🐝', '💣', '🦠', '👹'];
    const NEM = EMOJI_NEMICI.map((d, i) => (Array.isArray(cfg.nemici) && cfg.nemici[i]) || d);
    const obiettivo = cfg.obiettivoSecondi || 0;               // facoltativo: dopo quanti secondi mostrare il "premio"
    const reg = registro('calendario-avvento:record:' + (cfg.idRecord || 'orda'));
    let record = reg.leggi();
    const H = 480, MAX_NEMICI = 480;
    const POT_HP = 1.4, POT_NUM = .015;   // quanto i nemici si adeguano alla tua potenza (vita) e ai potenziamenti posseduti (quantità)

    // Token del personaggio: se c'è una foto (cfg.faccia) viene messa dentro il token, altrimenti l'emoji
    const faccia = new Image(); let facciaOk = false;
    faccia.onload = () => { facciaOk = true; }; faccia.onerror = () => { facciaOk = false; };
    faccia.src = cfg.faccia || 'media/orda/giocatore.jpg';       // file fisso: se non esiste resta l'emoji

    /* ================= OGGETTI ================= */
    // rar: 0 comune, 1 raro, 2 epico. fam: famiglia (3 diversi = trasformazione). fx: modifica le statistiche (n = copie)
    const FAMIGLIE = {
      forza: { nome: 'Forza', icona: '💪', trasf: 'Berserker', desc: 'sotto metà vita: +60% danno e +30% velocità' },
      fuoco: { nome: 'Fuoco', icona: '🔥', trasf: 'Inferno', desc: 'le fiamme raddoppiano e si diffondono tra i nemici' },
      gelo: { nome: 'Gelo', icona: '🧊', trasf: 'Era glaciale', desc: 'i nemici gelati, se muoiono, esplodono in schegge di ghiaccio' },
      tecnologia: { nome: 'Tecnologia', icona: '⚙️', trasf: 'Cyborg', desc: '+1 ricerca dei colpi e archi elettrici che saltano di più' },
      famiglio: { nome: 'Famiglio', icona: '👥', trasf: 'Orda amica', desc: 'famigli e stelle: danno ×1,8 e una stella in più' },
      amore: { nome: 'Amore', icona: '💗', trasf: 'Amore eterno', desc: 'rigeneri vita, più cuori dai nemici, le onde ti curano' },
      arsenale: { nome: 'Arsenale', icona: '🧰', trasf: 'Arsenale completo', desc: 'le armi speciali sparano il 40% più spesso' }
    };
    const OGGETTI = [
      // statistiche
      { id: 'muscoli', nome: 'Muscoli', icona: '💪', rar: 0, fam: 'forza', max: 6, desc: '+25% danno', fx: (s, n) => { s.danno *= Math.pow(1.25, n); } },
      { id: 'caffe', nome: 'Caffè natalizio', icona: '☕', rar: 0, fam: 'forza', max: 6, desc: '+20% cadenza di tiro', fx: (s, n) => { s.ritardo /= Math.pow(1.2, n); } },
      { id: 'pattini', nome: 'Pattini', icona: '⛸️', rar: 0, max: 5, desc: '+12% velocità di movimento', fx: (s, n) => { s.vel *= Math.pow(1.12, n); } },
      { id: 'cuore', nome: 'Cuore extra', icona: '❤️', rar: 0, fam: 'amore', max: 6, desc: '+25 vita massima e curi 25', fx: (s, n) => { s.maxHp += 25 * n; }, presa: S => { S.p.hp += 25; } },
      { id: 'magnete', nome: 'Magnete', icona: '🧲', rar: 0, max: 4, desc: "Raccogli l'exp da molto più lontano", fx: (s, n) => { s.calamita += 45 * n; } },
      { id: 'mirino', nome: 'Mirino', icona: '🎯', rar: 0, fam: 'forza', max: 5, desc: '+10% colpi critici (danno ×2)', fx: (s, n) => { s.crit += .1 * n; } },
      { id: 'gittata', nome: 'Cannocchiale', icona: '🔭', rar: 0, max: 3, desc: 'Colpi più veloci che vanno più lontano', fx: (s, n) => { s.velColpo *= Math.pow(1.2, n); s.vitaColpo *= Math.pow(1.25, n); } },
      { id: 'fortuna', nome: 'Quadrifoglio', icona: '🍀', rar: 0, max: 3, desc: 'Più cuori dai nemici e +5% critici', fx: (s, n) => { s.fortuna += n; s.crit += .05 * n; } },
      // modificatori dei colpi
      { id: 'spargi', nome: 'Doppio colpo', icona: '🔱', rar: 1, max: 4, desc: '+1 proiettile a ventaglio', fx: (s, n) => { s.multi += n; } },
      { id: 'perfora', nome: 'Perforante', icona: '🗡️', rar: 0, fam: 'tecnologia', max: 4, desc: 'I colpi trapassano 2 nemici in più', fx: (s, n) => { s.perfora += 2 * n; } },
      { id: 'rimbalzo', nome: 'Rimbalzo', icona: '🏀', rar: 1, max: 3, desc: 'I colpi rimbalzano su un altro nemico', fx: (s, n) => { s.rimbalzi += n; } },
      { id: 'bussola', nome: 'Bussola', icona: '🧭', rar: 1, fam: 'tecnologia', max: 3, desc: 'I colpi curvano verso i nemici', fx: (s, n) => { s.homing += n; } },
      { id: 'giganti', nome: 'Palle giganti', icona: '🏐', rar: 1, max: 3, desc: 'Colpi più grandi e potenti, ma più lenti', fx: (s, n) => { s.grande *= Math.pow(1.45, n); s.danno *= Math.pow(1.3, n); s.ritardo *= Math.pow(1.12, n); } },
      { id: 'frammenti', nome: 'Frammenti', icona: '🧩', rar: 1, max: 3, desc: 'Ogni colpo a segno si spezza in schegge', fx: (s, n) => { s.frammenti += n; } },
      // effetti
      { id: 'fiammifero', nome: 'Fiammifero', icona: '🔥', rar: 0, fam: 'fuoco', max: 4, desc: 'Ogni danno incendia: bruciano nel tempo', fx: (s, n) => { s.fuoco += n; } },
      { id: 'ghiacciolo', nome: 'Ghiacciolo', icona: '🧊', rar: 0, fam: 'gelo', max: 4, desc: 'Ogni danno rallenta (e a volte congela)', fx: (s, n) => { s.gelo += n; } },
      { id: 'veleno', nome: 'Fiala di veleno', icona: '☠️', rar: 1, max: 4, desc: 'Ogni danno avvelena: il veleno si accumula', fx: (s, n) => { s.veleno += n; } },
      { id: 'scintilla', nome: 'Scintilla', icona: '⚡', rar: 1, fam: 'tecnologia', max: 4, desc: 'Ogni danno scarica un arco elettrico sui vicini', fx: (s, n) => { s.elettrico += n; } },
      { id: 'esplosivi', nome: 'Palle esplosive', icona: '💥', rar: 1, fam: 'fuoco', max: 3, desc: "I colpi esplodono all'impatto", fx: (s, n) => { s.esplosivo += n; } },
      { id: 'detonazione', nome: 'Detonatore', icona: '🎆', rar: 1, fam: 'fuoco', max: 3, desc: 'I nemici sconfitti esplodono', fx: (s, n) => { s.detonazione += n; } },
      // famigli e orbitali
      { id: 'stella', nome: 'Stella orbitante', icona: '⭐', rar: 0, fam: 'famiglio', max: 5, desc: 'Una stella ti gira intorno (con tutti i tuoi effetti)', fx: (s, n) => { s.orbitanti += n; } },
      { id: 'cane', nome: 'Cagnolino', icona: '🐶', rar: 1, fam: 'famiglio', max: 3, desc: 'Un amico che spara con te copiando i tuoi effetti', fx: (s, n) => { s.cani += n; } },
      { id: 'elfo', nome: 'Elfo aiutante', icona: '🧝', rar: 1, fam: 'famiglio', max: 3, desc: 'Un elfo che lancia raffiche triple', fx: (s, n) => { s.elfi += n; } },
      // armi
      { id: 'laser', nome: 'Occhio laser', icona: '🔦', rar: 2, fam: 'tecnologia', max: 1, desc: 'I colpi diventano raggi che trafiggono tutto (+danno, più lenti)', fx: (s) => { s.laser = true; s.danno *= 1.4; s.ritardo *= 1.5; } },
      { id: 'nova', nome: "Onda d'amore", icona: '💞', rar: 1, fam: 'amore', max: 3, desc: "Ogni tanto un'onda colpisce tutto intorno a te", fx: (s, n) => { s.nova += n; } },
      { id: 'camino', nome: 'Camino', icona: '🕯️', rar: 1, fam: 'fuoco', max: 3, desc: "Un'aura di fuoco brucia chi ti sta vicino", fx: (s, n) => { s.aura += n; } },
      { id: 'bufera', nome: 'Bufera', icona: '🌨️', rar: 1, fam: 'gelo', max: 3, desc: 'Chi ti sta vicino è rallentato', fx: (s, n) => { s.bufera += n; } },
      { id: 'boomerang', nome: 'Boomerang', icona: '🪃', rar: 1, fam: 'arsenale', max: 3, desc: 'Va e torna, colpendo tutti sul percorso', fx: (s, n) => { s.boomerang += n; } },
      { id: 'mine', nome: 'Regali-mina', icona: '🎁', rar: 1, fam: 'arsenale', max: 3, desc: 'Lasci pacchi che esplodono quando passa un nemico', fx: (s, n) => { s.mine += n; } },
      { id: 'meteore', nome: 'Meteore', icona: '☄️', rar: 1, fam: 'arsenale', max: 3, desc: 'Pioggia di meteoriti sui nemici', fx: (s, n) => { s.meteore += n; } },
      { id: 'biscotti', nome: 'Cannone a biscotti', icona: '🍪', rar: 1, fam: 'arsenale', max: 3, desc: 'Sventagliata ravvicinata di biscotti', fx: (s, n) => { s.biscotti += n; } },
      // difesa
      { id: 'scudo', nome: 'Scudo di ghiaccio', icona: '🛡️', rar: 1, fam: 'gelo', max: 3, desc: 'Assorbe un colpo ogni 12 secondi', fx: (s, n) => { s.scudo += n; } },
      { id: 'spine', nome: 'Spine di agrifoglio', icona: '🌿', rar: 0, fam: 'forza', max: 4, desc: 'Chi ti tocca si fa male (con i tuoi effetti)', fx: (s, n) => { s.spine += n; } },
      { id: 'vinbrule', nome: 'Vin brulé', icona: '🍷', rar: 1, fam: 'amore', max: 4, desc: "Curi un po' ogni 8 nemici sconfitti", fx: (s, n) => { s.vampiro += n; } }
    ];
    const baseStat = () => ({
      danno: 3.6, ritardo: .6, vitaColpo: 1.0, velColpo: 340, vel: 150, calamita: 55, maxHp: 100, multi: 1, perfora: 0, rimbalzi: 0, homing: 0, grande: 1,
      fuoco: 0, gelo: 0, veleno: 0, elettrico: 0, esplosivo: 0, detonazione: 0, frammenti: 0, crit: .05, critMul: 2, laser: false, fortuna: 0,
      orbitanti: 0, cani: 0, elfi: 0, nova: 0, aura: 0, bufera: 0, scudo: 0, spine: 0, vampiro: 0, boomerang: 0, mine: 0, meteore: 0, biscotti: 0
    });

    /* ================= NEMICI E BOSS ================= */
    // da = secondo in cui iniziano a comparire, peso = frequenza relativa
    const NOMI = ['Fantasma', 'Pipistrello', 'Troll', 'Mago', 'Sciame', 'Bomba', 'Blob', 'Orco'];
    const TIPI = [
      { e: 0, px: 30, hp: 3, v: 50, d: 6, xp: 1, da: 0, peso: 10 },
      { e: 1, px: 28, hp: 2, v: 88, d: 5, xp: 1, da: 20, peso: 7, zig: true },
      { e: 2, px: 40, hp: 14, v: 40, d: 11, xp: 3, da: 40, peso: 4 },
      { e: 3, px: 34, hp: 6, v: 45, d: 8, xp: 3, da: 55, peso: 3, tira: true },
      { e: 4, px: 22, hp: 1, v: 105, d: 4, xp: 1, da: 70, peso: 3, gruppo: 7 },
      { e: 5, px: 30, hp: 5, v: 100, d: 18, xp: 2, da: 85, peso: 3, bomba: true },
      { e: 6, px: 36, hp: 10, v: 48, d: 8, xp: 2, da: 100, peso: 3, dividi: true },
      { e: 7, px: 46, hp: 32, v: 46, d: 15, xp: 6, da: 120, peso: 3 }
    ];
    const BOSSES = [
      { nome: 'Drago', e: cfg.boss || '🐲', px: 78, hp: 150, v: 42, pat: 'drago', info: 'anelli di fuoco e cariche' },
      { nome: 'Krampus', e: '😈', px: 74, hp: 180, v: 36, pat: 'krampus', info: 'evoca servitori e onde d\'urto' },
      { nome: 'Pupazzo gigante', e: '⛄', px: 82, hp: 210, v: 30, pat: 'pupazzo', info: 'valanghe di palle e aura gelida' },
      { nome: 'Robot natalizio', e: '🤖', px: 72, hp: 170, v: 34, pat: 'robot', info: 'raggi rotanti' }
    ];

    /* ---------- foto al posto delle emoji (file fissi in media/orda/; se un file manca resta l'emoji) ---------- */
    // Metti in media/orda/ un JPG quadrato col nome indicato qui: il nemico/boss corrispondente userà la foto (ritagliata a cerchio).
    const FOTO_NOMI = [[NEM[0], 'fantasma'], [NEM[1], 'pipistrello'], [NEM[2], 'troll'], [NEM[3], 'mago'], [NEM[4], 'sciame'], [NEM[5], 'bomba'], [NEM[6], 'blob'], [NEM[7], 'orco'],
      [BOSSES[0].e, 'drago'], [BOSSES[1].e, 'krampus'], [BOSSES[2].e, 'pupazzo'], [BOSSES[3].e, 'robot']];
    const foto = new Map();                                     // emoji -> { img, ok, boss }
    FOTO_NOMI.forEach(([emoji, nome], i) => {
      const img = new Image(), f = { img, ok: false, boss: i >= 8 };
      img.onload = () => { f.ok = true; for (const k of [...cache.keys()]) if (k.startsWith(emoji + '|')) cache.delete(k); };
      img.src = `media/orda/${nome}.jpg`;                       // se non esiste: nessun problema, si vede l'emoji
      foto.set(emoji, f);
    });

    const info = el('p', { class: 'gioco-info', testo: 'Trascina il dito per muoverti: spari da solo!' });
    const righeRecord = el('p', { class: 'cuori-record' });
    const cv = el('canvas', { class: 'orda-canvas' });
    const overlay = el('div', { class: 'orda-ov' });
    const box = el('div', { class: 'orda-box' }, cv, overlay);

    let dpr = 1, W = 320, raf = 0, ultimo = 0, attivo = false, S = null;
    const tasti = {};
    const stick = { att: false, ox: 0, oy: 0, x: 0, y: 0 };

    /* ---------- sprite delle emoji (disegnate una volta sola) ---------- */
    const cache = new Map();
    function spr(emoji, px) {
      const k = emoji + '|' + px;
      let c = cache.get(k);
      if (!c) {
        const s = Math.ceil(px * 1.5 * dpr);
        c = document.createElement('canvas'); c.width = c.height = s;
        const x = c.getContext('2d'), ft = foto.get(emoji);
        if (ft && ft.ok && ft.img.naturalWidth) {               // foto ritagliata a cerchio (centro dell'immagine) con un bordo
          const q = Math.min(ft.img.naturalWidth, ft.img.naturalHeight), d = px * dpr, o = (s - d) / 2;
          x.save(); x.beginPath(); x.arc(s / 2, s / 2, d / 2, 0, 7); x.clip();
          x.drawImage(ft.img, (ft.img.naturalWidth - q) / 2, (ft.img.naturalHeight - q) / 2, q, q, o, o, d, d);
          x.restore();
          x.lineWidth = Math.max(2, d * .06); x.strokeStyle = ft.boss ? '#ff5a5a' : '#ffffff';
          x.beginPath(); x.arc(s / 2, s / 2, d / 2 - x.lineWidth / 2, 0, 7); x.stroke();
          cache.set(k, c); return c;
        }
        x.font = `${Math.round(px * dpr)}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
        x.textAlign = 'center'; x.textBaseline = 'middle';
        x.fillText(emoji, s / 2, s / 2 + px * dpr * .05);
        cache.set(k, c);
      }
      return c;
    }
    const disegnaSpr = (ctx, emoji, px, x, y) => { const d = px * 1.5; ctx.drawImage(spr(emoji, px), x - d / 2, y - d / 2, d, d); };

    /* ---------- stato ---------- */
    function nuovoStato() {
      return {
        t: 0, nItems: 0, pot: 1, uccisioni: 0, liv: 1, xp: 0, xpNext: 4, pausa: false, over: false, orb: 0, rilanci: 2, nBoss: 0, tesoro: 0, vampK: 0,
        p: { x: 0, y: 0, hp: 100, max: 100, inv: 0, lento: 0 },
        oggetti: {}, st: baseStat(), tr: {}, trNote: new Set(),
        nem: [], proj: [], ep: [], gemme: [], cuori: [], eff: [], fx: [], stelle: [], coda: [], onde: [], fam: [], boom: [], mineA: [], met: [],
        grid: new Map(),
        tf: 0, tn: 3, ta: 0, tbuf: 0, tBoom: 1, tMina: 2, tMet: 3, tBis: 1, tInf: 1,
        scudoOk: false, scudoT: 0, cadArm: 1,
        spawnT: 1, prossimoBoss: 90, prossimoCerchio: 60, annunciati: new Set([0]), premioDato: false
      };
    }
    const D = () => S.st.danno * (S.tr.forza && S.p.hp < S.p.max * .5 ? 1.6 : 1);
    const velGiocatore = () => S.st.vel * (S.tr.forza && S.p.hp < S.p.max * .5 ? 1.3 : 1) * (S.p.lento > 0 ? .55 : 1);

    function ricalcola() {
      const st = baseStat();
      for (const o of OGGETTI) { const n = S.oggetti[o.id] || 0; if (n > 0) o.fx(st, n); }
      const tr = {};
      for (const f of Object.keys(FAMIGLIE)) tr[f] = OGGETTI.filter(o => o.fam === f && S.oggetti[o.id] > 0).length >= 3;
      if (tr.tecnologia) { st.homing += 1; st.elettrico += 2; }
      if (tr.famiglio && st.orbitanti > 0) st.orbitanti += 1;
      st.ritardo = Math.max(.1, st.ritardo);
      S.nItems = Object.values(S.oggetti).reduce((a, b) => a + b, 0);
      // stima della potenza di fuoco: i nemici si adeguano (vedi creaNemico)
      const P = (st.danno / 3.6) * (.6 / st.ritardo) * (1 + .5 * (st.multi - 1))
        * (1 + .08 * (st.fuoco + st.veleno + st.elettrico + st.esplosivo + st.detonazione + st.frammenti + st.perfora / 2)
          + .12 * (st.orbitanti + st.cani + st.elfi + st.nova + st.aura + st.boomerang + st.mine + st.meteore + st.biscotti));
      S.pot = 1 + POT_HP * (P - 1);
      S.st = st; S.tr = tr; S.p.max = st.maxHp; S.p.hp = Math.min(S.p.hp, S.p.max);
      S.cadArm = tr.arsenale ? 1.4 : 1;
      if (st.scudo > 0 && !S.scudoOk && S.scudoT <= 0) S.scudoOk = true;
      for (const f of Object.keys(tr)) if (tr[f] && !S.trNote.has(f)) { S.trNote.add(f); avviso(`🧬 TRASFORMAZIONE: ${FAMIGLIE[f].trasf}! ${FAMIGLIE[f].desc}`, 4800); }
    }

    /* ---------- griglia spaziale (per reggere centinaia di nemici) ---------- */
    const CELLA = 80;
    function costruisciGriglia() {
      const g = S.grid; g.clear();
      for (const e of S.nem) {
        if (e.morto) continue;
        const k = Math.floor(e.x / CELLA) * 100003 + Math.floor(e.y / CELLA);
        const a = g.get(k); if (a) a.push(e); else g.set(k, [e]);
      }
    }
    function vicini(x, y, r) {
      const out = [], g = S.grid;
      const c0 = Math.floor((x - r) / CELLA), c1 = Math.floor((x + r) / CELLA), r0 = Math.floor((y - r) / CELLA), r1 = Math.floor((y + r) / CELLA);
      for (let cx = c0; cx <= c1; cx++) for (let cy = r0; cy <= r1; cy++) { const a = g.get(cx * 100003 + cy); if (a) for (const e of a) if (!e.morto) out.push(e); }
      return out;
    }
    function piuVicinoDa(x, y, maxDist, escludi) {
      let best = null, bd = maxDist * maxDist;
      for (const e of S.nem) {
        if (e.morto || (escludi && escludi.has(e))) continue;
        const d = (e.x - x) ** 2 + (e.y - y) ** 2; if (d < bd) { bd = d; best = e; }
      }
      return best;
    }
    const piuVicino = m => piuVicinoDa(S.p.x, S.p.y, m);

    /* ---------- creazione nemici ---------- */
    function creaNemico(idx, o = {}) {
      // La difficoltà cresce col tempo E con la potenza del giocatore (più potenziamenti hai, più i nemici sono resistenti),
      // così una build molto potenziata non si limita a spazzare via tutto.
      const t = S.t, pot = S.pot, hpS = (1 + t / 70 + (t / 220) ** 2) * pot, vS = Math.min(1.6, 1 + t / 600), dS = 1 + t / 360;
      let def;
      if (o.boss) {
        const B = BOSSES[S.nBoss % BOSSES.length];
        def = { emoji: B.e, px: B.px, hp: B.hp * (1 + S.nBoss * .8 + t / 150) * pot, v: B.v, d: 22 * dS, xp: 40, boss: true, pat: B.pat, nomeB: B.nome };
      } else if (o.mini) def = { emoji: NEM[6], px: 22, hp: 3 * hpS, v: 80, d: 5 * dS, xp: 1 };
      else { const T = TIPI[idx]; def = { ...T, emoji: NEM[T.e], hp: T.hp * hpS, d: T.d * dS }; }
      let x, y;
      if (o.x != null) { x = o.x; y = o.y; }
      else { const ang = o.ang != null ? o.ang : Math.random() * 6.283, dist = Math.hypot(W, H) / 2 + 30; x = S.p.x + Math.cos(ang) * dist; y = S.p.y + Math.sin(ang) * dist; }
      S.nem.push({ ...def, hpMax: def.hp, v: def.v * (def.boss ? 1 : vS), x, y, r: def.px * .4, kx: 0, ky: 0, orbT: -1, spT: -1, flash: 0, crit: 0, morto: false,
        arde: 0, ardeDps: 0, lento: 0, lentoK: 0, congela: 0, vel: 0, velT: 0, cool: 1 + Math.random() * 2, seed: Math.random() * 6.283,
        ring: 3, chT: 5, mode: '', modeT: 0, sum: 4, onda: 6, raf: 2, fase: 'attesa', faseT: 4, la: 0 });
    }
    function sceglieTipo() {
      const disp = TIPI.map((T, i) => [T, i]).filter(([T]) => S.t >= T.da);
      let r = Math.random() * disp.reduce((s, [T]) => s + T.peso, 0);
      for (const [T, i] of disp) { r -= T.peso; if (r <= 0) return i; }
      return 0;
    }
    function spawnOndata() {
      const n = Math.round((1 + Math.floor(Math.random() * (1 + S.t / 50))) * (1 + POT_NUM * S.nItems)); // col tempo (e con la tua potenza) ondate sempre più grosse
      for (let i = 0; i < n && S.nem.length < MAX_NEMICI; i++) {
        const idx = sceglieTipo(), T = TIPI[idx];
        if (T.gruppo) { const a = Math.random() * 6.283; for (let k = 0; k < T.gruppo; k++) creaNemico(idx, { ang: a + (Math.random() - .5) * .5 }); }
        else creaNemico(idx);
      }
    }
    function accerchiamento() {
      const n = 22 + Math.floor(S.t / 8);
      for (let i = 0; i < n && S.nem.length < MAX_NEMICI; i++) {
        let idx = sceglieTipo(); if (TIPI[idx].gruppo || TIPI[idx].bomba) idx = 0;
        creaNemico(idx, { ang: i * 6.283 / n });
      }
      avviso('⚠️ Accerchiamento!');
    }

    /* ---------- danni: la "pipeline" comune a tutte le armi ---------- */
    // o: { kx, ky, gen, fonte, q, noStato, noTrig, noCrit, fuocoExtra, geloExtra }
    function colpisci(e, d, o = {}) {
      if (e.morto) return;
      const st = S.st, gen = o.gen || 0;
      let crit = false;
      if (!o.noCrit && Math.random() < st.crit) { d *= st.critMul; crit = true; }
      if (e.congela > 0) d *= 1.25;                              // i nemici congelati sono fragili
      if (e.arde > 0 && (e.lento > 0 || e.congela > 0)) d *= 1.5; // shock termico: fuoco + gelo
      e.hp -= d; e.flash = .09; if (crit) e.crit = .25;
      const peso = e.px >= 40 ? .35 : 1; e.kx += (o.kx || 0) * peso; e.ky += (o.ky || 0) * peso;
      if (!o.noStato) {
        const fu = st.fuoco + (o.fuocoExtra || 0), ge = st.gelo + (o.geloExtra || 0);
        if (fu > 0) { e.arde = 3; e.ardeDps = Math.max(e.ardeDps, st.danno * .3 * fu * (S.tr.fuoco ? 2 : 1)); }
        if (ge > 0) { e.lento = 2; e.lentoK = Math.min(.65, .14 * ge); if (ge >= 2 && Math.random() < .05 * ge) e.congela = .8; }
        if (st.veleno > 0) { e.vel = Math.min(8, e.vel + st.veleno); e.velT = 4; }
      }
      if (e.hp <= 0) uccidi(e);
      if (!o.noTrig && gen < 2) trigger(e, o, gen);
    }
    function trigger(e, o, gen) {
      const st = S.st;
      if (st.elettrico > 0) {                                    // arco elettrico verso i vicini
        const n = 1 + Math.floor(st.elettrico / 2), cand = vicini(e.x, e.y, 120).filter(b => b !== e && Math.hypot(b.x - e.x, b.y - e.y) < 120);
        for (let i = 0; i < n && i < cand.length; i++) {
          const b = cand[i];
          S.fx.push({ k: 'arco', x1: e.x, y1: e.y, x2: b.x, y2: b.y, t: 0, vita: .18 });
          colpisci(b, D() * .5, { gen: gen + 1, fonte: 'arco', noCrit: true });
        }
      }
      if (st.esplosivo > 0 && (o.fonte === 'colpo' || o.fonte === 'frammento' || o.fonte === 'cane'))
        S.coda.push({ x: e.x, y: e.y, r: 34 + 10 * st.esplosivo, d: D() * .5, gen: gen + 1, col: '255,160,60' });
      if (st.frammenti > 0 && o.fonte === 'colpo' && S.proj.length < 260)
        for (let i = 0; i < 2 * Math.min(2, st.frammenti); i++) creaColpo(e.x, e.y, Math.random() * 6.283, .4, 'frammento', { perf: 0, rimb: 0, vita: .45, homing: 0, sz: .7 });
    }
    function uccidi(e) {
      if (e.morto) return;
      const st = S.st;
      e.morto = true; S.uccisioni++;
      S.gemme.push({ x: e.x, y: e.y, v: e.xp });
      if (Math.random() < .03 * (1 + .5 * st.fortuna) * (S.tr.amore ? 2 : 1)) S.cuori.push({ x: e.x, y: e.y });
      if (e.boss) { S.tesoro++; avviso('🎁 Boss sconfitto: scegli un tesoro!', 3600); }
      if (st.detonazione > 0) S.coda.push({ x: e.x, y: e.y, r: 45 + 12 * st.detonazione, d: D() * .9, gen: 1, col: '255,120,60' });
      if (S.tr.gelo && (e.lento > 0 || e.congela > 0)) S.coda.push({ x: e.x, y: e.y, r: 62, d: D() * .8, gen: 1, geloExtra: 3, col: '140,210,255' });
      if (st.vampiro > 0 && ++S.vampK >= 8) { S.vampK = 0; S.p.hp = Math.min(S.p.max, S.p.hp + 2 + st.vampiro); }
      if (e.dividi) { creaNemico(6, { mini: true, x: e.x + 9, y: e.y }); creaNemico(6, { mini: true, x: e.x - 9, y: e.y }); }
    }
    const distSeg = (px, py, x1, y1, x2, y2) => {
      const dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy || 1;
      const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / l2));
      return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
    };
    function feriscePlayer(d) {
      const p = S.p; if (p.inv > 0) return;
      if (S.scudoOk) {                                           // lo scudo di ghiaccio assorbe il colpo
        S.scudoOk = false; S.scudoT = 12 / (1 + .3 * (S.st.scudo - 1)); p.inv = .6;
        S.eff.push({ x: p.x, y: p.y, max: 40, t: 0, vita: .35, col: '140,210,255' });
        return;
      }
      p.hp -= d; p.inv = .6;
      if (navigator.vibrate) navigator.vibrate(30);
    }
    function sparoNemico(x, y, ang, v, d) { S.ep.push({ x, y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, vita: 4.5, d }); }

    /* ---------- armi ---------- */
    function creaColpo(x, y, a, molt, fonte, ov = {}) {
      const st = S.st, v = ov.vel || st.velColpo;
      S.proj.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, d: D() * molt, perf: ov.perf != null ? ov.perf : st.perfora, rimb: ov.rimb != null ? ov.rimb : st.rimbalzi,
        vita: ov.vita != null ? ov.vita : st.vitaColpo, homing: ov.homing != null ? ov.homing : st.homing, sz: (ov.sz || 1) * Math.sqrt(st.grande), fonte, hit: new Set() });
    }
    function raggio(x, y, a, molt) {
      const st = S.st, L = 330, wid = 9 * Math.sqrt(st.grande) + 4, x2 = x + Math.cos(a) * L, y2 = y + Math.sin(a) * L;
      for (const e of S.nem) if (!e.morto && distSeg(e.x, e.y, x, y, x2, y2) < wid / 2 + e.r) colpisci(e, D() * molt, { fonte: 'laser', kx: Math.cos(a) * 60, ky: Math.sin(a) * 60 });
      S.fx.push({ k: 'raggio', x1: x, y1: y, x2, y2, wid, t: 0, vita: .2 });
    }
    function armaPrincipale(dt) {
      const st = S.st; S.tf -= dt; if (S.tf > 0) return;
      const bers = piuVicino(st.laser ? 330 : 440);
      if (!bers) { S.tf = .1; return; }
      S.tf = st.ritardo;
      const a0 = Math.atan2(bers.y - S.p.y, bers.x - S.p.x), n = st.multi;
      for (let i = 0; i < n; i++) {
        const a = a0 + (i - (n - 1) / 2) * .2;
        if (st.laser) raggio(S.p.x, S.p.y, a, 1); else creaColpo(S.p.x, S.p.y, a, 1, 'colpo');
      }
    }
    function armaOrbita(dt) {
      const st = S.st, n = st.orbitanti; S.stelle = [];
      if (!n) return;
      const mul = S.tr.famiglio ? 1.8 : 1, R = Math.min(78, 50 + 3 * n);
      S.orb += 2.4 * dt;
      for (let i = 0; i < n; i++) {
        const a = S.orb + i * 6.283 / n, cx = Math.cos(a), cy = Math.sin(a), x = S.p.x + cx * R, y = S.p.y + cy * R;
        S.stelle.push({ x, y });
        for (const e of vicini(x, y, 45)) {
          if (S.t - e.orbT < .45 || Math.hypot(e.x - x, e.y - y) > e.r + 13) continue;
          e.orbT = S.t; colpisci(e, D() * .6 * mul, { fonte: 'orbita', kx: cx * 130, ky: cy * 130 });
        }
      }
    }
    function armaFamigli(dt) {
      const st = S.st, tot = st.cani + st.elfi, mul = S.tr.famiglio ? 1.8 : 1;
      while (S.fam.length < tot) S.fam.push({ x: S.p.x, y: S.p.y, t: Math.random() });
      S.fam.length = tot;
      S.fam.forEach((f, i) => {
        const a = S.orb * .5 + i * 6.283 / Math.max(1, tot), tx = S.p.x + Math.cos(a) * 40, ty = S.p.y + Math.sin(a) * 40;
        f.x += (tx - f.x) * Math.min(1, 6 * dt); f.y += (ty - f.y) * Math.min(1, 6 * dt);
        f.elfo = i >= st.cani; f.t -= dt;
        if (f.t > 0) return;
        const b = piuVicinoDa(f.x, f.y, 360); if (!b) { f.t = .2; return; }
        const ang = Math.atan2(b.y - f.y, b.x - f.x);
        if (f.elfo) { f.t = st.ritardo * 3; for (let k = -1; k <= 1; k++) creaColpo(f.x, f.y, ang + k * .18, .5 * mul, 'cane'); }
        else { f.t = st.ritardo * 1.8; creaColpo(f.x, f.y, ang, .65 * mul, 'cane'); }
      });
    }
    function armaNova(dt) {
      const st = S.st; if (!st.nova) return;
      S.tn -= dt; if (S.tn > 0) return;
      S.tn = (5 - .7 * (st.nova - 1)) / S.cadArm;
      const R = 75 + 20 * st.nova; let colpiti = 0;
      for (const e of S.nem) {
        if (e.morto) continue;
        const dx = e.x - S.p.x, dy = e.y - S.p.y, dist = Math.hypot(dx, dy) || 1;
        if (dist < R + e.r) { colpisci(e, D() * 1.6, { fonte: 'nova', kx: dx / dist * 240, ky: dy / dist * 240 }); colpiti++; }
      }
      S.eff.push({ x: S.p.x, y: S.p.y, max: R, t: 0, vita: .4, col: '255,120,190' });
      if (S.tr.amore && colpiti) S.p.hp = Math.min(S.p.max, S.p.hp + Math.min(6, colpiti));
    }
    function armeAura(dt) {
      const st = S.st;
      if (st.aura) {
        S.ta -= dt;
        if (S.ta <= 0) {
          S.ta = .5; const R = 52 + 12 * st.aura;
          for (const e of vicini(S.p.x, S.p.y, R + 40)) if (Math.hypot(e.x - S.p.x, e.y - S.p.y) < R + e.r) colpisci(e, D() * .3, { fonte: 'aura', fuocoExtra: st.aura, noCrit: true });
        }
      }
      if (st.bufera) {
        S.tbuf -= dt;
        if (S.tbuf <= 0) {
          S.tbuf = .4; const R = 75 + 15 * st.bufera;
          for (const e of vicini(S.p.x, S.p.y, R + 40)) if (Math.hypot(e.x - S.p.x, e.y - S.p.y) < R + e.r) { e.lento = .8; e.lentoK = Math.max(e.lentoK, .2 + .08 * st.bufera); }
        }
      }
      if (S.tr.fuoco) {                                          // Inferno: le fiamme si diffondono
        S.tInf -= dt;
        if (S.tInf <= 0) {
          S.tInf = .8;
          for (const e of S.nem) if (!e.morto && e.arde > 0) for (const b of vicini(e.x, e.y, 60)) if (b !== e && Math.hypot(b.x - e.x, b.y - e.y) < 55) { b.arde = 3; b.ardeDps = Math.max(b.ardeDps, e.ardeDps); }
        }
      }
    }
    function armeSpeciali(dt) {
      const st = S.st, ca = S.cadArm;
      if (st.boomerang) {
        S.tBoom -= dt * ca;
        if (S.tBoom <= 0) {
          const b = piuVicino(320);
          if (!b) S.tBoom = .2;
          else {
            S.tBoom = 3 / (1 + .2 * (st.boomerang - 1));
            const a0 = Math.atan2(b.y - S.p.y, b.x - S.p.x), cnt = 1 + Math.floor(st.boomerang / 2);
            for (let i = 0; i < cnt; i++) S.boom.push({ x: S.p.x, y: S.p.y, a: a0 + (i - (cnt - 1) / 2) * .5, fase: 0, dist: 0, hit: new Set(), rot: 0 });
          }
        }
      }
      for (const b of S.boom) {
        b.rot += 14 * dt;
        if (b.fase === 1) b.a = Math.atan2(S.p.y - b.y, S.p.x - b.x);
        b.x += Math.cos(b.a) * 320 * dt; b.y += Math.sin(b.a) * 320 * dt; b.dist += 320 * dt;
        if (b.fase === 0 && b.dist >= 210) { b.fase = 1; b.hit.clear(); }
        if (b.fase === 1 && Math.hypot(S.p.x - b.x, S.p.y - b.y) < 20) b.fine = true;
        for (const e of vicini(b.x, b.y, 50)) if (!b.hit.has(e) && Math.hypot(e.x - b.x, e.y - b.y) < e.r + 14) { b.hit.add(e); colpisci(e, D() * 1.3, { fonte: 'boom', kx: Math.cos(b.a) * 100, ky: Math.sin(b.a) * 100 }); }
      }
      S.boom = S.boom.filter(b => !b.fine);
      if (st.mine) {
        S.tMina -= dt * ca;
        if (S.tMina <= 0 && S.mineA.length < 8) { S.tMina = 4.2 - .5 * st.mine; S.mineA.push({ x: S.p.x, y: S.p.y, t: 12 }); }
      }
      for (const m of S.mineA) {
        m.t -= dt;
        const scatta = m.t <= 0 || vicini(m.x, m.y, 40).some(e => Math.hypot(e.x - m.x, e.y - m.y) < e.r + 22);
        if (scatta) { m.fine = true; S.coda.push({ x: m.x, y: m.y, r: 70 + 8 * st.mine, d: D() * 2.2, gen: 0, col: '255,200,80' }); }
      }
      S.mineA = S.mineA.filter(m => !m.fine);
      if (st.meteore) {
        S.tMet -= dt * ca;
        if (S.tMet <= 0) {
          S.tMet = 3 - .3 * st.meteore;
          const n = 1 + Math.floor(st.meteore / 2);
          for (let i = 0; i < n; i++) {
            const c = S.nem.filter(e => !e.morto && Math.hypot(e.x - S.p.x, e.y - S.p.y) < 300), b = c.length ? c[Math.floor(Math.random() * c.length)] : null;
            const x = b ? b.x : S.p.x + (Math.random() - .5) * 300, y = b ? b.y : S.p.y + (Math.random() - .5) * 300;
            S.met.push({ x, y, t: .7 });
          }
        }
      }
      for (const m of S.met) { m.t -= dt; if (m.t <= 0) { m.fine = true; S.coda.push({ x: m.x, y: m.y, r: 58, d: D() * 2.6, gen: 0, col: '255,110,60' }); } }
      S.met = S.met.filter(m => !m.fine);
      if (st.biscotti) {
        S.tBis -= dt * ca;
        if (S.tBis <= 0) {
          const b = piuVicino(230);
          if (!b) S.tBis = .2;
          else {
            S.tBis = st.ritardo * 2.4;
            const a0 = Math.atan2(b.y - S.p.y, b.x - S.p.x), n = 5 + 2 * st.biscotti;
            for (let i = 0; i < n; i++) creaColpo(S.p.x, S.p.y, a0 + (Math.random() - .5) * 1.0, .5, 'pallino', { perf: 0, rimb: 0, vita: .35, vel: 440, homing: 0, sz: .8 });
          }
        }
      }
    }

    /* ---------- boss: ogni tipo ha il suo schema ---------- */
    function aggiornaBoss(e, dt, d, ux, uy) {
      const p = S.p; let f = 1, vx = ux, vy = uy;
      if (e.pat === 'drago') {
        e.ring -= dt;
        if (e.ring <= 0) { e.ring = 3.2; for (let i = 0; i < 14; i++) sparoNemico(e.x, e.y, i * .4488 + S.t, 125, 9); }
        e.chT -= dt;
        if (e.mode === '' && e.chT <= 0) { e.mode = 'prep'; e.modeT = .7; }
        if (e.mode === 'prep') { f = 0; e.modeT -= dt; if (e.modeT <= 0) { e.mode = 'dash'; e.modeT = .85; e.dx = ux; e.dy = uy; } }
        else if (e.mode === 'dash') { vx = e.dx; vy = e.dy; f = 9; e.modeT -= dt; if (e.modeT <= 0) { e.mode = ''; e.chT = 6.5; } }
      } else if (e.pat === 'krampus') {
        e.sum -= dt;
        if (e.sum <= 0 && S.nem.length < MAX_NEMICI) { e.sum = 5; for (let i = 0; i < 6; i++) creaNemico(i % 2, { x: e.x + Math.cos(i) * 44, y: e.y + Math.sin(i) * 44 }); }
        e.onda -= dt;
        if (e.onda <= 0) { e.onda = 7; S.onde.push({ x: e.x, y: e.y, r: 10, max: 240, d: 14, colpito: false }); }
      } else if (e.pat === 'pupazzo') {
        e.raf -= dt;
        if (e.raf <= 0) { e.raf = 2.4; const a = Math.atan2(uy, ux); for (let i = -2; i <= 2; i++) sparoNemico(e.x, e.y, a + i * .22, 150, 8); }
        if (d < 130) p.lento = .3;                               // aura gelida: rallenta il giocatore
      } else if (e.pat === 'robot') {
        e.faseT -= dt;
        if (e.fase === 'attesa' && e.faseT <= 0) { e.fase = 'prep'; e.faseT = .9; e.la = Math.atan2(uy, ux); }
        else if (e.fase === 'prep' && e.faseT <= 0) { e.fase = 'attivo'; e.faseT = 2.6; }
        else if (e.fase === 'attivo' && e.faseT <= 0) { e.fase = 'attesa'; e.faseT = 4; }
        if (e.fase !== 'attesa') {
          e.la += 1.1 * dt; f = .4;
          if (e.fase === 'attivo') for (const o of [0, Math.PI]) {
            const a = e.la + o; if (distSeg(p.x, p.y, e.x, e.y, e.x + Math.cos(a) * 330, e.y + Math.sin(a) * 330) < 14) feriscePlayer(14);
          }
        }
      }
      return { f, vx, vy };
    }

    /* ---------- ciclo di aggiornamento ---------- */
    function direzione() {
      let mx = 0, my = 0;
      if (stick.att) {
        const dx = stick.x - stick.ox, dy = stick.y - stick.oy, d = Math.hypot(dx, dy);
        if (d > 4) { const m = Math.min(1, d / 45); mx = dx / d * m; my = dy / d * m; }
      } else {
        mx = (tasti.arrowright || tasti.d ? 1 : 0) - (tasti.arrowleft || tasti.a ? 1 : 0);
        my = (tasti.arrowdown || tasti.s ? 1 : 0) - (tasti.arrowup || tasti.w ? 1 : 0);
        const l = Math.hypot(mx, my); if (l > 1) { mx /= l; my /= l; }
      }
      return [mx, my];
    }

    function aggiorna(dt) {
      const p = S.p, st = S.st;
      S.t += dt; p.inv = Math.max(0, p.inv - dt); p.lento = Math.max(0, p.lento - dt);
      if (S.tr.amore) p.hp = Math.min(p.max, p.hp + dt / 3);
      if (st.scudo > 0 && !S.scudoOk) { S.scudoT -= dt; if (S.scudoT <= 0) S.scudoOk = true; }
      const [mx, my] = direzione(), vg = velGiocatore();
      p.x += mx * vg * dt; p.y += my * vg * dt;

      TIPI.forEach((T, i) => { if (T.da > 0 && S.t >= T.da && !S.annunciati.has(i)) { S.annunciati.add(i); avviso(`⚠️ Nuovo nemico: ${NEM[T.e]} ${NOMI[i]}!`); } });
      S.spawnT -= dt;
      if (S.spawnT <= 0 && S.nem.length < MAX_NEMICI) { spawnOndata(); S.spawnT = Math.max(.08, 1.0 - S.t * .0042); }
      if (S.t >= S.prossimoCerchio) { accerchiamento(); S.prossimoCerchio += 60; }
      if (S.t >= S.prossimoBoss) {
        const B = BOSSES[S.nBoss % BOSSES.length];
        creaNemico(0, { boss: true }); S.nBoss++; S.prossimoBoss += 90; avviso(`☠️ BOSS: ${B.e} ${B.nome} (${B.info})`, 4200);
      }

      costruisciGriglia();

      // esplosioni in coda
      let guardia = 0;
      while (S.coda.length && guardia++ < 60) {
        const x = S.coda.shift();
        for (const e of vicini(x.x, x.y, x.r + 40)) if (Math.hypot(e.x - x.x, e.y - x.y) <= x.r + e.r) colpisci(e, x.d, { gen: x.gen, fonte: 'esplosione', geloExtra: x.geloExtra, noCrit: true });
        S.eff.push({ x: x.x, y: x.y, max: x.r, t: 0, vita: .3, col: x.col || '255,160,60' });
      }

      armaPrincipale(dt); armaOrbita(dt); armaFamigli(dt); armaNova(dt); armeAura(dt); armeSpeciali(dt);

      for (const q of S.proj) {
        if (q.homing > 0) {                                      // colpi a ricerca
          const b = piuVicinoDa(q.x, q.y, 260, q.hit);
          if (b) {
            const sp = Math.hypot(q.vx, q.vy), want = Math.atan2(b.y - q.y, b.x - q.x), cur = Math.atan2(q.vy, q.vx);
            let df = Math.atan2(Math.sin(want - cur), Math.cos(want - cur)); const k = q.homing * 3 * dt;
            df = Math.max(-k, Math.min(k, df)); q.vx = Math.cos(cur + df) * sp; q.vy = Math.sin(cur + df) * sp;
          }
        }
        q.x += q.vx * dt; q.y += q.vy * dt; q.vita -= dt;
        for (const e of vicini(q.x, q.y, 44)) {
          if (q.hit.has(e) || Math.hypot(e.x - q.x, e.y - q.y) > e.r + 7 * q.sz) continue;
          q.hit.add(e); colpisci(e, q.d, { fonte: q.fonte, q, kx: q.vx * .08, ky: q.vy * .08 });
          if (q.rimb > 0) {                                      // rimbalzo su un altro nemico
            const prox = piuVicinoDa(q.x, q.y, 220, q.hit);
            if (prox) { const a = Math.atan2(prox.y - q.y, prox.x - q.x), sp = Math.hypot(q.vx, q.vy); q.vx = Math.cos(a) * sp; q.vy = Math.sin(a) * sp; q.rimb--; q.vita = Math.max(q.vita, .8); break; }
          }
          if (q.perf-- <= 0) { q.vita = 0; break; }
        }
      }

      const stFuoco = S.st.danno * .12;
      for (const e of S.nem) {
        if (e.morto) continue;
        if (e.arde > 0) { e.arde -= dt; e.hp -= e.ardeDps * dt; }
        if (e.velT > 0) { e.velT -= dt; e.hp -= stFuoco * e.vel * dt; if (e.velT <= 0) e.vel = 0; }
        if (e.hp <= 0) { uccidi(e); continue; }
        e.lento = Math.max(0, e.lento - dt); e.congela = Math.max(0, e.congela - dt); e.crit = Math.max(0, e.crit - dt);
        const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
        let f = e.congela > 0 ? 0 : (e.lento > 0 ? 1 - e.lentoK : 1);
        let vx = ux, vy = uy;
        if (e.zig) { const z = Math.sin(S.t * 6 + e.seed) * .8; vx += -uy * z; vy += ux * z; }
        if (e.tira) {
          if (d < 140) { vx = -ux; vy = -uy; } else if (d < 190) { vx = -uy * .6; vy = ux * .6; }
          if (f > 0) e.cool -= dt;
          if (e.cool <= 0 && d < 380) { e.cool = 2.3; sparoNemico(e.x, e.y, Math.atan2(uy, ux), 130, 8); }
        }
        if (e.boss) { const r = aggiornaBoss(e, dt, d, ux, uy); vx = r.vx; vy = r.vy; f *= r.f; }
        e.kx *= Math.max(0, 1 - 6 * dt); e.ky *= Math.max(0, 1 - 6 * dt);
        e.x += vx * e.v * f * dt + e.kx * dt; e.y += vy * e.v * f * dt + e.ky * dt;
        e.flash = Math.max(0, e.flash - dt);
        if (e.bomba) {
          if (d < 30) { uccidi(e); S.eff.push({ x: e.x, y: e.y, max: 64, t: 0, vita: .3, col: '255,90,60' }); if (d < 64) feriscePlayer(e.d); }
        } else if (d < e.r + 12) {
          feriscePlayer(e.d);
          if (st.spine > 0 && S.t - e.spT > .5) { e.spT = S.t; colpisci(e, D() * .8 * st.spine, { fonte: 'spine', kx: -ux * 100, ky: -uy * 100 }); }
        }
      }
      for (const o of S.onde) {                                  // onde d'urto dei boss
        o.r += 140 * dt;
        if (!o.colpito && Math.abs(Math.hypot(p.x - o.x, p.y - o.y) - o.r) < 14) { o.colpito = true; feriscePlayer(o.d); }
      }
      S.onde = S.onde.filter(o => o.r < o.max);
      for (const b of S.ep) {
        b.x += b.vx * dt; b.y += b.vy * dt; b.vita -= dt;
        if (Math.hypot(b.x - p.x, b.y - p.y) < 14) { feriscePlayer(b.d); b.vita = 0; }
      }
      S.nem = S.nem.filter(e => !e.morto && (e.boss || Math.hypot(e.x - p.x, e.y - p.y) < 900));
      S.proj = S.proj.filter(q => q.vita > 0);
      S.ep = S.ep.filter(b => b.vita > 0);

      const cal = st.calamita;
      for (const g of S.gemme) {
        const dx = p.x - g.x, dy = p.y - g.y, d = Math.hypot(dx, dy) || 1;
        if (d < cal) { g.x += dx / d * 340 * dt; g.y += dy / d * 340 * dt; }
        if (d < 16) { S.xp += g.v; g.preso = true; }
      }
      S.gemme = S.gemme.filter(g => !g.preso);
      for (const c of S.cuori) if (Math.hypot(p.x - c.x, p.y - c.y) < 22) { p.hp = Math.min(p.max, p.hp + 20); c.preso = true; }
      S.cuori = S.cuori.filter(c => !c.preso);
      for (const f of S.eff) f.t += dt; S.eff = S.eff.filter(f => f.t < f.vita);
      for (const f of S.fx) f.t += dt; S.fx = S.fx.filter(f => f.t < f.vita);

      if (obiettivo && !S.premioDato && S.t >= obiettivo) { S.premioDato = true; festa(); if (cfg.premio) avviso(cfg.premio, 4200); }
      if (p.hp <= 0) { fine(); return; }
      if (S.tesoro > 0 && !S.pausa) { S.tesoro--; mostraScelte(true); }
      if (S.xp >= S.xpNext && !S.pausa) {
        S.xp -= S.xpNext; S.liv++; S.xpNext = Math.round(5 + S.liv * 4.5 + S.liv * S.liv * .35);
        mostraScelte(false);
      }
    }

    /* ---------- disegno ---------- */
    function disegnaToken(ctx, x, y) {
      const R = 21;
      ctx.save();
      ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.fillStyle = '#1c3b52'; ctx.fill(); ctx.clip();
      if (facciaOk && faccia.naturalWidth) {
        const s = Math.min(faccia.naturalWidth, faccia.naturalHeight);
        ctx.drawImage(faccia, (faccia.naturalWidth - s) / 2, (faccia.naturalHeight - s) / 2, s, s, x - R, y - R, R * 2, R * 2);
      } else disegnaSpr(ctx, GIOC, 28, x, y + 1);
      ctx.restore();
      ctx.lineWidth = 3; ctx.strokeStyle = S.p.inv > 0 ? '#ff5555' : '#e8c067';
      ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.stroke();
      if (S.scudoOk) { ctx.strokeStyle = 'rgba(140,210,255,.9)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, R + 6, 0, 7); ctx.stroke(); }
    }
    function cerchio(ctx, x, y, r, stile, lw) { ctx.strokeStyle = stile; ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); }

    function disegna() {
      const ctx = cv.getContext('2d'), st = S.st;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const cx = S.p.x - W / 2, cy = S.p.y - H / 2;
      ctx.fillStyle = '#10283a'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(255,255,255,.13)';
      const gs = 64;
      for (let x = -((cx % gs) + gs) % gs; x < W + gs; x += gs)
        for (let y = -((cy % gs) + gs) % gs; y < H + gs; y += gs) { ctx.beginPath(); ctx.arc(x, y, 2, 0, 7); ctx.fill(); }

      // aure del giocatore
      if (st.aura) { ctx.fillStyle = 'rgba(255,120,40,.12)'; ctx.beginPath(); ctx.arc(W / 2, H / 2, 52 + 12 * st.aura, 0, 7); ctx.fill(); }
      if (st.bufera) { cerchio(ctx, W / 2, H / 2, 75 + 15 * st.bufera, 'rgba(160,220,255,.25)', 2); }

      for (const g of S.gemme) {
        const x = g.x - cx, y = g.y - cy, s = g.v >= 6 ? 8 : g.v >= 3 ? 6.5 : 5;
        if (x < -10 || x > W + 10 || y < -10 || y > H + 10) continue;
        ctx.fillStyle = g.v >= 6 ? '#ff9ad5' : g.v >= 3 ? '#ffd166' : '#6ee7ff';
        ctx.beginPath(); ctx.moveTo(x, y - s); ctx.lineTo(x + s * .75, y); ctx.lineTo(x, y + s); ctx.lineTo(x - s * .75, y); ctx.fill();
      }
      for (const c of S.cuori) disegnaSpr(ctx, '❤️', 20, c.x - cx, c.y - cy);
      for (const m of S.mineA) disegnaSpr(ctx, '🎁', 20, m.x - cx, m.y - cy);
      for (const m of S.met) { const k = 1 - m.t / .7; cerchio(ctx, m.x - cx, m.y - cy, 58 * k, 'rgba(255,90,60,.9)', 3); cerchio(ctx, m.x - cx, m.y - cy, 58, 'rgba(255,90,60,.3)', 1); }
      for (const f of S.eff) { const k = f.t / f.vita; cerchio(ctx, f.x - cx, f.y - cy, f.max * k, `rgba(${f.col},${1 - k})`, 6 * (1 - k) + 1); }
      for (const o of S.onde) cerchio(ctx, o.x - cx, o.y - cy, o.r, 'rgba(255,80,80,.8)', 5);

      for (const e of S.nem) {
        const x = e.x - cx, y = e.y - cy;
        if (x < -90 || x > W + 90 || y < -90 || y > H + 90) continue;
        if (e.boss && e.pat === 'drago' && e.mode === 'prep') cerchio(ctx, x, y, e.r + 14, 'rgba(255,60,60,.9)', 4);
        if (e.boss && e.pat === 'robot' && e.fase !== 'attesa') {
          for (const o of [0, Math.PI]) {
            const a = e.la + o; ctx.lineCap = 'round';
            ctx.strokeStyle = e.fase === 'prep' ? 'rgba(255,60,60,.5)' : 'rgba(255,80,80,.9)'; ctx.lineWidth = e.fase === 'prep' ? 2 : 14;
            ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * 330, y + Math.sin(a) * 330); ctx.stroke();
            if (e.fase === 'attivo') { ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 4; ctx.stroke(); }
          }
          ctx.lineCap = 'butt';
        }
        disegnaSpr(ctx, e.emoji, e.px, x, y);
        if (e.arde > 0) cerchio(ctx, x, y, e.r + 4, 'rgba(255,140,40,.9)', 2);
        if (e.congela > 0 || e.lento > 0) cerchio(ctx, x, y, e.r + 7, 'rgba(120,200,255,.9)', 2);
        if (e.vel > 0) cerchio(ctx, x, y, e.r + 10, 'rgba(120,230,100,.8)', 2);
        if (e.crit > 0) cerchio(ctx, x, y, e.r + 12, 'rgba(255,235,80,.95)', 3);
        if (e.flash > 0) { ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.beginPath(); ctx.arc(x, y, e.r + 3, 0, 7); ctx.fill(); }
      }
      for (const b of S.ep) { ctx.fillStyle = '#c04dff'; ctx.beginPath(); ctx.arc(b.x - cx, b.y - cy, 6, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(b.x - cx, b.y - cy, 2.5, 0, 7); ctx.fill(); }

      ctx.lineCap = 'round';
      for (const f of S.fx) {
        const k = f.t / f.vita;
        if (f.k === 'raggio') {
          ctx.strokeStyle = `rgba(255,70,70,${.5 * (1 - k)})`; ctx.lineWidth = f.wid; ctx.beginPath(); ctx.moveTo(f.x1 - cx, f.y1 - cy); ctx.lineTo(f.x2 - cx, f.y2 - cy); ctx.stroke();
          ctx.strokeStyle = `rgba(255,255,255,${1 - k})`; ctx.lineWidth = f.wid * .35; ctx.stroke();
        } else if (f.k === 'arco') {
          ctx.strokeStyle = `rgba(255,255,130,${1 - k})`; ctx.lineWidth = 2.5; ctx.beginPath();
          const mx = (f.x1 + f.x2) / 2 + (Math.random() - .5) * 16, my = (f.y1 + f.y2) / 2 + (Math.random() - .5) * 16;
          ctx.moveTo(f.x1 - cx, f.y1 - cy); ctx.lineTo(mx - cx, my - cy); ctx.lineTo(f.x2 - cx, f.y2 - cy); ctx.stroke();
        }
      }
      ctx.lineCap = 'butt';
      for (const s of S.stelle) disegnaSpr(ctx, S.tr.famiglio ? '🌟' : '⭐', 22, s.x - cx, s.y - cy);
      for (const f of S.fam) disegnaSpr(ctx, f.elfo ? '🧝' : '🐶', 22, f.x - cx, f.y - cy);
      for (const q of S.proj) disegnaSpr(ctx, q.fonte === 'pallino' ? '🍪' : q.fonte === 'frammento' ? '✨' : PROIE, Math.round(16 * q.sz), q.x - cx, q.y - cy);
      for (const b of S.boom) { ctx.save(); ctx.translate(b.x - cx, b.y - cy); ctx.rotate(b.rot); disegnaSpr(ctx, '🪃', 24, 0, 0); ctx.restore(); }

      disegnaToken(ctx, W / 2, H / 2);
      ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(W / 2 - 22, H / 2 + 26, 44, 5);
      ctx.fillStyle = S.p.hp / S.p.max > .3 ? '#5be37d' : '#ff5555'; ctx.fillRect(W / 2 - 22, H / 2 + 26, 44 * Math.max(0, S.p.hp / S.p.max), 5);

      // barra exp e testi
      ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(0, 0, W, 16);
      ctx.fillStyle = '#6ee7ff'; ctx.fillRect(0, 0, W * Math.min(1, S.xp / S.xpNext), 16);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 12px -apple-system, sans-serif'; ctx.textBaseline = 'middle';
      ctx.textAlign = 'left'; ctx.fillText(`Liv ${S.liv}`, 6, 8);
      ctx.textAlign = 'center'; ctx.fillText(tempoTesto(S.t), W / 2, 8);
      ctx.textAlign = 'right'; ctx.fillText(`💀 ${S.uccisioni}  👾 ${S.nem.length}`, W - 6, 8);
      // barra del boss
      const boss = S.nem.find(e => e.boss && !e.morto);
      if (boss) {
        ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(10, 22, W - 20, 14);
        ctx.fillStyle = '#e0343a'; ctx.fillRect(10, 22, (W - 20) * Math.max(0, boss.hp / boss.hpMax), 14);
        ctx.fillStyle = '#fff'; ctx.font = 'bold 11px -apple-system, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(`${boss.emoji} ${boss.nomeB}`, W / 2, 29.5);
      }
      // trasformazioni attive
      const attive = Object.keys(S.tr).filter(f => S.tr[f]);
      ctx.textAlign = 'left';
      attive.forEach((f, i) => { disegnaSpr(ctx, FAMIGLIE[f].icona, 15, 14 + i * 20, boss ? 48 : 30); });
      // potenziamenti posseduti (fino a 3 righe)
      ctx.font = 'bold 11px -apple-system, sans-serif';
      const poss = OGGETTI.filter(o => S.oggetti[o.id] > 0);
      poss.forEach((o, i) => {
        const riga = Math.floor(i / 10), col = i % 10, bx = 6 + col * 31, by = H - 14 - riga * 18;
        disegnaSpr(ctx, o.icona, 13, bx + 7, by); ctx.fillStyle = '#fff'; ctx.fillText(String(S.oggetti[o.id]), bx + 16, by + 1);
      });
      if (stick.att) {
        cerchio(ctx, stick.ox, stick.oy, 45, 'rgba(255,255,255,.35)', 2);
        const dx = stick.x - stick.ox, dy = stick.y - stick.oy, d = Math.hypot(dx, dy), k = d > 45 ? 45 / d : 1;
        ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.beginPath(); ctx.arc(stick.ox + dx * k, stick.oy + dy * k, 18, 0, 7); ctx.fill();
      }
    }
    const tempoTesto = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

    /* ---------- schermate: scelta oggetti, inizio, fine ---------- */
    function avviso(testo, ms) {
      const b = el('div', { class: 'cuori-avviso', testo }); box.append(b); setTimeout(() => b.remove(), ms || 3200);
    }
    function mostraRecord() {
      righeRecord.textContent = `🏆 Record: ⏱ ${tempoTesto(record.migliore.tempo)} · 💀 ${record.migliore.uccisioni}      Oggi: ⏱ ${tempoTesto(record.oggi.tempo)} · 💀 ${record.oggi.uccisioni}`;
    }

    // Pesca n oggetti diversi (peso in base alla rarità; i tesori dei boss favoriscono rari ed epici)
    function pescaOggetti(n, tesoro) {
      const pool = OGGETTI.filter(o => (S.oggetti[o.id] || 0) < o.max && (!tesoro || o.rar >= 1) && (o.rar < 2 || S.liv >= 4 || tesoro))
        .map(o => ({ o, w: tesoro ? [0, 3, 3][o.rar] : [6, 3 + S.liv * .1, 1.1][o.rar] }));
      const out = [];
      while (out.length < n && pool.length) {
        let r = Math.random() * pool.reduce((s, x) => s + x.w, 0), i = 0;
        for (; i < pool.length - 1; i++) { r -= pool[i].w; if (r <= 0) break; }
        out.push(pool.splice(i, 1)[0].o);
      }
      return out;
    }
    function infoFamiglia(o) {
      if (!o.fam) return '';
      const F = FAMIGLIE[o.fam], posseduti = OGGETTI.filter(x => x.fam === o.fam && S.oggetti[x.id] > 0).length + (S.oggetti[o.id] > 0 ? 0 : 1);
      return `\n🧬 ${F.icona} ${F.nome} ${Math.min(posseduti, 3)}/3 → ${F.trasf}`;
    }

    function mostraScelte(tesoro) {
      S.pausa = true; stick.att = false;
      let scelte = pescaOggetti(3, tesoro);
      if (!scelte.length) scelte = [{ id: '_biscotti', nome: 'Biscotti caldi', icona: '🍪', rar: 0, desc: 'Recuperi 40 di vita', max: 1, fx: () => {}, presa: St => { St.p.hp = Math.min(St.p.max, St.p.hp + 40); } }];
      const carte = scelte.map(o => {
        const n = S.oggetti[o.id] || 0;
        const b = el('button', { type: 'button', class: 'orda-carta' + (o.rar === 2 ? ' oro' : o.rar === 1 ? ' r1' : ''), disabled: '' },
          el('span', { class: 'ic', testo: o.icona }),
          el('span', { class: 'tx' }, el('strong', { testo: n ? `${o.nome}  (×${n} → ×${n + 1})` : o.nome }), el('small', { testo: o.desc + infoFamiglia(o) })));
        b.addEventListener('click', () => {
          if (o.id !== '_biscotti') S.oggetti[o.id] = n + 1;
          ricalcola(); if (o.presa) o.presa(S);
          overlay.replaceChildren(); overlay.hidden = true; S.pausa = false; ultimo = performance.now();
        });
        return b;
      });
      const rilancia = el('button', { type: 'button', class: 'bottone secondario orda-rilancia', testo: `🎲 Rilancia (${S.rilanci})`, disabled: '' });
      if (S.rilanci > 0) rilancia.addEventListener('click', () => { S.rilanci--; mostraScelte(tesoro); });
      overlay.replaceChildren(el('p', { class: 'orda-tit', testo: tesoro ? '🎁 Tesoro del boss! Scegli un potenziamento' : `⬆️ Livello ${S.liv}! Scegli un potenziamento` }), ...carte, rilancia);
      overlay.hidden = false;
      setTimeout(() => { carte.forEach(c => c.removeAttribute('disabled')); if (S.rilanci > 0) rilancia.removeAttribute('disabled'); }, 700);
    }

    const righe = testi => testi.filter(Boolean).map(t => el('p', { testo: t, style: 'margin:0' }));

    function fine() {
      S.over = true; attivo = false; cancelAnimationFrame(raf);
      record = reg.leggi();
      const nt = S.t > record.migliore.tempo, nu = S.uccisioni > record.migliore.uccisioni;
      if (nt) record.migliore.tempo = S.t;
      if (nu) record.migliore.uccisioni = S.uccisioni;
      if (S.t > record.oggi.tempo) record.oggi.tempo = S.t;
      if (S.uccisioni > record.oggi.uccisioni) record.oggi.uccisioni = S.uccisioni;
      reg.salva(record); mostraRecord();
      disegna();
      const trasf = Object.keys(S.tr).filter(f => S.tr[f]).map(f => `${FAMIGLIE[f].icona} ${FAMIGLIE[f].trasf}`).join(' · ');
      overlay.replaceChildren(
        ...righe(['Sei stato sopraffatto! 😵', `Sei sopravvissuto ${tempoTesto(S.t)} · Livello ${S.liv} · 💀 ${S.uccisioni}`, trasf ? `Trasformazioni: ${trasf}` : '', (nt || nu) ? '🏆 Nuovo record!' : '']),
        el('button', { class: 'bottone', type: 'button', testo: 'Riprova', onclick: inizia }));
      overlay.hidden = false;
      if (nt || nu) festa();
    }

    function inizia() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = cv.clientWidth || 320;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      cache.clear();
      S = nuovoStato(); ricalcola(); stick.att = false;
      overlay.replaceChildren(); overlay.hidden = true;
      attivo = true; ultimo = performance.now();
      cancelAnimationFrame(raf); raf = requestAnimationFrame(ciclo);
    }

    function ciclo(t) {
      if (!attivo) return;
      const dt = Math.max(0, Math.min(.05, (t - ultimo) / 1000)); ultimo = t;   // mai negativo (il timestamp del frame può precedere "ultimo")
      if (!S.pausa && !S.over) aggiorna(dt);
      if (attivo) { disegna(); raf = requestAnimationFrame(ciclo); }
    }

    /* ---------- controlli ---------- */
    const posCanvas = e => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    cv.addEventListener('pointerdown', e => {
      if (!attivo || S.pausa) return;
      e.preventDefault();
      try { cv.setPointerCapture(e.pointerId); } catch (err) { /* ignora */ }
      const p = posCanvas(e); stick.att = true; stick.ox = stick.x = p.x; stick.oy = stick.y = p.y;
    });
    cv.addEventListener('pointermove', e => { if (stick.att) { const p = posCanvas(e); stick.x = p.x; stick.y = p.y; } });
    const rilascia = () => { stick.att = false; };
    cv.addEventListener('pointerup', rilascia); cv.addEventListener('pointercancel', rilascia);
    const giu = e => { tasti[e.key.toLowerCase()] = true; };
    const su = e => { tasti[e.key.toLowerCase()] = false; };
    window.addEventListener('keydown', giu); window.addEventListener('keyup', su);
    inPulizia(() => { attivo = false; cancelAnimationFrame(raf); window.removeEventListener('keydown', giu); window.removeEventListener('keyup', su); });

    mostraRecord();
    overlay.append(
      ...righe(["Sopravvivi all'orda! 🎄", 'Trascina il dito per muoverti: spari da solo.', 'A ogni livello scegli un potenziamento. Si impilano e si combinano: fuoco + esplosioni, gelo + elettricità, famigli che copiano i tuoi effetti… 3 potenziamenti della stessa famiglia = trasformazione. Ogni boss lascia un tesoro!']),
      el('button', { class: 'bottone', type: 'button', testo: 'Inizia', onclick: inizia }));
    return el('div', {}, info, righeRecord, box);
  }

  /* ----------------------------------------------------------------- ALBERO */
  // Albero di Natale in ASCII art colorata su fondo nero. Tieni premuto: le luci si accendono dal basso
  // verso l'alto, le palline brillano e in cima si accende la stella. Quando lasci tutto si spegne piano piano.
  function alberoDisegnato(cfg) {
    const COLS = 45, ROWS = 48, CX = 22, SLOPE = 1.2;
    const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, "Courier New", monospace';
    let seme = 2026;                                           // sempre lo stesso albero: generatore casuale con seme fisso
    const rnd = () => { seme |= 0; seme = seme + 0x6D2B79F5 | 0; let t = Math.imul(seme ^ seme >>> 15, 1 | seme); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const scegli = a => a[Math.floor(rnd() * a.length)];
    const scura = (c, k) => c.map(v => Math.min(255, Math.round(v * k)));
    const mixa = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
    const rgb = c => `rgb(${c[0]},${c[1]},${c[2]})`;
    const lim = (v, a, b) => Math.max(a, Math.min(b, v));

    /* ---------- costruzione dell'albero (una volta sola) ---------- */
    const celle = new Map();                                   // celle statiche: foglie, tronco, regali, terreno
    const put = (r, c, ch, col, kind, lit) => { if (r < 0 || r >= ROWS || c < 0 || c >= COLS || ch === ' ') return; celle.set(r * COLS + c, { r, c, ch, col, lit: lit || col, kind }); };
    const FOGLIA = ['^', '&', '%', '#', '"', "'", 'v', ';', ':', '^', '&'];
    const tiers = [{ h: 6, s: 1.5 }, { h: 7, s: 4 }, { h: 8, s: 6.5 }, { h: 9, s: 9 }, { h: 10, s: 11 }];
    const inizi = [];
    let riga = 5;
    tiers.forEach((T, t) => {
      inizi.push(riga);
      for (let y = 0; y < T.h; y++) {
        const half = T.s + y * SLOPE, w = Math.floor(half);
        for (let dx = -w; dx <= w; dx++) {
          const bordo = Math.abs(dx) === w && w > 0, fondo = y === T.h - 1;
          const ch = bordo ? (dx < 0 ? '/' : '\\') : fondo ? scegli(['_', '=', '~', '"']) : scegli(FOGLIA);
          const prof = Math.abs(dx) / (half + .5);
          let k = (.74 + .36 * (1 - prof)) * (1 + (-dx / (half + 1)) * .2) * (.88 + rnd() * .27) * (.9 + t * .035);
          if (bordo) k *= .82; if (fondo) k *= .7;
          const col = scura([24 + t * 2, 128, 46], k);
          put(riga + y, CX + dx, ch, col, 'foglia', [lim(col[0] * 1.3 + 18, 0, 255), lim(col[1] * 1.32 + 26, 0, 255), lim(col[2] * 1.15 + 10, 0, 255)]);
        }
      }
      riga += T.h - 1;                                         // i piani si sovrappongono di una riga
    });
    // ghirlande d'oro in diagonale su ogni piano
    tiers.forEach((T, t) => {
      const dir = t % 2 ? 1 : -1;
      for (let y = 1; y < T.h - 1; y++) {
        const w = Math.floor(T.s + y * SLOPE), dx = Math.round(dir * (y / (T.h - 1) * 2 - 1) * (w - 1) * .9);
        const o = celle.get((inizi[t] + y) * COLS + CX + dx);
        if (o && o.kind === 'foglia' && Math.abs(dx) < w) { o.ch = 'o'; o.col = [255, 200, 70]; o.lit = [255, 238, 160]; o.kind = 'ghirlanda'; }
      }
    });
    // luci e palline (dinamiche): tolte dalle celle statiche
    const LUCI = [[255, 226, 110], [255, 90, 90], [100, 225, 255], [255, 120, 225], [255, 255, 255], [255, 170, 60]];
    const PALLE = [[235, 40, 60], [70, 120, 245], [255, 200, 60], [232, 232, 245], [225, 80, 205]];
    const luci = [], palle = [];
    tiers.forEach((T, t) => {
      const cand = [];
      for (let y = 1; y < T.h - 1; y++) { const w = Math.floor(T.s + y * SLOPE); for (let dx = -w + 1; dx < w; dx++) { const o = celle.get((inizi[t] + y) * COLS + CX + dx); if (o && o.kind === 'foglia') cand.push(o); } }
      const prendi = (n, lista, ch, col) => { for (let i = 0; i < n && cand.length; i++) { const o = cand.splice(Math.floor(rnd() * cand.length), 1)[0]; celle.delete(o.r * COLS + o.c); lista.push({ r: o.r, c: o.c, ch: scegli(ch), col: scegli(col), ph: rnd() * 6.283 }); } };
      prendi(6 + t * 3, luci, ['*', '+', '*', 'x'], LUCI);
      prendi(2 + t * 2, palle, ['O', '@', '0'], PALLE);
    });
    // tronco
    for (let r = 41; r <= 44; r++) for (let dx = -2; dx <= 2; dx++) {
      const bordo = Math.abs(dx) === 2, col = scura([116, 74, 38], bordo ? .7 : .8 + rnd() * .3);
      put(r, CX + dx, bordo ? '|' : scegli(['#', '%', ':', ';']), col, 'tronco', scura(col, 1.35));
    }
    // regali
    const regalo = (c0, rows, mask, corpo, nastro) => rows.forEach((riga, i) => [...riga].forEach((ch, j) => {
      const nas = mask[i][j] === 'r'; put(42 + i, c0 + j, ch, nas ? nastro : corpo, 'regalo', scura(nas ? nastro : corpo, 1.25));
    }));
    const T7 = [' _\\|/_ ', '|==+==|', '|__|__|'], M7 = ['  rrr  ', '   r   ', '   r   '];
    const T5 = [' \\|/ ', '|=+=|', '|_|_|'], M5 = [' rrr ', '  r  ', '  r  '];
    regalo(CX - 16, T7, M7, [215, 45, 60], [255, 215, 100]);
    regalo(CX + 9, T7, M7, [70, 120, 235], [235, 235, 245]);
    regalo(CX - 8, T5, M5, [50, 165, 90], [255, 90, 90]);
    regalo(CX + 3, T5, M5, [160, 70, 210], [255, 215, 100]);
    // neve per terra
    [[45, 20], [46, 22], [47, 22]].forEach(([r, h]) => { for (let dx = -h; dx <= h; dx++) { const col = scura([205, 220, 242], .65 + rnd() * .35); put(r, CX + dx, scegli(['~', '.', ':', '_', ',', '*', '~']), col, 'neve', scura([205, 225, 255], 1.1)); } });
    // stella in cima (dinamica)
    const STELLA = ['    |    ', ' \\  |  / ', '---(*)---', ' /  |  \\ ', '    |    '];
    const stella = [];
    STELLA.forEach((riga, r) => [...riga].forEach((ch, j) => { if (ch !== ' ') stella.push({ r, c: CX - 4 + j, ch, ph: rnd() * 6.283, centro: r === 2 && j >= 3 && j <= 5 }); }));
    // stelline nel cielo (dinamiche)
    const cielo = [];
    for (let i = 0; i < 80; i++) {
      const r = Math.floor(rnd() * 45), c = Math.floor(rnd() * COLS);
      if (celle.has(r * COLS + c) || (r < 5 && Math.abs(c - CX) < 6)) continue;
      cielo.push({ r, c, ch: scegli(['.', '.', '.', '+', '*', "'"]), ph: rnd() * 6.283, col: scegli([[150, 175, 225], [200, 210, 240], [255, 235, 170]]) });
    }
    const fiocchi = [];
    for (let i = 0; i < 36; i++) fiocchi.push({ x: rnd(), y: rnd(), v: 14 + rnd() * 26, sw: rnd() * 6.283, ch: rnd() < .3 ? '*' : '.' });

    /* ---------- disegno ---------- */
    const cv = el('canvas', { class: 'albero-canvas' });
    const ctx = cv.getContext('2d');
    const box = el('div', { class: 'albero-box' }, cv);
    let dpr = 1, Wc = 0, Hc = 0, cw = 0, chh = 0, fs = 0, statA = null, statB = null;
    let g = 0, tiene = false, vivo = true, raf = 0, ultimo = 0, tt = 0, ro = null;
    const px = c => (c + .5) * cw, py = r => (r + .5) * chh;

    function preparaStatico(acceso) {
      const c = document.createElement('canvas'); c.width = Math.round(Wc * dpr); c.height = Math.round(Hc * dpr);
      const x = c.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0);
      x.font = `bold ${fs}px ${MONO}`; x.textAlign = 'center'; x.textBaseline = 'middle';
      for (const o of celle.values()) { x.fillStyle = rgb(acceso ? o.lit : o.col); x.fillText(o.ch, px(o.c), py(o.r)); }
      return c;
    }
    function layout() {
      const W = box.clientWidth; if (!W) return false;
      dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      const pr = document.createElement('canvas').getContext('2d'); pr.font = `100px ${MONO}`;
      const rapporto = (pr.measureText('M').width / 100) || .6;
      cw = W / COLS; fs = cw / rapporto; chh = fs * 1.12; Wc = W; Hc = Math.round(chh * ROWS);
      cv.width = Math.round(Wc * dpr); cv.height = Math.round(Hc * dpr); cv.style.height = Hc + 'px';
      statA = preparaStatico(false); statB = preparaStatico(true);
      return true;
    }
    function scrivi(ch, c, r, col, alpha, scala, bagliore) {
      ctx.globalAlpha = alpha; ctx.fillStyle = rgb(col);
      ctx.font = `bold ${(fs * scala).toFixed(1)}px ${MONO}`;
      if (bagliore) { ctx.shadowColor = rgb(col); ctx.shadowBlur = bagliore * dpr; }
      ctx.fillText(ch, px(c), py(r));
      if (bagliore) ctx.shadowBlur = 0;
    }
    function frame(now) {
      if (!vivo) return;
      const dt = Math.min(.05, Math.max(0, (now - ultimo) / 1000)); ultimo = now; tt += dt;
      g += ((tiene ? 1 : 0) - g) * (1 - Math.exp(-dt * (tiene ? 1.8 : 2.4)));   // sale piano (la "onda" parte dal basso), scende un po' più in fretta
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, Wc, Hc);
      const alone = ctx.createRadialGradient(Wc / 2, Hc * .5, 0, Wc / 2, Hc * .5, Wc * .78);
      alone.addColorStop(0, `rgba(255,190,90,${.04 + .2 * g})`); alone.addColorStop(1, 'rgba(255,190,90,0)');
      ctx.fillStyle = alone; ctx.fillRect(0, 0, Wc, Hc);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      // cielo
      for (const s of cielo) scrivi(s.ch, s.c, s.r, s.col, lim(.18 + .22 * Math.sin(tt * 1.3 + s.ph) + .3 * g * (.5 + .5 * Math.sin(tt * 3 + s.ph)), .04, 1), .8, 0);
      // albero statico (spento + acceso che si dissolve)
      ctx.globalAlpha = 1; ctx.drawImage(statA, 0, 0, Wc, Hc);
      if (g > .01) { ctx.globalAlpha = g; ctx.drawImage(statB, 0, 0, Wc, Hc); ctx.globalAlpha = 1; }
      // palline
      for (const p of palle) {
        const L = lim((g - (1 - p.r / ROWS) * .55) / .4, 0, 1), col = mixa(p.col, [255, 255, 255], .4 * L);
        scrivi(p.ch, p.c, p.r, col, .85 + .15 * L, 1, 12 * L);
      }
      // luci
      for (const l of luci) {
        const L = lim((g - (1 - l.r / ROWS) * .55) / .4, 0, 1);
        const spenta = .28 + .17 * Math.sin(tt * 1.7 + l.ph), accesa = .82 + .18 * Math.sin(tt * 6 + l.ph * 2);
        scrivi(l.ch, l.c, l.r, mixa(l.col, [255, 255, 255], .25 * L), spenta * (1 - L) + accesa * L, 1, 16 * L);
      }
      // stella
      const Ls = lim((g - .5) / .4, 0, 1), puls = 1 + .14 * Ls * Math.sin(tt * 4);
      for (const s of stella) scrivi(s.ch, s.c, s.r, mixa([255, 214, 90], [255, 250, 210], .6 * Ls), .75 + .25 * Ls, (s.centro ? 1.25 : 1) * puls, 26 * Ls);
      // neve che cade
      if (!riduciMovimento) for (const f of fiocchi) {
        f.y += f.v * dt / Hc; if (f.y > 1) { f.y = -.02; f.x = rnd(); }
        ctx.globalAlpha = .55; ctx.fillStyle = 'rgb(235,242,255)'; ctx.font = `${(fs * .8).toFixed(1)}px ${MONO}`;
        ctx.fillText(f.ch, f.x * Wc + Math.sin(tt * .9 + f.sw) * 8, f.y * Hc);
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    }

    /* ---------- tocco ---------- */
    const premi = e => { e.preventDefault(); tiene = true; try { cv.setPointerCapture(e.pointerId); } catch (err) { /* ignora */ } };
    const lascia = () => { tiene = false; };
    cv.addEventListener('pointerdown', premi); cv.addEventListener('pointerup', lascia); cv.addEventListener('pointercancel', lascia);
    cv.addEventListener('contextmenu', e => e.preventDefault());
    inPulizia(() => { vivo = false; cancelAnimationFrame(raf); if (ro) ro.disconnect(); });

    function avvia() {
      if (!vivo) return;
      if (!layout()) { requestAnimationFrame(avvia); return; }
      if (window.ResizeObserver) { ro = new ResizeObserver(() => { if (box.clientWidth && Math.abs(box.clientWidth - Wc) > 1) layout(); }); ro.observe(box); }
      ultimo = performance.now(); raf = requestAnimationFrame(frame);
    }
    requestAnimationFrame(avvia);

    return el('div', {}, box, el('p', { class: 'gioco-info', testo: cfg.suggerimento || "Tieni premuto sull'albero ✨" }), cfg.scritta ? el('p', { class: 'albero-scritta', testo: cfg.scritta }) : null);
  }

  /* ------------------------------------------------------- FOTO IN ASCII ART */
  // Trasforma una FOTO in ASCII art colorata su fondo nero (i caratteri più "pieni" dove la foto è più chiara,
  // con i colori veri della foto). Tieni premuto: i punti più luminosi e colorati (le luci!) si accendono
  // dal basso verso l'alto e tutta l'immagine si illumina. Funziona meglio con foto di un albero acceso su sfondo scuro.
  // Facoltativi: colonne (dettaglio, default 60), soglia (quanto scuro diventa nero, default .09), luci (true/false),
  // sfondo (0 = sfondo spento, 1 = come nella foto; default .1: il programma mette in risalto da solo l'albero).
  function asciiDaFoto(cfg, img) {
    const COLS = cfg.colonne || 60, ASPETTO = 1.85;            // altezza/larghezza di una cella
    const ROWS = Math.max(12, Math.round(COLS * img.naturalHeight / img.naturalWidth / ASPETTO));
    const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, "Courier New", monospace';
    const RAMPA = ' .:;irsXA253hMHGS#9B&@';
    const lim = (v, a, b) => Math.max(a, Math.min(b, v));
    const mixa = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
    const rgb = c => `rgb(${c[0]},${c[1]},${c[2]})`;

    /* ---------- lettura della foto: riduzione a COLS x ROWS ---------- */
    let sorg = img, sw = img.naturalWidth, sh = img.naturalHeight;
    while (sw > COLS * 3) {                                     // si dimezza a gradini: la media dei pixel resta fedele
      const w = Math.max(COLS, Math.round(sw / 2)), h = Math.max(ROWS, Math.round(sh / 2));
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(sorg, 0, 0, w, h);
      sorg = c; sw = w; sh = h;
    }
    const pic = document.createElement('canvas'); pic.width = COLS; pic.height = ROWS;
    const px0 = pic.getContext('2d', { willReadFrequently: true }); px0.imageSmoothingQuality = 'high'; px0.drawImage(sorg, 0, 0, COLS, ROWS);
    const dati = px0.getImageData(0, 0, COLS, ROWS).data;
    // colore "vivo" di ogni cella: tra i 9 pixel che la compongono si prende il più saturo e luminoso (la media di puntini
    // di colori diversi verrebbe un marroncino spento)
    const big = document.createElement('canvas'); big.width = COLS * 3; big.height = ROWS * 3;
    const bx0 = big.getContext('2d', { willReadFrequently: true }); bx0.imageSmoothingQuality = 'high'; bx0.drawImage(sorg, 0, 0, COLS * 3, ROWS * 3);
    const dbig = bx0.getImageData(0, 0, COLS * 3, ROWS * 3).data;
    const vivido = (r, c) => {
      let mig = null, ms = -1;
      for (let dr = 0; dr < 3; dr++) for (let dc = 0; dc < 3; dc++) {
        const k = ((r * 3 + dr) * COLS * 3 + c * 3 + dc) * 4, R = dbig[k], G = dbig[k + 1], B = dbig[k + 2], mx = Math.max(R, G, B), mn = Math.min(R, G, B);
        const sc = (mx ? (mx - mn) / mx : 0) * (mx / 255) + (mx / 255) * .3;
        if (sc > ms) { ms = sc; mig = [R, G, B]; }
      }
      return mig;
    };

    const L = new Float32Array(COLS * ROWS), S = new Float32Array(COLS * ROWS);
    for (let i = 0; i < COLS * ROWS; i++) {
      const r = dati[i * 4], g = dati[i * 4 + 1], b = dati[i * 4 + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b);
      L[i] = (.299 * r + .587 * g + .114 * b) / 255; S[i] = mx ? (mx - mn) / mx : 0;
    }
    const ord = Array.from(L).sort((a, b) => a - b), lo = ord[Math.floor(ord.length * .04)], hi = ord[Math.floor(ord.length * .995)];
    const soglia = cfg.soglia != null ? cfg.soglia : .09;

    // "Soggetto": dove la foto ha tanti dettagli (puntini, luci, rami) e non sfondi lisci. Lo sfondo viene spento (o attenuato).
    const sfondo = cfg.sfondo != null ? cfg.sfondo : .1;      // 0 = sfondo nero, 1 = sfondo come nella foto
    const dist = (i, j) => Math.abs(dati[i * 4] - dati[j * 4]) + Math.abs(dati[i * 4 + 1] - dati[j * 4 + 1]) + Math.abs(dati[i * 4 + 2] - dati[j * 4 + 2]);
    let att = new Float32Array(COLS * ROWS);
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const i = r * COLS + c; let t = 0, n = 0;
      if (c > 0) { t += dist(i, i - 1); n++; } if (c < COLS - 1) { t += dist(i, i + 1); n++; }
      if (r > 0) { t += dist(i, i - COLS); n++; } if (r < ROWS - 1) { t += dist(i, i + COLS); n++; }
      att[i] = t / n / 765;
    }
    for (let giro = 0; giro < 2; giro++) {                      // sfocatura a scatola (raggio 2, due volte)
      const tmp = new Float32Array(COLS * ROWS);
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
        let t = 0, n = 0;
        for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) { const rr = r + dr, cc = c + dc; if (rr >= 0 && rr < ROWS && cc >= 0 && cc < COLS) { t += att[rr * COLS + cc]; n++; } }
        tmp[r * COLS + c] = t / n;
      }
      att = tmp;
    }
    const ordA = Array.from(att).sort((a, b) => a - b), pA = ordA[Math.floor(ordA.length * .9)] || 1;
    const maschera = i => { const t = lim((att[i] / pA - .3) / .35, 0, 1); return sfondo + (1 - sfondo) * t * t * (3 - 2 * t); };

    const celle = [], candLuci = [];
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const i = r * COLS + c, l = Math.pow(lim((L[i] - lo) / ((hi - lo) || 1), 0, 1), .85) * maschera(i);
      if (l < soglia) continue;
      // colore: tinta della foto, saturazione un po' più viva, luminosità legata alla chiarezza
      const [R, G, B] = vivido(r, c), mx = Math.max(R, G, B) || 1, satV = (mx - Math.min(R, G, B)) / mx;
      const sat = Math.min(1, satV * 1.6), v = .18 + .82 * Math.pow(l, .5);
      const k = [R / mx, G / mx, B / mx].map(t => 1 - sat * (1 - t));   // tinta alla massima luminosità, poi la si scala
      const col = k.map(t => Math.round(255 * lim(t * v, 0, 1)));
      const ch = RAMPA[Math.min(RAMPA.length - 1, Math.max(1, Math.floor(l * RAMPA.length)))];
      const cella = { r, c, ch, col, l, sat: satV };
      celle.push(cella);
      if (cfg.luci !== false && l > .6 && (satV > .35 || l > .9)) candLuci.push(cella);
    }
    // le luci: massimi locali tra i punti luminosi (per non accendere intere macchie), al massimo 380
    const mappa = new Map(celle.map(o => [o.r * COLS + o.c, o]));
    const luci = [];
    candLuci.filter(o => { for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { const v = mappa.get((o.r + dr) * COLS + o.c + dc); if (v && v !== o && v.l + v.sat * .3 > o.l + o.sat * .3 + 1e-6) return false; } return true; })
      .sort((a, b) => (b.l + b.sat * .3) - (a.l + a.sat * .3)).slice(0, 380)
      .forEach(o => { o.luce = true; luci.push({ r: o.r, c: o.c, ch: o.l > .9 ? '@' : '*', col: mixa(o.col, [255, 255, 255], .15), ph: Math.random() * 6.283 }); });
    const statiche = celle.filter(o => !o.luce);
    // baricentro delle luci (o dell'immagine): lì si forma l'alone
    let bx = COLS / 2, by = ROWS / 2;
    if (luci.length) { bx = luci.reduce((s, l) => s + l.c, 0) / luci.length; by = luci.reduce((s, l) => s + l.r, 0) / luci.length; }

    /* ---------- disegno ---------- */
    const cv = el('canvas', { class: 'albero-canvas' });
    const ctx = cv.getContext('2d');
    const box = el('div', { class: 'albero-box' }, cv);
    let dpr = 1, Wc = 0, Hc = 0, cw = 0, chh = 0, fs = 0, statA = null, statB = null;
    let g = 0, tiene = false, vivo = true, raf = 0, ultimo = 0, tt = 0, ro = null;
    const px = c => (c + .5) * cw, py = r => (r + .5) * chh;

    function preparaStatico(acceso) {
      const c = document.createElement('canvas'); c.width = Math.round(Wc * dpr); c.height = Math.round(Hc * dpr);
      const x = c.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0);
      x.font = `bold ${fs.toFixed(2)}px ${MONO}`; x.textAlign = 'center'; x.textBaseline = 'middle';
      for (const o of statiche) {
        const col = acceso ? o.col.map(t => Math.min(255, Math.round(t * 1.28 + 14 * o.l))) : o.col.map(t => Math.round(t * .72));
        x.fillStyle = rgb(col); x.fillText(o.ch, px(o.c), py(o.r));
      }
      return c;
    }
    function layout() {
      const W = box.clientWidth; if (!W) return false;
      dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      const pr = document.createElement('canvas').getContext('2d'); pr.font = `100px ${MONO}`;
      const rapporto = (pr.measureText('M').width / 100) || .6;
      cw = W / COLS; fs = cw / rapporto * 1.02; chh = cw * ASPETTO; Wc = W; Hc = Math.round(chh * ROWS);
      cv.width = Math.round(Wc * dpr); cv.height = Math.round(Hc * dpr); cv.style.height = Hc + 'px';
      statA = preparaStatico(false); statB = preparaStatico(true);
      return true;
    }
    function scrivi(ch, c, r, col, alpha, scala, bagliore) {
      ctx.globalAlpha = alpha; ctx.fillStyle = rgb(col);
      ctx.font = `bold ${(fs * scala).toFixed(2)}px ${MONO}`;
      if (bagliore) { ctx.shadowColor = rgb(col); ctx.shadowBlur = bagliore * dpr; }
      ctx.fillText(ch, px(c), py(r));
      if (bagliore) ctx.shadowBlur = 0;
    }
    function frame(now) {
      if (!vivo) return;
      const dt = Math.min(.05, Math.max(0, (now - ultimo) / 1000)); ultimo = now; tt += dt;
      g += ((tiene ? 1 : 0) - g) * (1 - Math.exp(-dt * (tiene ? 1.8 : 2.4)));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, Wc, Hc);
      const alone = ctx.createRadialGradient(px(bx), py(by), 0, px(bx), py(by), Wc * .8);
      alone.addColorStop(0, `rgba(255,190,90,${.03 + .2 * g})`); alone.addColorStop(1, 'rgba(255,190,90,0)');
      ctx.fillStyle = alone; ctx.fillRect(0, 0, Wc, Hc);
      ctx.globalAlpha = 1; ctx.drawImage(statA, 0, 0, Wc, Hc);
      if (g > .01) { ctx.globalAlpha = g; ctx.drawImage(statB, 0, 0, Wc, Hc); ctx.globalAlpha = 1; }
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (const l of luci) {
        const Lv = lim((g - (1 - l.r / ROWS) * .55) / .4, 0, 1);          // l'onda di accensione parte dal basso
        const spenta = .3 + .18 * Math.sin(tt * 1.7 + l.ph), accesa = .85 + .15 * Math.sin(tt * 6 + l.ph * 2);
        scrivi(l.ch, l.c, l.r, mixa(l.col, [255, 255, 255], .3 * Lv), spenta * (1 - Lv) + accesa * Lv, 1, 14 * Lv);
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    }

    const premi = e => { e.preventDefault(); tiene = true; try { cv.setPointerCapture(e.pointerId); } catch (err) { /* ignora */ } };
    const lascia = () => { tiene = false; };
    cv.addEventListener('pointerdown', premi); cv.addEventListener('pointerup', lascia); cv.addEventListener('pointercancel', lascia);
    cv.addEventListener('contextmenu', e => e.preventDefault());
    inPulizia(() => { vivo = false; cancelAnimationFrame(raf); if (ro) ro.disconnect(); });
    function avvia() {
      if (!vivo) return;
      if (!layout()) { requestAnimationFrame(avvia); return; }
      if (window.ResizeObserver) { ro = new ResizeObserver(() => { if (box.clientWidth && Math.abs(box.clientWidth - Wc) > 1) layout(); }); ro.observe(box); }
      ultimo = performance.now(); raf = requestAnimationFrame(frame);
    }
    requestAnimationFrame(avvia);
    return el('div', {}, box, el('p', { class: 'gioco-info', testo: cfg.suggerimento || "Tieni premuto sull'immagine ✨" }), cfg.scritta ? el('p', { class: 'albero-scritta', testo: cfg.scritta }) : null);
  }

  /* ------------------------------------------------------- ALBERO 3D CHE GIRA */
  // Un modello 3D (nuvola di punti ricavata da un file STL con strumenti/stl-a-punti.py) disegnato in tempo reale in ASCII art,
  // con luci colorate sulla superficie e la stella in cima. Fermo è spento e immobile; tenendo premuto si illumina (le luci si
  // accendono dal basso verso l'alto) e gira. Trascinando il dito lo si gira a mano. Il bottone salva l'albero acceso come
  // immagine a misura di schermo di iPhone, da usare come sfondo.
  function alberoGira(cfg, buf) {
    const COLS = cfg.colonne || 60, ROWS = cfg.righe || 52, ASPETTO = 1.85, ANG0 = cfg.angolo != null ? cfg.angolo : .45;
    const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, "Courier New", monospace';
    const RAMPA = ' .:;irsXA253hMHGS#9B&@';
    const LUCI = [[255, 226, 110], [255, 90, 90], [100, 225, 255], [255, 120, 225], [255, 255, 255], [255, 170, 60]];
    const lim = (v, a, b) => Math.max(a, Math.min(b, v));
    const mixa = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
    const rgb = c => `rgb(${c[0]},${c[1]},${c[2]})`;

    /* ---------- dati ---------- */
    const N = new DataView(buf).getUint32(0, true);
    const P = new Int16Array(buf, 4, N * 3), Nr = new Int8Array(buf, 4 + N * 6, N * 3), E = new Uint8Array(buf, 4 + N * 9, N);
    const U = new Float32Array(N), V = new Float32Array(N), Z = new Float32Array(N), NU = new Float32Array(N), NV = new Float32Array(N), NZ = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      U[i] = P[i * 3] / 16384; V[i] = P[i * 3 + 1] / 16384; Z[i] = P[i * 3 + 2] / 16384;
      NU[i] = Nr[i * 3] / 127; NV[i] = Nr[i * 3 + 1] / 127; NZ[i] = Nr[i * 3 + 2] / 127;
    }
    const FASE = Float32Array.from({ length: N }, () => Math.random() * 6.283);
    const LX = -.35, LY = .55, LZ = .76, LL = Math.hypot(LX, LY, LZ);
    const TILT = .3, cF = Math.cos(TILT), sF = Math.sin(TILT);
    const zb = new Float32Array(COLS * ROWS), idc = new Int32Array(COLS * ROWS);
    const NB_H = 12, NB_K = 24, gruppi = Array.from({ length: NB_H * NB_K }, () => []);
    // neve piccina: compare e scende solo mentre si tocca l'albero (da fermo l'immagine resta pulita, buona come sfondo).
    // Si attiva col bottone "Aggiungi la neve" (oppure con neve: true nella casella); la scelta resta salvata sul telefono.
    const CH_NEVE = 'calendario-avvento:albero:neve';
    let neveOn = !!cfg.neve;
    if (!neveOn) { try { neveOn = localStorage.getItem(CH_NEVE) === '1'; } catch (e) { /* ignora */ } }
    const NEVE = Array.from({ length: cfg.numeroFiocchi || 110 }, () => ({ x: Math.random(), y: Math.random(), v: .03 + Math.random() * .07, sw: Math.random() * 6.283, ch: Math.random() < .3 ? ',' : '.', sz: .7 + Math.random() * .7, fronte: Math.random() < .4 }));

    /* ---------- disegno ---------- */
    const cv = el('canvas', { class: 'albero-canvas' });
    const box = el('div', { class: 'albero-box' }, cv);
    // "v" contiene la misura del canvas su cui si sta disegnando (lo schermo oppure l'immagine da salvare)
    let v = { ctx: cv.getContext('2d'), W: 0, H: 0, ox: 0, oy: 0, cw: 0, chh: 0, fs: 0, K: 1, dpr: 1 };
    let g = 0, tiene = false, vivo = true, raf = 0, ultimo = 0, tt = 0, ro = null, ang = ANG0, ultimoX = 0, vel = 0;

    function layout() {
      const W = box.clientWidth; if (!W) return false;
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      const pr = document.createElement('canvas').getContext('2d'); pr.font = `100px ${MONO}`;
      const rapporto = (pr.measureText('M').width / 100) || .6;
      const cw = W / COLS, chh = cw * ASPETTO, H = Math.round(chh * ROWS);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.height = H + 'px';
      v = { ctx: cv.getContext('2d'), W, H, ox: 0, oy: 0, cw, chh, fs: cw / rapporto * 1.02, K: H * .94 / (2 * (cF + .69 * sF)), dpr };
      return true;
    }
    function scrivi(ch, c, r, col, alpha, scala, bagliore) {
      const { ctx, cw, chh, fs, dpr, ox, oy } = v;
      ctx.globalAlpha = alpha; ctx.fillStyle = rgb(col);
      ctx.font = `bold ${(fs * scala).toFixed(2)}px ${MONO}`;
      if (bagliore) { ctx.shadowColor = rgb(col); ctx.shadowBlur = bagliore * dpr; }
      ctx.fillText(ch, ox + (c + .5) * cw, oy + (r + .5) * chh);
      if (bagliore) ctx.shadowBlur = 0;
    }

    // Disegna l'albero con angolo "a", accensione "gg" (0-1) e tempo "t" sul canvas descritto da v
    function disegnaScena(a, gg, t) {
      const { ctx, W, H, ox, oy, cw, chh, fs, K, dpr } = v;
      const cA = Math.cos(a), sA = Math.sin(a), kc = K / cw, kr = K / chh, c0 = COLS / 2, r0 = ROWS / 2;
      zb.fill(1e9); idc.fill(-1);
      for (let i = 0; i < N; i++) {                              // ruota e proietta ogni punto, tiene il più vicino per ogni cella
        const xr = U[i] * cA - V[i] * sA, yr = U[i] * sA + V[i] * cA;
        const sy = Z[i] * cF + yr * sF, d = yr * cF - Z[i] * sF - (E[i] >= 2 ? .05 : 0);
        const col = Math.floor(c0 + xr * kc), row = Math.floor(r0 - sy * kr);
        if (col < 0 || col >= COLS || row < 0 || row >= ROWS) continue;
        const cell = row * COLS + col;
        if (d < zb[cell]) { zb[cell] = d; idc[cell] = i; }
      }
      const gx = ox + COLS * cw / 2, gy = oy + ROWS * chh / 2;
      const alone = ctx.createRadialGradient(gx, gy, 0, gx, gy, COLS * cw * .85);
      alone.addColorStop(0, `rgba(255,190,90,${.03 + .2 * gg})`); alone.addColorStop(1, 'rgba(255,190,90,0)');
      ctx.globalAlpha = 1; ctx.fillStyle = alone; ctx.fillRect(0, 0, W, H);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';

      const fiocchi = fronte => {
        if (!neveOn || gg < .02) return;
        ctx.font = `${fs.toFixed(2)}px ${MONO}`; ctx.fillStyle = 'rgb(232,240,255)';
        for (const f of NEVE) {
          if (f.fronte !== fronte) continue;
          ctx.globalAlpha = lim((fronte ? .6 : .4) * Math.min(1, gg * 1.6), 0, 1);
          ctx.font = `${(fs * f.sz).toFixed(2)}px ${MONO}`;
          ctx.fillText(f.ch, f.x * W + (riduciMovimento ? 0 : Math.sin(t * .9 + f.sw) * 7 * (W / 400)), f.y * H);
        }
        ctx.globalAlpha = 1;
      };
      fiocchi(false);                                             // fiocchi dietro l'albero
      const luci = [];
      for (const gr of gruppi) gr.length = 0;
      for (let cell = 0; cell < COLS * ROWS; cell++) {
        const i = idc[cell]; if (i < 0) continue;
        const r = Math.floor(cell / COLS), c = cell - r * COLS;
        const nxr = NU[i] * cA - NV[i] * sA, nyr = NU[i] * sA + NV[i] * cA;
        const nsy = NZ[i] * cF + nyr * sF, nz = -(nyr * cF - NZ[i] * sF);
        const s = Math.abs(nxr * LX + nsy * LY + nz * LZ) / LL;     // luce da due lati: la superficie è un nastro sottile
        const fog = lim(1 - (zb[cell] + 1) * .2, .55, 1);           // più lontano = più scuro
        const e = E[i], h = (Z[i] + 1) / 2;
        if (e >= 2) { luci.push({ c, r, i, e, h }); continue; }
        const k = (.2 + .8 * Math.pow(s, .8)) * fog;
        if (e === 1) {                                              // stella dorata
          const ch = RAMPA[Math.max(1, Math.min(RAMPA.length - 1, Math.floor(k * RAMPA.length)))];
          scrivi(ch, c, r, mixa([255, 205, 70], [255, 250, 215], .5 * s + .4 * gg), .8 + .2 * gg, 1, 26 * Math.max(0, gg - .45) / .55);
        } else gruppi[Math.min(NB_H - 1, Math.floor(h * NB_H)) * NB_K + Math.min(NB_K - 1, Math.floor(k * NB_K))].push(c, r);
      }
      // il nastro verde si disegna a gruppi dello stesso colore (molto più veloce che una cella alla volta)
      ctx.globalAlpha = 1; ctx.font = `bold ${fs.toFixed(2)}px ${MONO}`;
      for (let key = 0; key < gruppi.length; key++) {
        const gr = gruppi[key]; if (!gr.length) continue;
        const hb = Math.floor(key / NB_K), kb = key % NB_K, h = (hb + .5) / NB_H, k = (kb + .5) / NB_K;
        const base = mixa([18, 105, 52], [90, 205, 120], h), calda = mixa(base, [255, 215, 120], .3 * gg);
        ctx.fillStyle = rgb(calda.map(q => Math.min(255, Math.round(q * k * (1.05 + .35 * gg)))));
        const ch = RAMPA[Math.max(1, Math.min(RAMPA.length - 1, Math.floor(k * RAMPA.length)))];
        for (let j = 0; j < gr.length; j += 2) ctx.fillText(ch, ox + (gr[j] + .5) * cw, oy + (gr[j + 1] + .5) * chh);
      }
      for (const l of luci) {                                       // lucine: si accendono dal basso verso l'alto
        const L = lim((gg - (1 - l.h) * .55) / .4, 0, 1), col = LUCI[(l.e - 2) % LUCI.length], ph = FASE[l.i];
        const spenta = .4 + .22 * Math.sin(t * 1.7 + ph), accesa = .85 + .15 * Math.sin(t * 6 + ph * 2);
        scrivi(L > .5 ? '@' : '*', l.c, l.r, mixa(col, [255, 255, 255], .3 * L), spenta * (1 - L) + accesa * L, 1, 14 * L);
      }
      fiocchi(true);                                              // fiocchi davanti all'albero
      ctx.globalAlpha = 1;
    }

    function frame(now) {
      if (!vivo) return;
      if (registrando) { ultimo = now; raf = requestAnimationFrame(frame); return; }   // durante la registrazione del video lo schermo sta fermo
      const dt = Math.min(.05, Math.max(0, (now - ultimo) / 1000)); ultimo = now; tt += dt;
      g += ((tiene ? 1 : 0) - g) * (1 - Math.exp(-dt * (tiene ? 1.8 : 2.4)));
      vel += ((tiene ? (riduciMovimento ? .5 : .9) : 0) - vel) * Math.min(1, dt * 2.5);   // gira solo mentre lo tieni premuto (più piano se il telefono ha "riduci movimento"); poi rallenta e si ferma
      ang += vel * dt;
      if (neveOn && g > .02) for (const f of NEVE) { f.y += f.v * dt * (riduciMovimento ? .6 : 1) * Math.min(1, g * 2); if (f.y > 1.02) { f.y = -.02; f.x = Math.random(); } }   // cade solo mentre si tocca
      v.ctx.setTransform(v.dpr, 0, 0, v.dpr, 0, 0);
      v.ctx.globalAlpha = 1; v.ctx.fillStyle = '#000'; v.ctx.fillRect(0, 0, v.W, v.H);
      disegnaScena(ang, g, tt);
      raf = requestAnimationFrame(frame);
    }

    /* ---------- salva come sfondo: immagine 1170x2532 (iPhone), albero acceso ---------- */
    const uscita = el('div', { style: 'text-align:center;margin-top:10px' });
    function salvaSfondo() {
      const W = 1170, H = 2532, c = document.createElement('canvas'); c.width = W; c.height = H;
      const cwE = W / COLS, chhE = cwE * ASPETTO, rapp = v.fs / v.cw;       // stesso rapporto carattere/cella dello schermo
      const salvato = v;
      v = { ctx: c.getContext('2d'), W, H, ox: 0, oy: (H - chhE * ROWS) / 2 + H * .04, cw: cwE, chh: chhE, fs: cwE * rapp, K: chhE * ROWS * .94 / (2 * (cF + .69 * sF)), dpr: 1 };
      v.ctx.fillStyle = '#000'; v.ctx.fillRect(0, 0, W, H);
      try { disegnaScena(ang, 1, tt); } finally { v = salvato; }
      c.toBlob(async blob => {
        if (!blob) return;
        const file = new File([blob], 'albero-sfondo.png', { type: 'image/png' });
        try {
          if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'Albero di Natale' }); return; }
        } catch (err) { if (err && err.name === 'AbortError') return; }
        const img = el('img', { src: URL.createObjectURL(blob), alt: 'Sfondo albero', style: 'max-width:60%;border-radius:10px;border:2px solid var(--oro)' });
        uscita.replaceChildren(img, el('p', { class: 'gioco-info', testo: 'Tieni premuto sull\'immagine e scegli «Aggiungi a Foto», poi imposta come sfondo.' }));
      }, 'image/png');
    }

    /* ---------- video per lo sfondo animato (Live Photo): 3 secondi in cui l'albero fa un giro completo (360°), acceso e con la neve ---------- */
    // Una pagina web non può creare un Live Photo vero: registra il video, che poi si converte in Live Photo con un'app.
    // La clip fa esattamente un giro completo e finisce quando il giro è completo, con l'albero acceso nella stessa posizione di partenza.
    let registrando = false;
    const ease = x => .5 - .5 * Math.cos(Math.PI * lim(x, 0, 1));
    async function creaVideo() {
      if (registrando) return;
      const msg = testo => uscita.replaceChildren(el('p', { class: 'gioco-info', testo }));
      if (typeof MediaRecorder === 'undefined' || !HTMLCanvasElement.prototype.captureStream) { msg('Questo browser non riesce a registrare il video.'); return; }
      const W = 1170, H = 2532, FPS = 30, DUR = 3;                       // risoluzione piena dello schermo dell'iPhone
      const c = document.createElement('canvas'); c.width = W; c.height = H;
      const mela = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Apple/.test(navigator.vendor || '') && !/Chrome|Edg/.test(navigator.userAgent));   // iPhone/Safari: serve l'mp4 (H.264)
      const elenco = mela ? ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm'] : ['video/webm;codecs=vp8', 'video/webm', 'video/mp4'];
      const tipo = elenco.find(t => MediaRecorder.isTypeSupported(t)) || '';
      const rec = new MediaRecorder(c.captureStream(FPS), tipo ? { mimeType: tipo, videoBitsPerSecond: 40e6 } : { videoBitsPerSecond: 40e6 });   // bitrate molto alto: l'ASCII art ha tanti dettagli fini
      const pezzi = []; rec.ondataavailable = e => { if (e.data && e.data.size) pezzi.push(e.data); };
      const finito = new Promise(res => { rec.onstop = res; });
      const cwE = W / COLS, chhE = cwE * ASPETTO, salvato = v;
      const misura = { ctx: c.getContext('2d'), W, H, ox: 0, oy: (H - chhE * ROWS) / 2 + H * .04, cw: cwE, chh: chhE, fs: cwE * (v.fs / v.cw), K: chhE * ROWS * .94 / (2 * (cF + .69 * sF)), dpr: 1 };
      let tPrec = 0; registrando = true; v = misura; bVideo.disabled = true;
      try {
        rec.start();
        // Il tempo del video segue il numero del fotogramma (non l'orologio): il giro è sempre completo, anche se il telefono è lento
        // e ci mette più di 3 secondi a registrarlo (in quel caso il video dura un po' di più, ma il giro finisce comunque dove deve).
        const N_FR = FPS * DUR, t0 = performance.now();
        for (let k = 0; k <= N_FR; k++) {
          const t = k / FPS;
          const gv = .3 + .7 * ease(t / .6);                                   // si accende nei primi 0,6 s e resta acceso fino alla fine
          const av = ANG0 + 2 * Math.PI * (t / DUR);                           // esattamente un giro completo a velocità costante: l'ultimo fotogramma ha la stessa posizione del primo
          if (neveOn) for (const f of NEVE) { f.y += f.v * (1 / FPS) * Math.min(1, gv * 2); if (f.y > 1.02) { f.y = -.02; f.x = Math.random(); } }
          const x = misura.ctx; x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
          disegnaScena(av, gv, tt + t);
          if (k % 5 === 0) msg(`Registro il video… ${Math.round(k / N_FR * 100)}%`);
          const attesa = t0 + (k + 1) * 1000 / FPS - performance.now();       // un fotogramma ogni 1/30 di secondo (o più piano se il telefono non ce la fa)
          await new Promise(r => setTimeout(r, Math.max(4, attesa)));
        }
        console.debug('[albero] video: fotogrammi', N_FR + 1, 'in', Math.round(performance.now() - t0), 'ms');
        await new Promise(r => setTimeout(r, 150));                          // lascia entrare l'ultimo fotogramma
        rec.stop(); await finito;
      } catch (err) { msg('Non sono riuscito a registrare il video.'); return; }
      finally { v = salvato; registrando = false; bVideo.disabled = false; }
      const blob = new Blob(pezzi, { type: tipo ? tipo.split(';')[0] : 'video/mp4' });
      const ext = blob.type.includes('webm') ? 'webm' : 'mp4';
      const file = new File([blob], `albero-sfondo-animato.${ext}`, { type: blob.type });
      const anteprima = el('video', { src: URL.createObjectURL(blob), autoplay: '', loop: '', muted: '', playsinline: '', controls: '', style: 'max-width:55%;border-radius:10px;border:2px solid var(--oro)' });
      anteprima.muted = true;
      const salva = el('button', { class: 'bottone', type: 'button', testo: '⬇️ Salva il video', onclick: async () => {
        try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'Albero di Natale' }); return; } } catch (err) { if (err && err.name === 'AbortError') return; }
        const a = el('a', { href: URL.createObjectURL(blob), download: file.name }); document.body.append(a); a.click(); a.remove();
      } });
      const passi = el('ol', { style: 'text-align:left;margin:10px auto 0;max-width:30rem;font-size:.92rem;line-height:1.45' },
        el('li', { testo: 'Premi «Salva il video» e scegli «Salva video»: finisce in Foto.' }),
        el('li', { testo: 'Con un\'app che trasforma i video in Live Photo (ce ne sono varie nell\'App Store) convertilo in Live Photo, scegliendo come foto di copertina l\'ultimo fotogramma (albero fermo e acceso).' }),
        el('li', { testo: 'Impostazioni › Sfondo › Aggiungi nuovo sfondo › Foto, scegli il Live Photo e lascia attivo «Live Photo». Poi tieni premuto sulla schermata di blocco: l\'albero fa un giro completo e nevica.' }));
      uscita.replaceChildren(anteprima, el('div', { style: 'margin-top:8px' }, salva), passi);
    }

    /* ---------- tocco: premi per accendere e far girare, trascina per girare a mano ---------- */
    const premi = e => { e.preventDefault(); tiene = true; ultimoX = e.clientX; try { cv.setPointerCapture(e.pointerId); } catch (err) { /* ignora */ } };
    const muovi = e => { if (tiene) { ang += (e.clientX - ultimoX) * .012; ultimoX = e.clientX; } };
    const lascia = () => { tiene = false; };
    cv.addEventListener('pointerdown', premi); cv.addEventListener('pointermove', muovi);
    cv.addEventListener('pointerup', lascia); cv.addEventListener('pointercancel', lascia);
    cv.addEventListener('contextmenu', e => e.preventDefault());
    inPulizia(() => { vivo = false; cancelAnimationFrame(raf); if (ro) ro.disconnect(); });
    function avvia() {
      if (!vivo) return;
      if (!layout()) { requestAnimationFrame(avvia); return; }
      if (window.ResizeObserver) { ro = new ResizeObserver(() => { if (box.clientWidth && Math.abs(box.clientWidth - v.W) > 1) layout(); }); ro.observe(box); }
      ultimo = performance.now(); raf = requestAnimationFrame(frame);
    }
    requestAnimationFrame(avvia);
    const bottone = el('button', { class: 'bottone secondario', type: 'button', testo: '📱 Salva come sfondo', onclick: salvaSfondo });
    const bVideo = el('button', { class: 'bottone secondario', type: 'button', testo: '🎬 Crea il video per lo sfondo animato', onclick: creaVideo });
    // Live Photo vero (prova): coppia JPG + MOV già pronta in media/live/. Si condividono insieme i due file: se Foto li riconosce
    // come coppia, si salvano come Live Photo. Se la coppia non c'è sul sito, il bottoncino non compare.
    const baseLive = cfg.livePhoto || 'media/live/albero-live';
    const bLive = el('button', { class: 'bottone secondario piccolo', type: 'button', testo: '🍎 Prova: salva come Live Photo' });
    bLive.hidden = true;
    fetch(baseLive + '.mov', { method: 'HEAD' }).then(r => { if (r.ok && vivo) bLive.hidden = false; }).catch(() => { /* niente coppia: nessun bottone */ });
    bLive.addEventListener('click', async () => {
      bLive.disabled = true;
      try {
        const [foto, filmato] = await Promise.all([fetch(baseLive + '.jpg').then(r => r.blob()), fetch(baseLive + '.mov').then(r => r.blob())]);
        const files = [new File([foto], 'albero-live.jpg', { type: 'image/jpeg' }), new File([filmato], 'albero-live.mov', { type: 'video/quicktime' })];
        if (navigator.canShare && navigator.canShare({ files })) {
          try { await navigator.share({ files, title: 'Albero di Natale (Live Photo)' }); uscita.replaceChildren(el('p', { class: 'gioco-info', testo: 'Scegli «Salva 2 elementi». Se in Foto compaiono una foto e un video separati e non un Live Photo, usa «Crea il video per lo sfondo animato» qui sopra.' })); return; }
          catch (err) { if (err && err.name === 'AbortError') return; }
        }
        const link = (b, nome) => el('a', { href: URL.createObjectURL(b), download: nome, class: 'bottone secondario piccolo', style: 'margin:4px;display:inline-block' }, nome);
        uscita.replaceChildren(el('p', { class: 'gioco-info', testo: 'Scarica entrambi i file e salvali insieme in Foto:' }), link(files[0], 'albero-live.jpg'), link(files[1], 'albero-live.mov'));
      } catch (err) { uscita.replaceChildren(el('p', { class: 'gioco-info', testo: 'Non riesco a scaricare il Live Photo: usa «Crea il video per lo sfondo animato».' })); }
      finally { bLive.disabled = false; }
    });
    const bNeve = el('button', { class: 'bottone secondario', type: 'button' });
    const testoNeve = () => { bNeve.textContent = neveOn ? '❄️ Togli la neve' : '❄️ Aggiungi la neve'; };
    bNeve.addEventListener('click', () => { neveOn = !neveOn; try { localStorage.setItem(CH_NEVE, neveOn ? '1' : '0'); } catch (e) { /* ignora */ } testoNeve(); });
    testoNeve();
    return el('div', {}, box, el('p', { class: 'gioco-info', testo: cfg.suggerimento || 'Tieni premuto: si accende e gira ✨ (trascina per girarlo a mano)' }),
      el('div', { style: 'text-align:center;display:flex;gap:8px;justify-content:center;flex-wrap:wrap' }, bNeve, bottone, bVideo), el('div', { style: 'text-align:center;margin-top:6px' }, bLive), uscita, cfg.scritta ? el('p', { class: 'albero-scritta', testo: cfg.scritta }) : null);
  }

  // Carica la foto e la mostra in ASCII; se manca usa "ripiego" (o un avviso)
  function conFoto(cfg, percorso, ripiego) {
    const cont = el('div', {}, el('p', { class: 'gioco-info', testo: "Carico l'immagine…" }));
    const img = new Image();
    img.onload = () => { if (cont.isConnected) cont.replaceChildren(asciiDaFoto(cfg, img)); };
    img.onerror = () => { if (cont.isConnected) cont.replaceChildren(ripiego ? ripiego(cfg) : el('p', { class: 'gioco-info', testo: 'Immagine non trovata: ' + percorso })); };
    img.src = percorso;
    return cont;
  }
  // Albero: il modello 3D media/albero3d.bin che gira; se manca, la foto media/albero.jpg in ASCII; se manca, l'albero disegnato
  const albero = cfg => {
    const cont = el('div', {}, el('p', { class: 'gioco-info', testo: "Carico l'albero…" }));
    fetch(cfg.modello || 'media/albero3d.bin').then(r => { if (!r.ok) throw new Error('manca'); return r.arrayBuffer(); })
      .then(buf => { if (cont.isConnected) cont.replaceChildren(alberoGira(cfg, buf)); })
      .catch(() => { if (cont.isConnected) cont.replaceChildren(conFoto(cfg, cfg.foto || 'media/albero.jpg', alberoDisegnato)); });
    return cont;
  };
  // Qualsiasi foto: gioco: "ascii", foto: "media/qualcosa.jpg"
  const ascii = cfg => conFoto(cfg, cfg.foto || '', null);

  /* ----------------------------------------------------------------- DISEGNETTI */
  // Piccole illustrazioni a tratto (64x64) per ingredienti e passaggi delle pagine "Come si fa".
  // Si usano per nome: disegnetto('farina'). Il colore del tratto è dato dal CSS (.dis).
  const ICONE = {
    farina: '<path d="M18 22h28l4 34H14z" fill="#f7efe0"/><path d="M18 22q14-8 28 0" fill="#f7efe0"/><path d="M24 22l-2-8M40 22l2-8M22 14q10-5 20 0"/><path d="M26 40q6-6 12 0M26 47q6-6 12 0"/>',
    burro: '<path d="M10 30l30 0 14 8-30 0z" fill="#ffe9a8"/><path d="M10 30v14l14 8V38z" fill="#ffd24a"/><path d="M24 38h30v12l-30 2z" fill="#ffe28a"/><path d="M30 44h18" />',
    zucchero: '<rect x="16" y="24" width="32" height="32" rx="6" fill="#fff"/><rect x="20" y="14" width="24" height="10" rx="3" fill="#e9d5b0"/><path d="M24 40l5-3 5 3-5 3zM34 47l5-3 5 3-5 3z"/>',
    miele: '<path d="M16 26h32v24a8 8 0 0 1-8 8H24a8 8 0 0 1-8-8z" fill="#f4b73f"/><rect x="14" y="18" width="36" height="8" rx="3" fill="#e7d3a5"/><path d="M26 38q6 5 12 0"/><path d="M46 8l8 14" stroke-width="3"/>',
    uovo: '<path d="M32 8c11 0 17 17 17 30a17 17 0 0 1-34 0C15 25 21 8 32 8z" fill="#fff6e5"/><path d="M24 38c1 6 5 9 8 9"/>',
    zenzero: '<path d="M10 42c0-7 6-9 10-7l6-9c2-3 7-2 8 2l2 6 8-2c4-1 7 4 4 7l-6 6c3 3 1 8-3 9l-12 3c-6 2-12-2-13-7z" fill="#e2b872"/><path d="M19 40l6 2M34 34l-4 6M43 46l-6-2"/>',
    cannella: '<g transform="rotate(-22 32 28)"><rect x="8" y="22" width="48" height="11" rx="5.5" fill="#b86a3b"/><circle cx="55" cy="27.5" r="3.5" fill="#e0a070"/></g><g transform="rotate(16 32 44)"><rect x="8" y="39" width="48" height="11" rx="5.5" fill="#a85d30"/><circle cx="9" cy="44.5" r="3.5" fill="#e0a070"/></g>',
    chiodi: '<g><circle cx="16" cy="14" r="5" fill="#7a4224"/><path d="M13 19l3 36 3-36z" fill="#9b5a30"/></g><g><circle cx="32" cy="10" r="5" fill="#7a4224"/><path d="M29 15l3 42 3-42z" fill="#9b5a30"/></g><g><circle cx="48" cy="14" r="5" fill="#7a4224"/><path d="M45 19l3 36 3-36z" fill="#9b5a30"/></g>',
    anice: '<polygon points="32.0,6.0 36.6,20.9 50.4,13.6 43.1,27.4 58.0,32.0 43.1,36.6 50.4,50.4 36.6,43.1 32.0,58.0 27.4,43.1 13.6,50.4 20.9,36.6 6.0,32.0 20.9,27.4 13.6,13.6 27.4,20.9" fill="#8b4a2b"/><circle cx="32" cy="32" r="5" fill="#d6a56b"/>',
    limone: '<ellipse cx="32" cy="36" rx="22" ry="16" fill="#ffe14d"/><path d="M10 36l-4-2M54 36l4-2"/><path d="M36 21c3-7 10-8 15-5-3 6-10 8-15 5z" fill="#7cc66b"/><path d="M24 32q3-4 8-4"/>',
    arancia: '<circle cx="32" cy="36" r="21" fill="#ffa63d"/><path d="M32 16c2-7 9-9 14-6-2 6-8 9-14 6z" fill="#6cc04a"/><path d="M22 30q3-6 9-6"/><circle cx="40" cy="42" r="1.5"/><circle cx="30" cy="46" r="1.5"/><circle cx="44" cy="32" r="1.5"/>',
    vino: '<path d="M28 8h8v12c0 5 7 8 7 17v18a4 4 0 0 1-4 4H25a4 4 0 0 1-4-4V37c0-9 7-12 7-17z" fill="#6b1a2e"/><rect x="27" y="6" width="10" height="7" rx="1" fill="#c9a24a"/><rect x="23" y="38" width="18" height="14" fill="#f8ecd0"/><path d="M28 45h8"/>',
    succo: '<path d="M16 14h32l-4 42H20z" fill="#c2405a"/><path d="M18 24h28" /><path d="M38 6l6 16" stroke-width="3"/><circle cx="30" cy="38" r="3" fill="#e9798f"/><circle cx="37" cy="46" r="2.5" fill="#e9798f"/>',
    cera: '<path d="M8 54c4-18 16-26 24-26s20 8 24 26z" fill="#fff3d6"/><path d="M22 42l5 3M34 36l3 6M42 46l5 2M18 50l6 0"/><path d="M30 34l2-6 3 5"/>',
    stoppino: '<path d="M32 8v40" stroke-width="3.5"/><path d="M26 14q6 4 12 0M26 22q6 4 12 0M26 30q6 4 12 0" /><circle cx="32" cy="52" r="8" fill="#bfc6cf"/><circle cx="32" cy="52" r="2.5" fill="#fff"/>',
    barattolo: '<rect x="12" y="22" width="40" height="34" rx="7" fill="#e8f4f7"/><rect x="12" y="14" width="40" height="9" rx="3" fill="#c9a24a"/><path d="M19 30v18"/>',
    profumo: '<rect x="20" y="26" width="24" height="30" rx="6" fill="#f0d9ff"/><rect x="27" y="12" width="10" height="14" rx="2" fill="#a77bd1"/><path d="M26 38h12M26 46h12"/><path d="M44 12l6-4M46 18l8 0"/>',
    colore: '<path d="M32 8c11 15 17 24 17 32a17 17 0 0 1-34 0c0-8 6-17 17-32z" fill="#e8517a"/><path d="M23 42c0 5 4 8 8 9"/>',
    termometro: '<rect x="27" y="6" width="10" height="38" rx="5" fill="#fff"/><circle cx="32" cy="50" r="9" fill="#e5484d"/><path d="M32 46V20" stroke="#e5484d" stroke-width="3"/><path d="M40 14h6M40 22h6M40 30h6"/>',
    pallina: '<rect x="26" y="4" width="12" height="8" rx="2" fill="#d4a94a"/><path d="M32 12v4"/><circle cx="32" cy="38" r="22" fill="#e5484d"/><path d="M17 32q4-11 15-12" stroke="#fff"/>',
    pennello: '<path d="M52 6l6 6-26 26-6-6z" fill="#b9854a"/><path d="M26 32l6 6c-2 9-9 15-20 15 0-11 6-17 14-21z" fill="#e5484d"/>',
    tavolozza: '<path d="M32 8C16 8 6 20 6 33c0 13 11 22 22 22 7 0 7-6 3-9-4-4 0-8 6-8h9c8 0 12-6 12-11 0-10-10-19-26-19z" fill="#f7e4c4"/><circle cx="18" cy="28" r="4" fill="#e5484d"/><circle cx="29" cy="20" r="4" fill="#f2c94c"/><circle cx="42" cy="22" r="4" fill="#4aa3df"/><circle cx="17" cy="41" r="4" fill="#5bbf6b"/>',
    spugna: '<rect x="10" y="22" width="44" height="26" rx="7" fill="#ffd54a"/><circle cx="21" cy="31" r="2.2"/><circle cx="34" cy="40" r="2.2"/><circle cx="45" cy="29" r="2.2"/><circle cx="25" cy="42" r="1.8"/>',
    nastro: '<path d="M32 28c-9-14-24-9-22 2s15 7 22-2zM32 28c9-14 24-9 22 2s-15 7-22-2z" fill="#e5484d"/><circle cx="32" cy="29" r="5" fill="#c7343a"/><path d="M28 34l-7 20M36 34l7 20"/>',
    pennarello: '<g transform="rotate(32 32 32)"><rect x="25" y="4" width="14" height="40" rx="3" fill="#f2c94c"/><path d="M25 44h14l-7 14z" fill="#f7e4c4"/><path d="M30 53h4l-2 5z" fill="#333"/></g>',
    cartoncino: '<path d="M6 18l26 7v32l-26-7z" fill="#f4c6c6"/><path d="M58 18l-26 7v32l26-7z" fill="#fff"/><path d="M40 34l10-3M40 40l10-3"/>',
    forbici: '<circle cx="20" cy="50" r="7" fill="#f4c6c6"/><circle cx="44" cy="50" r="7" fill="#f4c6c6"/><path d="M24 44L44 8M40 44L20 8"/><circle cx="32" cy="29.6" r="2" fill="#5b1a20"/>',
    colla: '<rect x="22" y="20" width="20" height="36" rx="4" fill="#4aa3df"/><rect x="25" y="8" width="14" height="13" rx="3" fill="#f7f7f7"/><path d="M27 34h10M27 42h10"/>',
    busta: '<rect x="6" y="14" width="52" height="36" rx="4" fill="#fff"/><path d="M6 18l26 20 26-20"/><path d="M6 48l19-17M58 48L39 31"/><path d="M32 46c-2-3-7 0-4 3l4 4 4-4c3-3-2-6-4-3z" fill="#e5484d"/>',
    penna: '<g transform="rotate(35 32 32)"><rect x="26" y="4" width="12" height="42" rx="3" fill="#3a4a7a"/><path d="M26 46h12l-6 14z" fill="#e7d3a5"/><path d="M30 55h4l-2 5z" fill="#222"/></g>',
    carta: '<path d="M8 28c0-13 15-19 26-14s15 15 6 24-31 10-32-10z" fill="#4aa3df"/><path d="M26 42c0-11 13-15 24-8s6 24-9 26-15-9-15-18z" fill="#f2c94c"/><path d="M16 12c9-7 22-2 24 7s-15 9-22 7-7-9-2-14z" fill="#e5484d"/>',
    caramelle: '<circle cx="32" cy="32" r="13" fill="#e5484d"/><path d="M19 32L7 23v18zM45 32l12-9v18z" fill="#fff"/><path d="M25 28q7 7 14 0M25 36q7-7 14 0" stroke="#fff"/>',
    codette: '<path d="M12 18l8 4" stroke="#e5484d" stroke-width="4.5"/><path d="M30 12l-2 9" stroke="#4aa3df" stroke-width="4.5"/><path d="M46 20l-8 4" stroke="#f2c94c" stroke-width="4.5"/><path d="M14 40l9-3" stroke="#5bbf6b" stroke-width="4.5"/><path d="M34 38l6 7" stroke="#e8517a" stroke-width="4.5"/><path d="M50 42l-2 9" stroke="#4aa3df" stroke-width="4.5"/><path d="M22 52l8-2" stroke="#f2c94c" stroke-width="4.5"/>',
    cucchiaino: '<ellipse cx="22" cy="20" rx="11" ry="9" fill="#e6e9ee" transform="rotate(-30 22 20)"/><path d="M30 26l22 26" stroke-width="3.5"/><path d="M13 22q9 6 17-2" />',
    ciotola: '<path d="M6 28h52c0 17-11 28-26 28S6 45 6 28z" fill="#e8f0f7"/><path d="M42 6L28 30" stroke-width="3.5"/><path d="M14 36q10 8 24 0" />',
    mattarello: '<rect x="14" y="24" width="36" height="16" rx="5" fill="#d9a066"/><path d="M4 32h10M50 32h10" stroke-width="4.5"/><path d="M22 28v8M32 28v8M42 28v8"/>',
    formine: '<polygon points="32.0,10.0 37.9,25.9 54.8,26.6 41.5,37.1 46.1,53.4 32.0,44.0 17.9,53.4 22.5,37.1 9.2,26.6 26.1,25.9" fill="#e9eef4"/><polygon points="32.0,20.0 35.0,28.0 43.4,28.3 36.8,33.5 39.1,41.7 32.0,37.0 24.9,41.7 27.2,33.5 20.6,28.3 29.1,28.0" fill="none"/>',
    forno: '<rect x="6" y="10" width="52" height="46" rx="6" fill="#dfe3e8"/><rect x="13" y="24" width="38" height="26" rx="3" fill="#3a2f34"/><circle cx="17" cy="17" r="2.2"/><circle cx="26" cy="17" r="2.2"/><path d="M24 44q8-14 16 0z" fill="#ff9a3a" stroke="#ff9a3a"/>',
    sac: '<path d="M10 10h44L37 42l-5 14-5-14z" fill="#fff"/><path d="M10 10q6 5 11 0t11 0 11 0 11 0" /><path d="M32 56l-3 5h6z" fill="#fff"/>',
    casetta: '<path d="M12 30L32 14l20 16v22H12z" fill="#b8733d"/><path d="M8 33L32 10l24 23" stroke-width="3.5" fill="#fff"/><rect x="26" y="38" width="12" height="14" rx="2" fill="#6b3d1f"/><rect x="15" y="34" width="8" height="8" rx="1" fill="#ffe28a"/><rect x="41" y="34" width="8" height="8" rx="1" fill="#ffe28a"/><circle cx="20" cy="22" r="2" fill="#e5484d" stroke="none"/><circle cx="44" cy="22" r="2" fill="#3fae5f" stroke="none"/>',
    biscotto: '<polygon points="32.0,8.0 38.4,25.4 56.9,26.1 42.4,37.6 47.5,55.4 32.0,45.0 16.5,55.4 21.6,37.6 7.1,26.1 25.6,25.4" fill="#d9a066"/><circle cx="32" cy="32" r="3.5" fill="#e5484d" stroke="none"/><circle cx="24" cy="26" r="2" fill="#fff" stroke="none"/><circle cx="41" cy="27" r="2" fill="#fff" stroke="none"/><circle cx="32" cy="42" r="2" fill="#4aa3df" stroke="none"/><path d="M16 36q16 10 32 0" stroke="#fff"/>',
    pentola: '<path d="M10 30h44v16a10 10 0 0 1-10 10H20a10 10 0 0 1-10-10z" fill="#c9ccd1"/><path d="M4 32h6M54 32h6"/><path d="M22 22q-5-6 0-12M32 22q-5-6 0-12M42 22q-5-6 0-12"/><path d="M14 40h36" stroke="#9b1d2a"/>',
    tazza: '<path d="M10 26h32v22a8 8 0 0 1-8 8H18a8 8 0 0 1-8-8z" fill="#e5484d"/><path d="M42 32h6a7 7 0 0 1 0 15h-6"/><path d="M18 20q-4-6 0-11M28 20q-4-6 0-11"/><path d="M14 34h24" stroke="#fff"/>',
    versare: '<g transform="rotate(28 24 28)"><path d="M10 12h26l-3 30H13z" fill="#e8f0f7"/></g><path d="M43 22q5 14 3 30" stroke="#f2c94c" stroke-width="4.5"/><path d="M36 56h20"/>',
    candela: '<rect x="22" y="28" width="20" height="30" rx="4" fill="#fff3d6"/><path d="M32 28v-5"/><path d="M32 6c7 7 7 12 0 17-7-5-7-10 0-17z" fill="#ffb02e"/><path d="M28 36v14" />',
    decorata: '<rect x="26" y="4" width="12" height="8" rx="2" fill="#d4a94a"/><circle cx="32" cy="38" r="22" fill="#4aa3df"/><path d="M12 40q20 10 40 0" stroke="#fff"/><path d="M18 30l4 4M22 30l-4 4M40 26l4 4M44 26l-4 4M30 48l3 3M33 48l-3 3" stroke="#fff"/><circle cx="32" cy="38" r="3" fill="#f2c94c" stroke="none"/>',
    biglietto: '<rect x="12" y="8" width="40" height="48" rx="4" fill="#fff"/><path d="M32 16l-11 15h6l-9 13h28l-9-13h6z" fill="#3fae5f"/><rect x="29" y="44" width="6" height="7" fill="#8a5a2a"/><polygon points="32.0,6.0 33.8,10.8 38.9,11.0 34.9,14.2 36.3,19.2 32.0,16.3 27.7,19.2 29.1,14.2 25.1,11.0 30.2,10.8" fill="#f2c94c"/>',
    collage: '<rect x="6" y="6" width="52" height="52" rx="4" fill="#233a5e"/><circle cx="46" cy="18" r="7" fill="#f2c94c" stroke="none"/><path d="M6 46c10-12 20-8 26-2s16 0 26-8v22H6z" fill="#f4f0e6" stroke="none"/><path d="M26 44c1-10 4-16 8-22 4 6 7 12 8 22z" fill="#3fae5f" stroke="none"/><path d="M12 34c5-4 8-2 9 2" fill="#e5484d" stroke="none"/>',
    orologio: '<circle cx="32" cy="36" r="21" fill="#fff"/><path d="M32 36V22M32 36l10 5"/><path d="M26 8h12M32 8v7"/>',
    frigo: '<rect x="16" y="6" width="32" height="54" rx="5" fill="#e6f1f6"/><path d="M16 28h32"/><path d="M22 14v8M22 34v12"/>',
    stella: '<polygon points="32.0,8.0 38.1,24.6 55.8,25.4 41.9,36.4 46.7,53.4 32.0,43.6 17.3,53.4 22.1,36.4 8.2,25.4 25.9,24.6" fill="#f2c94c"/>',
    rametto: '<path d="M32 58V8"/><path d="M32 48c-9-2-13-9-13-15 9 0 13 7 13 15zM32 48c9-2 13-9 13-15-9 0-13 7-13 15zM32 32c-8-2-11-8-11-13 8 0 11 6 11 13zM32 32c8-2 11-8 11-13-8 0-11 6-11 13z" fill="#6cc04a"/>',
    argilla: '<path d="M8 42c0-13 10-24 24-24s24 9 24 24c0 8-9 12-24 12S8 50 8 42z" fill="#e8c9a8"/><path d="M20 40q6-9 15-4M34 46q7 3 13-4"/><circle cx="26" cy="30" r="1.8"/>',
    cartavetrata: '<path d="M8 22h40l8 24H16z" fill="#e3c07a"/><path d="M20 30h.1M29 34h.1M37 29h.1M45 38h.1M25 42h.1M38 42h.1" stroke-width="3.5"/>',
    grattugia: '<path d="M20 8h24l10 48H10z" fill="#d6dbe0"/><path d="M24 20h16M21 32h22M18 44h28"/><circle cx="32" cy="26" r="1.6"/><circle cx="26" cy="38" r="1.6"/><circle cx="38" cy="38" r="1.6"/>',
    panna: '<path d="M16 24l16-12 16 12v32H16z" fill="#fff"/><path d="M16 24h32"/><path d="M26 38q6-7 12 0 0 8-6 8t-6-8z" fill="#9ad0f5"/>',
    lattina: '<rect x="14" y="12" width="36" height="42" rx="6" fill="#f5e9c8"/><path d="M14 22h36M14 44h36"/><circle cx="32" cy="33" r="6.5" fill="#4aa3df"/>',
    frusta: '<path d="M32 6v14" stroke-width="3.5"/><path d="M32 20c-15 5-15 33 0 38 15-5 15-33 0-38z"/><path d="M32 20c-6 7-6 31 0 38M32 20c6 7 6 31 0 38"/>',
    contenitore: '<rect x="8" y="26" width="48" height="28" rx="5" fill="#eaf3f8"/><rect x="6" y="19" width="52" height="9" rx="3" fill="#7fb7d9"/><path d="M18 38h28"/>',
    freezer: '<rect x="14" y="6" width="36" height="52" rx="5" fill="#dff1fa"/><path d="M14 16h36"/><path d="M32 24v26M21 28l22 18M43 28L21 46" stroke="#4aa3df"/>',
    gelato: '<path d="M20 32l12 26 12-26z" fill="#e8b868"/><circle cx="32" cy="22" r="14" fill="#f9c6d4"/><path d="M24 38l6 9M33 35l4 12"/>',
    maglietta: '<path d="M22 8L6 18l7 13 9-5v30h20V26l9 5 7-13-16-10c-2 5-6 7-10 7s-8-2-10-7z" fill="#fff"/>',
    elastico: '<ellipse cx="32" cy="32" rx="23" ry="12" stroke="#e5484d" stroke-width="5"/><ellipse cx="32" cy="32" rx="12" ry="23" stroke="#4aa3df" stroke-width="5"/>',
    guanti: '<path d="M16 56V32l-5-8 4-3 5 6V12h5v16V8h5v20V12h5v18V16h5v22c0 12-4 18-12 18z" fill="#6ec6ff"/><path d="M16 46h24"/>',
    flacone: '<path d="M26 6h12l-2 10h-8z" fill="#e5484d"/><path d="M21 22c0-5 5-6 11-6s11 1 11 6v31a6 6 0 0 1-6 6H27a6 6 0 0 1-6-6z" fill="#8fd1ff"/><path d="M21 36h22"/>',
    spirale: '<path d="M32 32c0-3 4-3 4 0s-6 5-8 0 4-9 10-6 4 14-4 16-16-6-14-16 12-18 22-12"/><path d="M52 22c4 8 0 22-12 28"/>',
    sacchetto: '<path d="M14 16h36l4 40H10z" fill="#eaf5ff"/><path d="M18 16q14 9 28 0"/><path d="M22 32h20"/>',
    lavanda: '<path d="M32 58V24"/><g fill="#a77bd1"><ellipse cx="32" cy="13" rx="3.5" ry="5.5"/><ellipse cx="26" cy="21" rx="3.5" ry="5.5" transform="rotate(-20 26 21)"/><ellipse cx="38" cy="21" rx="3.5" ry="5.5" transform="rotate(20 38 21)"/><ellipse cx="25" cy="31" rx="3.5" ry="5.5" transform="rotate(-25 25 31)"/><ellipse cx="39" cy="31" rx="3.5" ry="5.5" transform="rotate(25 39 31)"/></g><path d="M32 48c-7-2-10-6-10-11M32 52c7-2 10-6 10-11"/>',
    martello: '<rect x="28" y="22" width="9" height="36" rx="2" fill="#b9854a"/><rect x="10" y="7" width="40" height="17" rx="3" fill="#9aa3ad"/><path d="M18 11v9"/>',
    nastroadesivo: '<circle cx="30" cy="34" r="22" fill="#f1e2b8"/><circle cx="30" cy="34" r="9" fill="#fff"/><path d="M52 42l8 12"/>',
    ferro: '<path d="M6 46c0-14 10-24 26-24h14c6 0 12 6 12 12v12H6z" fill="#c9ccd1"/><path d="M12 54h46"/><path d="M26 30v8M34 30v8"/><path d="M22 12q-3-3 0-6M32 12q-3-3 0-6" />',
    pezzi: '<path d="M6 44V26l12-9 12 9v18z" fill="#f1d6a8"/><rect x="36" y="14" width="22" height="16" rx="1" fill="#f1d6a8"/><rect x="36" y="36" width="22" height="16" rx="1" fill="#f1d6a8"/><path d="M42 20h10M42 42h10" stroke-dasharray="2 3"/>'
  };
  const disegnetto = nome => {
    const s = document.createElement('span'); s.className = 'dis-w';
    s.innerHTML = `<svg class="dis" viewBox="0 0 64 64" aria-hidden="true">${ICONE[nome] || ICONE.stella}</svg>`;
    return s;
  };

  /* ------------------------------------------------------------- ESTRAZIONE */
  // Lista di cose da fare insieme: "Tira a sorte" ne estrae una a caso (con una piccola animazione). Quelle fatte si segnano
  // e non vengono più estratte. Si possono aggiungere altre idee alla lista (restano sul telefono). Le voci si scrivono in
  // contenuti.js: voci: [{ icona, testo, nota, pagina }]. Se c'è "pagina" compare «Come si fa» con ingredienti e istruzioni illustrate.
  function estrazione(cfg) {
    const base = (Array.isArray(cfg.voci) ? cfg.voci : []).map((v, i) => ({ ...v, id: v.id || 'b' + i }));
    const CH = 'calendario-avvento:estrazione:' + (cfg.id || 'lista');
    const leggi = (k, def) => { try { return JSON.parse(localStorage.getItem(CH + k) || 'null') || def; } catch (e) { return def; } };
    const scrivi = (k, v) => { try { localStorage.setItem(CH + k, JSON.stringify(v)); } catch (e) { /* ignora */ } };
    let fatte = new Set(leggi('', []));
    let extra = leggi(':extra', []);                          // idee aggiunte da chi usa il calendario
    const tutte = () => [...base, ...extra];
    let corrente = null, gira = false, timer = 0;
    inPulizia(() => { clearTimeout(timer); });

    const radice = el('div', { class: 'estr' });
    const icona = el('div', { class: 'estr-icona', testo: '🎲' });
    const titolo = el('div', { class: 'estr-titolo', testo: cfg.invito || 'Cosa facciamo?' });
    const nota = el('div', { class: 'estr-nota' });
    const bPagina = el('button', { class: 'bottone secondario piccolo', type: 'button', testo: '📖 Come si fa' });
    bPagina.hidden = true;
    const carta = el('div', { class: 'estr-carta' }, icona, titolo, nota, bPagina);
    const resto = el('p', { class: 'gioco-info' });
    const bTira = el('button', { class: 'bottone', type: 'button', testo: '🎲 Tira a sorte' });
    const bFatta = el('button', { class: 'bottone secondario', type: 'button', testo: '✅ Fatta!' });
    bFatta.hidden = true;
    const bReset = el('button', { class: 'bottone secondario piccolo', type: 'button', testo: 'Ricomincia da capo' });
    const elenco = el('ul', { class: 'estr-lista' });
    const campo = el('input', { type: 'text', class: 'estr-campo', maxlength: '60', placeholder: 'Aggiungi un\'idea alla lista…', 'aria-label': 'Nuova idea' });
    const bAggiungi = el('button', { class: 'bottone piccolo', type: 'button', testo: '+ Aggiungi' });
    const dettagli = el('details', { class: 'estr-dettagli' }, el('summary', { testo: 'Vedi tutta la lista' }), elenco, el('div', { class: 'estr-aggiungi' }, campo, bAggiungi));

    const disponibili = () => tutte().filter(v => !fatte.has(v.id));
    function mostraVoce(v) {
      icona.textContent = v.icona || '⭐'; titolo.textContent = v.testo; nota.textContent = v.nota || '';
      bPagina.hidden = !v.pagina;
    }
    function aggiorna() {
      const T = tutte(), n = disponibili().length;
      resto.textContent = T.length ? (n ? `Ne restano ${n} su ${T.length}` : 'Le avete fatte tutte! 🎉') : 'La lista è ancora vuota.';
      bTira.hidden = !n || gira; bReset.hidden = !fatte.size;
      elenco.replaceChildren(...T.map(v => {
        const fatta = fatte.has(v.id);
        const li = el('li', { class: fatta ? 'fatta' : '' }, el('span', { class: 'estr-voce', testo: (fatta ? '✅ ' : (v.icona || '⭐') + ' ') + v.testo }));
        li.addEventListener('click', () => { if (fatte.has(v.id)) fatte.delete(v.id); else fatte.add(v.id); scrivi('', [...fatte]); if (corrente && corrente.id === v.id && fatte.has(v.id)) bFatta.hidden = true; aggiorna(); });
        if (v.pagina) {
          const p = el('button', { class: 'estr-vai', type: 'button', 'aria-label': 'Come si fa: ' + v.testo, testo: '📖' });
          p.addEventListener('click', e => { e.stopPropagation(); apriPagina(v); });
          li.append(p);
        }
        if (extra.includes(v)) {                              // le idee aggiunte da te si possono togliere
          const x = el('button', { class: 'estr-vai', type: 'button', 'aria-label': 'Togli: ' + v.testo, testo: '✕' });
          x.addEventListener('click', e => { e.stopPropagation(); extra = extra.filter(q => q !== v); fatte.delete(v.id); scrivi(':extra', extra); scrivi('', [...fatte]); if (corrente === v) { corrente = null; bFatta.hidden = true; } aggiorna(); });
          li.append(x);
        }
        return li;
      }));
    }
    function tira() {
      const pool = disponibili(); if (!pool.length || gira) return;
      const scelta = pool[Math.floor(Math.random() * pool.length)];
      // Mentre "estrae" non si vede nessuna opzione: solo un dado che si scuote, poi la sorpresa
      gira = true; bTira.hidden = true; bFatta.hidden = true; bPagina.hidden = true;
      icona.textContent = '🎲'; titolo.textContent = 'Estraggo'; nota.textContent = ''; carta.classList.add('gira', 'scuote');
      let punti = 0;
      const pausa = setInterval(() => { punti = (punti + 1) % 4; titolo.textContent = 'Estraggo' + '.'.repeat(punti); }, 280);
      timer = setTimeout(() => {
        clearInterval(pausa);
        mostraVoce(scelta); corrente = scelta; gira = false; carta.classList.remove('gira', 'scuote'); carta.classList.add('estratta');
        setTimeout(() => carta.classList.remove('estratta'), 700);
        bFatta.hidden = false; aggiorna(); festa();
      }, 1700 + Math.random() * 500);
      inPulizia(() => clearInterval(pausa));
    }
    function aggiungiIdea() {
      let t = campo.value.trim(); if (!t) return;
      let ic = '⭐';
      const m = t.match(/^(\p{Extended_Pictographic}(?:️|‍\p{Extended_Pictographic})*)\s*(.*)$/u);   // se inizia con un'emoji, diventa l'icona
      if (m && m[2]) { ic = m[1]; t = m[2]; }
      extra.push({ id: 'u' + Date.now(), icona: ic, testo: t });
      scrivi(':extra', extra); campo.value = ''; aggiorna();
    }
    bTira.addEventListener('click', tira);
    bPagina.addEventListener('click', () => { if (corrente && corrente.pagina) apriPagina(corrente); });
    bFatta.addEventListener('click', () => { if (corrente) { fatte.add(corrente.id); scrivi('', [...fatte]); } bFatta.hidden = true; aggiorna(); });
    bReset.addEventListener('click', () => { fatte = new Set(); scrivi('', []); corrente = null; icona.textContent = '🎲'; titolo.textContent = cfg.invito || 'Cosa facciamo?'; nota.textContent = ''; bFatta.hidden = true; bPagina.hidden = true; aggiorna(); });
    bAggiungi.addEventListener('click', aggiungiIdea);
    campo.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); aggiungiIdea(); } });

    /* ---------- pagina "Come si fa": ingredienti e istruzioni con disegnetti ---------- */
    function apriPagina(v) {
      const p = v.pagina;
      const indietro = () => { radice.replaceChildren(...vistaLista); radice.scrollIntoView({ block: 'start' }); };
      const tasto = () => el('button', { class: 'bottone secondario piccolo', type: 'button', testo: '← Torna alla lista', onclick: indietro });
      const sezione = (t, ...figli) => el('section', { class: 'pag-sez' }, el('h3', { testo: t }), ...figli);
      const voceIng = ([dis, testo]) => {
        const r = el('li', { class: 'pag-ing' }, disegnetto(dis), el('span', { testo }));
        r.addEventListener('click', () => r.classList.toggle('preso'));   // si spunta quello che hai già
        return r;
      };
      const passo = ([dis, testo], i) => el('li', { class: 'pag-passo' }, el('span', { class: 'pag-num', testo: String(i + 1) }), disegnetto(dis), el('p', { testo }));
      const meta = [p.tempo ? '⏱ ' + p.tempo : '', p.per ? '👥 ' + p.per : ''].filter(Boolean).join('   ·   ');
      radice.replaceChildren(
        el('div', { class: 'pag' },
          tasto(),
          el('h2', { class: 'pag-titolo', testo: (v.icona || '') + ' ' + v.testo }),
          meta ? el('p', { class: 'pag-meta', testo: meta }) : null,
          p.ingredienti && p.ingredienti.length ? sezione(p.titoloIngredienti || 'Ti serve', el('p', { class: 'pag-suggerimento', testo: 'Tocca per spuntare quello che hai già' }), el('ul', { class: 'pag-ings' }, p.ingredienti.map(voceIng))) : null,
          p.passi && p.passi.length ? sezione('Come si fa', el('ol', { class: 'pag-passi' }, p.passi.map(passo))) : null,
          p.consiglio ? el('p', { class: 'pag-consiglio', testo: '💡 ' + p.consiglio }) : null,
          el('div', { style: 'text-align:center;margin-top:14px' }, tasto())));
      radice.scrollIntoView({ block: 'start' });
    }

    const vistaLista = [carta, resto, el('div', { class: 'estr-bottoni' }, bTira, bFatta), dettagli, el('div', { style: 'text-align:center;margin-top:8px' }, bReset)];
    radice.append(...vistaLista);
    aggiorna();
    return radice;
  }

  /* --------------------------------------------------------------- POSTI (lista interattiva) */
  // Lista di posti dove andare (es. a cena) con FILTRI: tipo di cucina, prezzo, budget a testa, zona, atmosfera, tipo di serata, cose pratiche,
  // particolarità, giorni/pasti in cui è aperto, ultima volta che ci siete stati, stato e voto. Mentre si scelgono i filtri il contatore dei
  // posti che corrispondono si aggiorna subito; poi "Scegli a caso" ne estrae uno tra quelli. Si segna "provato" (con data, voto a cuori e
  // nota), si mettono i preferiti, si apre la mappa. Si possono aggiungere nuovi posti (restano sul telefono). I posti "fissi" si scrivono in
  // contenuti.js (vedi la guida in cima a quel file).
  function posti(cfg) {
    const GIORNI = ['lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato', 'domenica'];
    const senzaAccenti = t => t.normalize('NFD').replace(/[̀-ͯ]/g, '');
    const giornoDa = t => GIORNI.find(g => senzaAccenti(g).startsWith(senzaAccenti(t).slice(0, 3)));
    const maiusc = t => (t || '').trim().replace(/^./, c => c.toUpperCase());
    const elenco = v => (Array.isArray(v) ? v : typeof v === 'string' ? v.split(',') : []).map(t => String(t).trim().toLowerCase()).filter(Boolean);
    const fascePrezzo = b => b <= 20 ? '€' : b <= 40 ? '€€' : '€€€';
    const norm = p => {
      const budget = Number(p.budget) > 0 ? Math.round(Number(p.budget)) : null, pasti = elenco(p.pasti);
      const tipo = (Array.isArray(p.tipo) ? p.tipo : [p.tipo]).map(maiusc).filter(Boolean);      // un posto può avere più tipi (pizza e pesce)
      return { ...p, tipo, zona: maiusc(p.zona), budget, prezzo: p.prezzo || (budget ? fascePrezzo(budget) : ''),
        atmosfera: elenco(p.atmosfera), serata: elenco(p.serata), pratico: elenco(p.pratico), particolare: elenco(p.particolare),
        chiuso: elenco(p.chiuso).map(giornoDa).filter(Boolean), pasti: pasti.length ? pasti : ['cena'], tardi: !!p.tardi };
    };
    const GRUPPI = [['atmosfera', 'Atmosfera'], ['serata', 'Tipo di serata'], ['pratico', 'Pratico'], ['particolare', 'Particolarità ✨']];
    const SUGG = {
      atmosfera: ['romantico', 'tranquillo', 'vivace', 'informale', 'elegante', 'all\'aperto', 'con vista', 'occasione speciale'],
      serata: ['veloce', 'serata lunga', 'dopocena', 'aperitivo', 'tra amici'],
      pratico: ['serve prenotare', 'senza prenotazione', 'comodo a piedi', 'parcheggio vicino', 'accetta carte', 'ammette cani'],
      particolare: ['eventi', 'musica dal vivo', 'serate a tema', 'menu degustazione', 'vegetariano', 'senza glutine'],
      ...(cfg.opzioni || {})
    };
    const FASCE_BUDGET = [['b15', 'fino a 15 €', b => b <= 15], ['b25', '15–25 €', b => b > 15 && b <= 25], ['b40', '25–40 €', b => b > 25 && b <= 40], ['b99', 'oltre 40 €', b => b > 40]];
    const ULTIMA = [['', 'Qualsiasi'], ['mai', 'Mai provato'], ['mese', 'Negli ultimi 30 giorni'], ['oltre30', 'Più di 30 giorni fa'], ['oltre90', 'Più di 90 giorni fa'], ['dimenticato', 'Mai o da più di 90 giorni']];
    const GG = 86400000;

    const base = (Array.isArray(cfg.posti) ? cfg.posti : []).map((p, i) => norm({ ...p, id: p.id || 'b' + i }));
    const CH = 'calendario-avvento:posti:' + (cfg.id || 'lista');
    const leggi = (k, def) => { try { return JSON.parse(localStorage.getItem(CH + k) || 'null') || def; } catch (e) { return def; } };
    const salva = (k, v) => { try { localStorage.setItem(CH + k, JSON.stringify(v)); } catch (e) { /* ignora */ } };
    let stato = leggi(':stato', {});                          // id -> { p: provato, d: data ultima volta, c: quante volte, v: voto 1-5, f: preferito, n: nota }
    let extra = leggi(':extra', []).map(norm);
    const nuovoF = () => ({ stato: 'tutti', voto: 0, ultima: '', prezzi: new Set(), budget: new Set(), tipi: new Set(), zone: new Set(), giorni: new Set(), pasti: new Set(), tardi: false,
      atmosfera: new Set(), serata: new Set(), pratico: new Set(), particolare: new Set() });
    const F = nuovoF();
    let timer = 0, gira = false, altriAperto = false;
    inPulizia(() => clearTimeout(timer));
    const tutti = () => [...base, ...extra];
    const st = id => stato[id] || (stato[id] = {});
    const citta = cfg.citta || '';
    const oggi = GIORNI[(new Date().getDay() + 6) % 7];

    const radice = el('div', { class: 'posti' });
    const sorte = el('div', { class: 'posti-sorte' }); sorte.hidden = true;
    const match = el('div', { class: 'posti-match' });
    const bSorte = el('button', { class: 'bottone', type: 'button' });
    const pannello = el('details', { class: 'posti-filtri' }); pannello.open = true;
    const lista = el('div', { class: 'posti-lista' }); lista.hidden = true;                // la lista dei posti si vede solo toccando il bottone (non prima dell'estrazione)
    const bLista = el('button', { class: 'bottone secondario', type: 'button', style: 'width:100%;margin:6px 0' });
    const mappa = p => p.link || `https://maps.apple.com/?q=${encodeURIComponent((p.nome + ' ' + (p.indirizzo || citta)).trim())}`;   // con l'indirizzo la ricerca sulla mappa è più precisa

    // Un posto corrisponde se tutti i gruppi di filtri scelti sono soddisfatti. Dentro un gruppo "a scelta" (prezzo, tipo, zona, budget)
    // basta UNO dei valori; dentro i gruppi di caratteristiche (atmosfera, serata, pratico, particolarità, giorni, pasti) devono esserci TUTTI.
    const corrisponde = p => {
      const s = stato[p.id] || {};
      if (F.stato === 'daprovare' && s.p) return false;
      if (F.stato === 'provati' && !s.p) return false;
      if (F.stato === 'preferiti' && !s.f) return false;
      if (F.voto && (s.v || 0) < F.voto) return false;
      if (F.ultima) {
        const eta = s.p ? (Date.now() - (s.d || Date.now())) / GG : null;
        const ok = { mai: !s.p, mese: s.p && eta <= 30, oltre30: s.p && eta > 30, oltre90: s.p && eta > 90, dimenticato: !s.p || eta > 90 }[F.ultima];
        if (!ok) return false;
      }
      if (F.prezzi.size && !F.prezzi.has(p.prezzo || '')) return false;
      if (F.budget.size && !(p.budget && FASCE_BUDGET.some(([k, , t]) => F.budget.has(k) && t(p.budget)))) return false;
      if (F.tipi.size && !p.tipo.some(t => F.tipi.has(t))) return false;
      if (F.zone.size && !F.zone.has(p.zona || '')) return false;
      for (const [g] of GRUPPI) for (const t of F[g]) if (!p[g].includes(t)) return false;
      for (const g of F.giorni) if (p.chiuso.includes(g)) return false;
      for (const x of F.pasti) if (!p.pasti.includes(x)) return false;
      if (F.tardi && !p.tardi) return false;
      return true;
    };
    const visibili = () => tutti().filter(corrisponde);
    const nAttivi = () => (F.stato !== 'tutti') + (F.voto > 0) + (F.ultima ? 1 : 0) + (F.tardi ? 1 : 0)
      + ['prezzi', 'budget', 'tipi', 'zone', 'giorni', 'pasti', ...GRUPPI.map(g => g[0])].reduce((a, k) => a + F[k].size, 0);

    const chip = (testo, attivo, onclick, conteggio) => el('button', { class: 'posti-chip' + (attivo ? ' attivo' : ''), type: 'button', onclick },
      testo, conteggio != null ? el('span', { class: 'posti-chip-n', testo: String(conteggio) }) : null);
    const gruppo = (titolo, ...chips) => el('div', { class: 'posti-gruppo' }, el('div', { class: 'posti-gruppo-t', testo: titolo }), el('div', { class: 'posti-chip-riga' }, chips));
    const multi = (insieme, valore) => () => { if (insieme.has(valore)) insieme.delete(valore); else insieme.add(valore); disegna(); };
    const conta = estrai => {                                 // valori presenti nei posti, con quanti posti li hanno
      const m = new Map();
      for (const p of tutti()) for (const v of estrai(p)) if (v) m.set(v, (m.get(v) || 0) + 1);
      return [...m.entries()].sort((a, b) => String(a[0]).localeCompare(String(b[0]), 'it'));
    };

    function disegna() {
      const T = tutti(), V = visibili(), n = V.length, att = nAttivi();
      // --- il contatore dei "match" e il bottone per tirare a sorte ---
      match.replaceChildren(el('span', { class: 'posti-match-n', testo: String(n) }),
        el('span', { testo: T.length ? (n === 1 ? ' posto corrisponde' : ' posti corrispondono') + (att ? '' : ' (nessun filtro)') : ' posti nella lista' }));
      match.classList.toggle('zero', T.length > 0 && n === 0);
      bSorte.textContent = n > 1 ? `🎲 Scegli a caso tra questi ${n}` : (n === 1 ? '🎲 Scegli (ce n\'è uno solo!)' : '🎲 Scegli a caso');
      bSorte.disabled = n === 0 || gira;
      bLista.textContent = lista.hidden ? `📋 Vedi la lista dei posti${T.length ? ' (' + n + ')' : ''}` : '🙈 Nascondi la lista';
      // --- filtri principali ---
      const gr = [];
      gr.push(gruppo('Stato', ...[['tutti', 'Tutti'], ['daprovare', 'Da provare'], ['provati', 'Provati'], ['preferiti', '❤️ Preferiti']].map(([k, t]) => chip(t, F.stato === k, () => { F.stato = k; disegna(); }))));
      const tipi = conta(p => p.tipo);
      if (tipi.length) gr.push(gruppo('Tipo di cucina', ...tipi.map(([v, k]) => chip(v, F.tipi.has(v), multi(F.tipi, v), k))));
      const prezzi = conta(p => [p.prezzo]).sort((a, b) => a[0].length - b[0].length);
      if (prezzi.length) gr.push(gruppo('Prezzo', ...prezzi.map(([v, k]) => chip(v, F.prezzi.has(v), multi(F.prezzi, v), k))));
      const fasce = FASCE_BUDGET.map(([k, t, f]) => [k, t, tutti().filter(p => p.budget && f(p.budget)).length]).filter(x => x[2]);
      if (fasce.length) gr.push(gruppo('Budget a testa', ...fasce.map(([k, t, c]) => chip(t, F.budget.has(k), multi(F.budget, k), c))));
      const zone = conta(p => [p.zona]);
      if (zone.length) gr.push(gruppo('Zona', ...zone.map(([v, k]) => chip(v, F.zone.has(v), multi(F.zone, v), k))));
      // --- altri filtri (in un riquadro che si apre) ---
      const altri = [];
      for (const [g, titolo] of GRUPPI) {
        const o = conta(p => p[g]);
        if (o.length) altri.push(gruppo(titolo + ' (devono esserci tutte)', ...o.map(([v, k]) => chip(v, F[g].has(v), multi(F[g], v), k))));
      }
      if (T.length) {
        altri.push(gruppo('Aperto quando',
          chip('Oggi (' + oggi + ')', F.giorni.has(oggi), multi(F.giorni, oggi)),
          ...GIORNI.filter(g => g !== oggi).map(g => chip(g.slice(0, 3), F.giorni.has(g), multi(F.giorni, g))),
          chip('Pranzo', F.pasti.has('pranzo'), multi(F.pasti, 'pranzo')), chip('Cena', F.pasti.has('cena'), multi(F.pasti, 'cena')),
          chip('Cucina fino a tardi', F.tardi, () => { F.tardi = !F.tardi; disegna(); })));
        altri.push(gruppo('Ultima volta', ...ULTIMA.map(([k, t]) => chip(t, F.ultima === k, () => { F.ultima = k; disegna(); }))));
      }
      if (T.some(p => (stato[p.id] || {}).p)) altri.push(gruppo('Voto', ...[[0, 'Qualsiasi'], [3, '3+ ❤️'], [4, '4+ ❤️'], [5, '5 ❤️']].map(([k, t]) => chip(t, F.voto === k, () => { F.voto = k; disegna(); }))));
      const dett = el('details', { class: 'posti-altri' }, el('summary', { testo: 'Altri filtri' }), ...altri);
      dett.open = altriAperto; dett.addEventListener('toggle', () => { altriAperto = dett.open; });
      const reset = el('button', { class: 'posti-togli', type: 'button', testo: 'Azzera i filtri' });
      reset.hidden = !att;
      reset.addEventListener('click', () => { Object.assign(F, nuovoF()); disegna(); });
      pannello.replaceChildren(el('summary', { testo: att ? `Filtri (${att} attivi)` : 'Filtri' }), ...gr, altri.length ? dett : null, el('div', { style: 'text-align:right' }, reset));
      // --- elenco dei posti che corrispondono ---
      if (!T.length) { lista.replaceChildren(el('p', { class: 'posti-vuoto', testo: cfg.vuoto || 'La lista è ancora vuota: aggiungete il primo posto con il modulo qui sotto. 🍽️' })); return; }
      if (!n) { lista.replaceChildren(el('p', { class: 'posti-vuoto', testo: 'Nessun posto con questi filtri: provate a toglierne qualcuno.' })); return; }
      lista.replaceChildren(...V.map(scheda));
    }

    const quando = ms => new Date(ms).toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' });
    function scheda(p) {
      const s = stato[p.id] || {};
      const aggiorna = () => { salva(':stato', stato); disegna(); };
      const cuori = el('div', { class: 'posti-voti', 'aria-label': 'Voto' }, [1, 2, 3, 4, 5].map(k => {
        const b = el('button', { class: 'posti-cuore', type: 'button', 'aria-label': k + ' su 5', testo: k <= (s.v || 0) ? '❤️' : '🤍' });
        b.addEventListener('click', () => { st(p.id).v = (s.v === k ? 0 : k); aggiorna(); });
        return b;
      }));
      const nota = el('input', { class: 'estr-campo posti-nota-campo', type: 'text', maxlength: '120', placeholder: 'Com\'era? (una nota per voi)', value: s.n || '' });
      nota.addEventListener('change', () => { st(p.id).n = nota.value.trim(); salva(':stato', stato); });
      const bProvato = el('button', { class: 'bottone secondario piccolo', type: 'button', testo: s.p ? '↩︎ Da provare' : '✅ Provato' });
      bProvato.addEventListener('click', () => {
        const x = st(p.id);
        if (x.p) { x.p = false; delete x.d; delete x.c; } else { x.p = true; x.d = Date.now(); x.c = 1; festa(); }
        aggiorna();
      });
      const bPref = el('button', { class: 'posti-pref', type: 'button', 'aria-label': 'Preferito', testo: s.f ? '❤️' : '🤍' });
      bPref.addEventListener('click', () => { st(p.id).f = !s.f; aggiorna(); });
      const azioni = el('div', { class: 'posti-azioni' },
        el('a', { class: 'bottone secondario piccolo', href: mappa(p), target: '_blank', rel: 'noopener', testo: '📍 Mappa' }), bProvato, bPref);
      if (extra.includes(p)) {
        const x = el('button', { class: 'posti-togli', type: 'button', testo: 'Togli' });
        x.addEventListener('click', () => { if (!confirm('Togliere "' + p.nome + '" dalla lista?')) return; extra = extra.filter(q => q !== p); delete stato[p.id]; salva(':extra', extra); salva(':stato', stato); disegna(); });
        azioni.append(x);
      }
      let diario = null;
      if (s.p) {
        const bTornati = el('button', { class: 'posti-togli', type: 'button', testo: '🔁 Ci siamo tornati' });
        bTornati.addEventListener('click', () => { const x = st(p.id); x.d = Date.now(); x.c = (x.c || 1) + 1; aggiorna(); });
        diario = el('div', { class: 'posti-diario' },
          el('div', { class: 'posti-visite' }, el('span', { testo: `Ultima volta: ${quando(s.d || Date.now())} · ${s.c || 1} ${(s.c || 1) === 1 ? 'volta' : 'volte'}` }), bTornati),
          cuori, nota);
      }
      const etichette = [...p.tipo, p.zona ? '📍 ' + p.zona : '', p.budget ? `~${p.budget} €` : '',
        ...p.atmosfera, ...p.serata, ...p.pratico].filter(Boolean).map(t => el('span', { class: 'posti-tipo', testo: t }));
      for (const t of p.particolare) etichette.push(el('span', { class: 'posti-tipo posti-part', testo: '✨ ' + t }));
      const orari = p.orari ? String(p.orari) : [p.chiuso.length ? 'chiuso: ' + p.chiuso.map(g => g.slice(0, 3)).join(', ') : '', p.pasti.length ? p.pasti.join(' e ') : '', p.tardi ? 'fino a tardi' : ''].filter(Boolean).join(' · ');
      return el('article', { class: 'posti-scheda' + (s.p ? ' provato' : ''), 'data-id': p.id },
        el('div', { class: 'posti-testa' }, el('h3', { testo: p.nome }), p.prezzo ? el('span', { class: 'posti-prezzo', testo: p.prezzo }) : null),
        p.indirizzo ? el('p', { class: 'posti-orari', testo: '🏠 ' + p.indirizzo }) : null,
        el('div', { class: 'posti-etichette' }, etichette),
        orari ? el('p', { class: 'posti-orari', testo: '🕐 ' + orari }) : null,
        p.nota ? el('p', { class: 'posti-nota', testo: p.nota }) : null,
        azioni, diario);
    }

    function scegli() {
      if (gira) return;
      const pool = visibili();
      if (!pool.length) return;
      const scelto = pool[Math.floor(Math.random() * pool.length)];
      gira = true; bSorte.disabled = true; sorte.hidden = false;
      const tit = el('div', { class: 'estr-titolo', testo: 'Scelgo' });
      sorte.className = 'posti-sorte estr-carta scuote'; sorte.replaceChildren(el('div', { class: 'estr-icona scuote-dado', testo: '🎲' }), tit);
      let k = 0; const punti = setInterval(() => { k = (k + 1) % 4; tit.textContent = 'Scelgo' + '.'.repeat(k); }, 280);
      timer = setTimeout(() => {
        clearInterval(punti); gira = false; bSorte.disabled = false;
        sorte.className = 'posti-sorte estr-carta estratta';
        sorte.replaceChildren(el('div', { class: 'estr-icona', testo: '🍽️' }), el('div', { class: 'estr-titolo', testo: scelto.nome }),
          el('div', { class: 'estr-nota', testo: [scelto.tipo.join(' / '), scelto.prezzo, scelto.zona].filter(Boolean).join(' · ') }),
          el('a', { class: 'bottone secondario piccolo', href: mappa(scelto), target: '_blank', rel: 'noopener', testo: '📍 Mappa' }));
        festa();
        const sc = lista.querySelector(`[data-id="${scelto.id}"]`); if (sc) { sc.classList.add('evidenza'); setTimeout(() => sc.classList.remove('evidenza'), 2500); }
        sorte.scrollIntoView({ block: 'nearest', behavior: riduciMovimento ? 'auto' : 'smooth' });
      }, 1700 + Math.random() * 500);
      inPulizia(() => clearInterval(punti));
    }
    bSorte.addEventListener('click', scegli);
    bLista.addEventListener('click', () => { lista.hidden = !lista.hidden; disegna(); if (!lista.hidden) lista.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });

    /* ---------- aggiungere un posto ---------- */
    const id = cfg.id || 'lista';
    const campo = (ph, extraAttr = {}) => el('input', { class: 'estr-campo', type: 'text', maxlength: '60', placeholder: ph, 'aria-label': ph, ...extraAttr });
    const fNome = campo('Nome del posto');
    const scelta = (titolo, valori) => el('select', { class: 'estr-campo', 'aria-label': titolo }, [['', titolo], ...valori.map(v => [v, v])].map(([v, t]) => el('option', { value: v, testo: t })));
    const fTipo = scelta('Tipo di cucina', cfg.categorie || []), fZona = scelta('Zona', cfg.zone || []);
    const fPrezzo = el('select', { class: 'estr-campo', 'aria-label': 'Prezzo' }, [['', 'Prezzo (€ € €)'], ['€', '€ (economico)'], ['€€', '€€ (medio)'], ['€€€', '€€€ (caro)']].map(([v, t]) => el('option', { value: v, testo: t })));
    const fBudget = campo('Budget a testa in € (es. 25)', { type: 'number', inputmode: 'numeric', min: '0', max: '500' });
    const fNota = campo('Nota (facoltativa)', { maxlength: '120' });
    const selettore = opzioni => {                             // solo chip da toccare: le opzioni sono quelle decise in contenuti.js (o quelle di base)
      const sel = new Set(), riga = el('div', { class: 'posti-chip-riga', style: 'justify-content:flex-start' });
      const ridisegna = () => riga.replaceChildren(...opzioni.map(v => chip(v, sel.has(v), () => { if (sel.has(v)) sel.delete(v); else sel.add(v); ridisegna(); })));
      ridisegna();
      return { el: riga, valori: () => [...sel], azzera: () => { sel.clear(); ridisegna(); } };
    };
    const sTag = Object.fromEntries(GRUPPI.map(([g]) => [g, selettore(SUGG[g] || [])]));
    const giorniChiuso = new Set(), pastiOk = new Set(['cena']); let tardiOk = false;
    const riga = (titolo, ...figli) => el('div', { class: 'posti-gruppo' }, el('div', { class: 'posti-gruppo-t', testo: titolo }), ...figli);
    const rigaGiorni = el('div', { class: 'posti-chip-riga', style: 'justify-content:flex-start' });
    const ridisegnaOrari = () => rigaGiorni.replaceChildren(...GIORNI.map(g => chip(g.slice(0, 3), giorniChiuso.has(g), () => { if (giorniChiuso.has(g)) giorniChiuso.delete(g); else giorniChiuso.add(g); ridisegnaOrari(); })),
      chip('pranzo', pastiOk.has('pranzo'), () => { if (pastiOk.has('pranzo')) pastiOk.delete('pranzo'); else pastiOk.add('pranzo'); ridisegnaOrari(); }),
      chip('cena', pastiOk.has('cena'), () => { if (pastiOk.has('cena')) pastiOk.delete('cena'); else pastiOk.add('cena'); ridisegnaOrari(); }),
      chip('fino a tardi', tardiOk, () => { tardiOk = !tardiOk; ridisegnaOrari(); }));
    ridisegnaOrari();
    const bAgg = el('button', { class: 'bottone', type: 'button', testo: '+ Aggiungi alla lista' });
    function aggiungi() {
      const nome = fNome.value.trim(); if (!nome) { fNome.focus(); return; }
      const nuovo = { id: 'u' + Date.now(), nome, tipo: fTipo.value, zona: fZona.value, prezzo: fPrezzo.value, budget: fBudget.value, nota: fNota.value.trim(),
        chiuso: [...giorniChiuso], pasti: [...pastiOk], tardi: tardiOk };
      for (const [g] of GRUPPI) nuovo[g] = sTag[g].valori();
      extra.push(norm(nuovo)); salva(':extra', extra);
      fNome.value = fBudget.value = fNota.value = ''; fTipo.value = fZona.value = fPrezzo.value = '';
      for (const [g] of GRUPPI) sTag[g].azzera();
      giorniChiuso.clear(); pastiOk.clear(); pastiOk.add('cena'); tardiOk = false; ridisegnaOrari();
      disegna();
    }
    bAgg.addEventListener('click', aggiungi);
    fNome.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); aggiungi(); } });
    const dettagliExtra = el('details', { class: 'posti-altri' }, el('summary', { testo: 'Altri dettagli (facoltativi)' }),
      riga('Atmosfera', sTag.atmosfera.el), riga('Tipo di serata', sTag.serata.el), riga('Pratico', sTag.pratico.el), riga('Particolarità ✨ (eventi, serate speciali…)', sTag.particolare.el),
      riga('Giorni di chiusura, pasti e orari', rigaGiorni));
    const modulo = el('details', { class: 'estr-dettagli posti-modulo' }, el('summary', { testo: '+ Aggiungi un posto' }),
      el('div', { class: 'posti-campi' }, fNome, fTipo, fZona, fPrezzo, fBudget, fNota, dettagliExtra, bAgg));

    // contatore e bottone restano in alto (sticky) mentre si scorrono e si toccano i filtri, così si vede sempre quanti sono i "match"
    radice.append(el('p', { class: 'gioco-info', testo: cfg.invito || 'Dove andiamo?' }), el('div', { class: 'posti-barra' }, match, bSorte), sorte, pannello, bLista, lista, modulo);
    disegna();
    return radice;
  }

  /* ------------------------------------------------------- TAVOLATA (stile Suika Game) */
  // Come il Suika Game: si lasciano cadere delle "palline" in una vasca; due uguali che si toccano si fondono in quella
  // successiva. Qui le palline sono le FOTO dei 7 fratelli (la catena va dal primo al settimo, in contenuti.js). La prima volta
  // che ne compare uno nuovo si siede a un posto della tavolata di Natale; quando sono tutti seduti, festa! I posti occupati
  // restano salvati sul telefono. La fisica è fatta a mano (cerchi con integrazione di Verlet, nessuna libreria).
  function tavolata(cfg) {
    const N = 10, NT = 8, MW = 320, MH = 440, LINEA = 68, G = 1700, H = 1 / 120;      // dimensioni del "mondo", linea del pericolo, gravità, passo di simulazione
    const R = [17, 22, 28, 35, 43, 51, 60, 69, 78, 87];                                    // raggio di ogni fratello (dal più piccolo)
    const COLORI = ['#e8745a', '#e8a43a', '#d8c23a', '#6cbf5a', '#3fb3b0', '#5a8fe0', '#b469d8', '#e0568a', '#8a6ae0', '#e0a050'];
    const SEGNAPOSTO = ['🐱', '🐶', '🍬', '🍪', '🎁', '🔔', '⭐', '🎄', '👑', '🎅'];            // finché non ci sono le foto
    const DAMP = .9998, MU = .01, ITER = 4, MAXV = 6;

    let sprites = null, misteri = null, s = 1, dpr = 1;
    const fr = Array.from({ length: N }, (_, i) => {
      const f = (cfg.fratelli || [])[i];
      const o = typeof f === 'string' ? { foto: f } : (f || {});
      const it = { nome: String(o.nome || '').trim(), sopr: String(o.soprannome || '').trim(), foto: o.foto || `media/fratelli/ospite-${i + 1}.jpg`, emoji: o.emoji || SEGNAPOSTO[i], img: new Image(), ok: false };
      it.img.onload = () => { it.ok = true; if (sprites) sprites[i] = faiSprite(i); mostraPosto(i); };
      it.img.src = it.foto;                                                    // se il file non c'è: nessun problema, resta il segnaposto
      return it;
    });

    /* ---------- progressi salvati ---------- */
    const CH = 'calendario-avvento:tavolata:' + (cfg.id || 'tavolata');
    const leggi = () => {
      try { const r = JSON.parse(localStorage.getItem(CH) || 'null'); if (r && Array.isArray(r.seduti) && r.seduti.length === N) return { seduti: Array.from({ length: N }, (_, i) => !!r.seduti[i]), record: Number(r.record) || 0 }; } catch (e) { /* ignora */ }
      return { seduti: Array(N).fill(false), record: 0 };
    };
    const st = leggi();
    const salva = () => { try { localStorage.setItem(CH, JSON.stringify(st)); } catch (e) { /* ignora */ } };

    /* ---------- la tavolata (sopra il gioco): tavolo tondo, piatti stilizzati, i fratelli seduti intorno ---------- */
    const TW = 340, TH = 432, TCX = 170, TCY = 196;                                // misure del disegno (unità); il centro del tavolo
    const ang = k => (-90 + k * 360 / NT) * Math.PI / 180;            // k = posto attorno al tavolo (0..7); gli animali (0 e 1) mangiano a lato
    const PET = [[38, 376, 74, 398], [302, 376, 266, 398]];             // [x foto, y foto, x ciotola, y ciotola]
    const piattiSvg = Array.from({ length: NT }, (_, k) => {
      const i = k + 2;
      const x = TCX + 62 * Math.cos(ang(k)), y = TCY + 62 * Math.sin(ang(k)), r = (ang(k) * 180 / Math.PI + 90).toFixed(1);
      return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r})" class="tav-piatto" data-p="${i}">
        <line x1="-19" y1="-8" x2="-19" y2="9" class="tav-posata"/><line x1="-22" y1="-8" x2="-22" y2="-2" class="tav-posata"/><line x1="-16" y1="-8" x2="-16" y2="-2" class="tav-posata"/>
        <path d="M19 -8 Q24 0 19 9 Z" class="tav-posata tav-coltello"/>
        <circle r="13.5" class="tav-fondo"/><circle r="8.5" class="tav-incavo"/></g>`;
    }).join('');
    const tavolaSvg = `<svg viewBox="0 0 ${TW} ${TH}" aria-hidden="true">
      <defs><radialGradient id="tav-tela" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="#d9363f"/><stop offset="1" stop-color="#8e1620"/></radialGradient></defs>
      <circle cx="${TCX}" cy="${TCY}" r="100" class="tav-legno"/><circle cx="${TCX}" cy="${TCY}" r="94" fill="url(#tav-tela)"/>
      <circle cx="${TCX}" cy="${TCY}" r="88" class="tav-bordo"/>
      ${piattiSvg}
      ${PET.map((q, i) => `<g class="tav-piatto" data-p="${i}" transform="translate(${q[2]} ${q[3]})"><ellipse rx="15" ry="8" class="tav-fondo"/><ellipse rx="10" ry="4.8" class="tav-incavo"/></g>`).join('')}
      <text x="${TCX}" y="${TCY + 11}" text-anchor="middle" font-size="28">🎄</text></svg>`;
    const postiEl = fr.map((_, i) => {
      const k = i - 2, x = i < 2 ? PET[i][0] : TCX + 140 * Math.cos(ang(k)), y = i < 2 ? PET[i][1] : TCY + 146 * Math.sin(ang(k));
      return el('div', { class: 'tav-posto' + (i >= 2 && Math.sin(ang(k)) < -.5 ? ' su' : ''), style: `left:${(x / TW * 100).toFixed(2)}%;top:${(y / TH * 100).toFixed(2)}%` }, el('div', { class: 'tav-faccia' }), el('div', { class: 'tav-nome' }));
    });
    const tavola = el('div', { class: 'tav-tavola' }); tavola.innerHTML = tavolaSvg; tavola.append(...postiEl);
    function mostraPosto(i, nuovo) {
      const p = postiEl[i], fa = p.children[0], no = p.children[1], f = fr[i];
      p.classList.toggle('occupato', st.seduti[i]);
      const piatto = tavola.querySelector(`[data-p="${i}"]`); if (piatto) piatto.classList.toggle('occupato', st.seduti[i]);
      fa.replaceChildren();
      if (st.seduti[i]) {
        if (f.ok) fa.append(el('img', { src: f.foto, alt: f.nome, draggable: 'false' })); else fa.textContent = f.emoji;
        no.textContent = f.nome || ('n° ' + (i + 1));
        if (f.sopr) no.append(el('span', { class: 'tav-sopr', testo: f.sopr }));
      } else { fa.textContent = String(i + 1); no.textContent = ''; }
      if (nuovo && !riduciMovimento) { p.classList.remove('nuovo'); void p.offsetWidth; p.classList.add('nuovo'); }
    }
    postiEl.forEach((_, i) => mostraPosto(i));

    const info = el('p', { class: 'gioco-info', testo: cfg.suggerimento || 'Fondi due palline uguali per scoprire chi si siede a tavola!' });
    const righe = el('p', { class: 'cuori-record' });
    const cv = el('canvas', { class: 'tav-canvas' });
    const ctx = cv.getContext('2d');
    const overlay = el('div', { class: 'tav-ov' }); overlay.hidden = true;
    const box = el('div', { class: 'tav-box' }, cv, overlay);

    /* ---------- stato di gioco ---------- */
    let palle = [], particelle = [], prossima = 0, dopo = 0, aimX = MW / 2, attesa = 0, punti = 0, sopra = 0, finito = false, acc = 0, ultimo = 0, vivo = true, raf = 0, ro = null;
    const scegli = () => { const r = Math.random(); return r < .5 ? 0 : r < .88 ? 1 : 2; };      // cadono solo i tre più piccoli
    const aggiornaRighe = () => { righe.textContent = `Punti: ${punti}  ·  Record: ${st.record}  ·  Seduti: ${st.seduti.filter(Boolean).length}/${N}`; };

    function scopri(t) {
      if (st.seduti[t]) return;
      st.seduti[t] = true; salva(); mostraPosto(t, true);
      const k = st.seduti.filter(Boolean).length, f = fr[t];
      if (k === N) { info.textContent = '🎄 La tavolata è al completo: buon Natale a tutti!'; festa(); }
      else info.textContent = `🪑 ${(f.nome || 'Un nuovo ospite') + (f.sopr ? ' «' + f.sopr + '»' : '')} si è seduto a tavola! (${k}/${N})`;
      aggiornaRighe();
    }

    function nuovaPalla(t, x, y, vx, vy) { return { t, r: R[t], x, y, px: x - vx, py: y - vy, eta: 0, pop: 0, morta: false, urto: false, rt: R[t] }; }
    function lascia() {
      if (finito || attesa > 0) return;
      const t = prossima, r = R[t], x = Math.min(MW - r, Math.max(r, aimX));
      palle.push(nuovaPalla(t, x, 30, 0, 0));
      prossima = dopo; dopo = scegli(); attesa = .55;
    }

    function scintille(x, y, col) {
      if (riduciMovimento) return;
      for (let i = 0; i < 9; i++) { const a = Math.random() * 6.283, v = 40 + Math.random() * 90; particelle.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, vita: .5, col }); }
    }
    function unisci(a, b, nuove) {
      a.morta = b.morta = true;
      const x = (a.x + b.x) / 2, y = (a.y + b.y) / 2;
      if (a.t === N - 1) { punti += 100; scintille(x, y, '#ffe9a0'); return; }          // due "settimi": spariscono e regalano punti
      const n = nuovaPalla(a.t + 1, x, y, 0, 0);
      n.r = Math.max(a.r, b.r); n.pop = 1; n.eta = Math.max(a.eta, b.eta);
      nuove.push(n); punti += (a.t + 2) * (a.t + 2);
      scintille(x, y, COLORI[a.t + 1]);
      scopri(a.t); scopri(a.t + 1); aggiornaRighe();
    }

    /* ---------- fisica: un passo di simulazione ---------- */
    function passo() {
      const L = palle.length;
      for (let i = 0; i < L; i++) {
        const b = palle[i];
        let vx = (b.x - b.px) * DAMP, vy = (b.y - b.py) * DAMP;
        const v = Math.hypot(vx, vy); if (v > MAXV) { vx *= MAXV / v; vy *= MAXV / v; }
        b.px = b.x; b.py = b.y; b.x += vx; b.y += vy + G * H * H;
        b.urto = false; if (b.r < b.rt) b.r = Math.min(b.rt, b.r + 1.2);      // dopo una fusione la pallina cresce piano: niente spinte violente
      }
      for (let it = 0; it < ITER; it++) {
        for (let i = 0; i < L; i++) {
          const a = palle[i];
          for (let j = i + 1; j < L; j++) {
            const b = palle[j], dx = b.x - a.x, dy = b.y - a.y, rr = a.r + b.r, d2 = dx * dx + dy * dy;
            if (d2 >= rr * rr) continue;
            const d = Math.sqrt(d2) || .0001, ov = rr - d, nx = dx / d, ny = dy / d, ma = a.r * a.r, mb = b.r * b.r, wa = mb / (ma + mb), wb = ma / (ma + mb);
            a.urto = b.urto = true; a.x -= nx * ov * wa; a.y -= ny * ov * wa; b.x += nx * ov * wb; b.y += ny * ov * wb;
            const rvx = (b.x - b.px) - (a.x - a.px), rvy = (b.y - b.py) - (a.y - a.py), rn = rvx * nx + rvy * ny, tx = rvx - rn * nx, ty = rvy - rn * ny;
            a.px -= tx * MU * wa; a.py -= ty * MU * wa; b.px += tx * MU * wb; b.py += ty * MU * wb;     // attrito tra le palline
          }
        }
        for (let i = 0; i < L; i++) {                                                       // pareti e pavimento per ultimi: non si può mai uscire dalla vasca
          const b = palle[i];
          if (b.x < b.r) b.x = b.r; else if (b.x > MW - b.r) b.x = MW - b.r;
          if (b.y > MH - b.r) { b.y = MH - b.r; b.urto = true; b.px += (b.x - b.px) * .03; }            // il pavimento frena lo scivolamento
        }
      }
      for (let i = 0; i < L; i++) {
        const b = palle[i];
        if (b.urto) { b.px += (b.x - b.px) * .02; b.py += (b.y - b.py) * .02; }
        const vx = b.x - b.px, vy = b.y - b.py, v = Math.hypot(vx, vy);
        if (v > MAXV) { b.px = b.x - vx * MAXV / v; b.py = b.y - vy * MAXV / v; }          // mai più veloci di così: niente schizzi
      }   // chi urta perde energia: niente rimbalzi
      // fusioni: due uguali che si toccano diventano quella dopo
      const nuove = [];
      for (let i = 0; i < L; i++) {
        const a = palle[i]; if (a.morta) continue;
        for (let j = i + 1; j < L; j++) {
          const b = palle[j]; if (b.morta || b.t !== a.t) continue;
          const dx = b.x - a.x, dy = b.y - a.y, rr = a.r + b.r + .8;
          if (dx * dx + dy * dy <= rr * rr) { unisci(a, b, nuove); break; }
        }
      }
      if (nuove.length || palle.some(b => b.morta)) palle = palle.filter(b => !b.morta).concat(nuove);
    }

    /* ---------- disegno ---------- */
    function faiSprite(i) {
      const D = Math.max(4, Math.ceil(2 * R[i] * s * dpr)), c = document.createElement('canvas'); c.width = c.height = D;
      const x = c.getContext('2d'), r = D / 2, anello = Math.max(2, D * .075), f = fr[i];
      x.fillStyle = COLORI[i]; x.beginPath(); x.arc(r, r, r, 0, 7); x.fill();
      x.save(); x.beginPath(); x.arc(r, r, r - anello, 0, 7); x.clip();
      if (f.ok) {
        const w = f.img.naturalWidth, h = f.img.naturalHeight, l = Math.min(w, h);
        x.drawImage(f.img, (w - l) / 2, (h - l) * .25, l, l, anello, anello, D - 2 * anello, D - 2 * anello);        // ritaglio quadrato, un po' più in alto (i visi)
      } else {
        x.fillStyle = '#fff6e0'; x.fillRect(0, 0, D, D);
        x.font = `${Math.round(D * .5)}px serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(f.emoji, r, r + D * .04);
      }
      x.restore();
      return c;
    }
    function faiMistero(i) {                                                     // pallina non ancora scoperta: solo colore e un punto interrogativo
      const D = Math.max(4, Math.ceil(2 * R[i] * s * dpr)), c = document.createElement('canvas'); c.width = c.height = D;
      const x = c.getContext('2d'), r = D / 2, anello = Math.max(2, D * .075);
      x.fillStyle = COLORI[i]; x.beginPath(); x.arc(r, r, r, 0, 7); x.fill();
      x.fillStyle = '#26382f'; x.beginPath(); x.arc(r, r, r - anello, 0, 7); x.fill();
      x.fillStyle = 'rgba(255,246,224,.85)'; x.font = `bold ${Math.round(D * .55)}px sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('?', r, r + D * .04);
      return c;
    }
    const spr = (t, cx, cy, k, alfa) => {
      const r = R[t] * k; ctx.globalAlpha = alfa; ctx.drawImage(st.seduti[t] ? sprites[t] : misteri[t], cx - r, cy - r, 2 * r, 2 * r); ctx.globalAlpha = 1;
    };
    function disegna(tt) {
      ctx.setTransform(dpr * s, 0, 0, dpr * s, 0, 0);
      const fondo = ctx.createLinearGradient(0, 0, 0, MH); fondo.addColorStop(0, '#1d4631'); fondo.addColorStop(1, '#10261b');
      ctx.fillStyle = fondo; ctx.fillRect(0, 0, MW, MH);
      // linea del pericolo
      ctx.setLineDash([7, 6]); ctx.lineWidth = 2;
      ctx.strokeStyle = sopra > 0 ? `rgba(255,90,90,${.55 + .4 * Math.sin(tt * 9)})` : 'rgba(255,255,255,.22)';
      ctx.beginPath(); ctx.moveTo(0, LINEA); ctx.lineTo(MW, LINEA); ctx.stroke();
      // la palla in mano + la guida
      if (!finito) {
        const r = R[prossima], x = Math.min(MW - r, Math.max(r, aimX));
        spr(prossima, x, 30, 1, attesa > 0 ? .35 : .95);
      }
      ctx.setLineDash([]);
      for (const b of palle) spr(b.t, b.x, b.y, 1 + .3 * b.pop, 1);
      for (const p of particelle) { ctx.globalAlpha = Math.max(0, p.vita * 2); ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, 7); ctx.fill(); }
      ctx.globalAlpha = 1;
      // quello che cadrà dopo
      if (!finito) {
        ctx.fillStyle = 'rgba(255,246,224,.75)'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'right'; ctx.fillText('Poi:', MW - 40, 22);
        spr(dopo, MW - 22, 18, 13 / R[dopo], .9);
      }
    }
    function aggiorna(dt) {                                                      // un pezzo di partita: fisica, fusioni, linea del pericolo
      if (!finito) {
        acc += dt; let n = 0;
        while (acc >= H && n < 8) { passo(); acc -= H; n++; }
        if (n >= 8) acc = 0;
        attesa = Math.max(0, attesa - dt);
        let alto = false;
        for (const b of palle) { b.eta += dt; if (b.pop > 0) b.pop = Math.max(0, b.pop - dt * 4); if (b.eta > 1.3 && b.y - b.r < LINEA) alto = true; }
        sopra = alto ? sopra + dt : Math.max(0, sopra - dt * 1.5);
        if (sopra > 2.2) finisci();
      }
      for (const p of particelle) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; p.vita -= dt; }
      if (particelle.length) particelle = particelle.filter(p => p.vita > 0);
    }
    function frame(now) {
      if (!vivo) return;
      const dt = Math.min(.05, Math.max(0, (now - ultimo) / 1000)); ultimo = now;
      aggiorna(dt);
      disegna(now / 1000);
      raf = requestAnimationFrame(frame);
    }

    function finisci() {
      finito = true;
      if (punti > st.record) { st.record = punti; salva(); }
      aggiornaRighe();
      const completa = st.seduti.every(Boolean);
      const b = el('button', { class: 'bottone', type: 'button', testo: '🔁 Riprova' });
      b.addEventListener('click', ricomincia);
      overlay.replaceChildren(
        el('p', { class: 'orda-tit', testo: '🍽️ La vasca è piena!' }),
        el('p', { testo: `Punti: ${punti}  ·  Record: ${st.record}` }),
        el('p', { testo: completa ? 'La tavolata è al completo 🎄' : `A tavola ci sono ${st.seduti.filter(Boolean).length} su ${N}: i posti restano tuoi, riprova!` }), b);
      overlay.hidden = false;
    }
    function ricomincia() {
      palle = []; particelle = []; punti = 0; sopra = 0; finito = false; acc = 0; prossima = scegli(); dopo = scegli(); attesa = .3;
      overlay.hidden = true; aggiornaRighe();
      if (!st.seduti.every(Boolean)) info.textContent = cfg.suggerimento || 'Fondi due palline uguali per scoprire chi si siede a tavola!';
    }

    /* ---------- comandi ---------- */
    const mondoX = e => { const r = cv.getBoundingClientRect(); return (e.clientX - r.left) / (r.width || 1) * MW; };
    cv.addEventListener('pointerdown', e => { e.preventDefault(); aimX = mondoX(e); try { cv.setPointerCapture(e.pointerId); } catch (err) { /* ignora */ } });
    cv.addEventListener('pointermove', e => { aimX = mondoX(e); });
    cv.addEventListener('pointerup', e => { aimX = mondoX(e); lascia(); });
    cv.addEventListener('contextmenu', e => e.preventDefault());
    const tasto = e => {
      if (e.key === 'ArrowLeft') { aimX -= 10; e.preventDefault(); }
      else if (e.key === 'ArrowRight') { aimX += 10; e.preventDefault(); }
      else if (e.key === ' ' || e.key === 'ArrowDown') { lascia(); e.preventDefault(); }
    };
    window.addEventListener('keydown', tasto);
    inPulizia(() => { vivo = false; cancelAnimationFrame(raf); window.removeEventListener('keydown', tasto); if (ro) ro.disconnect(); });

    function layout() {
      const W = box.clientWidth; if (!W) return false;
      dpr = Math.min(window.devicePixelRatio || 1, 2.5); s = W / MW;
      cv.width = Math.round(W * dpr); cv.height = Math.round(MH * s * dpr); cv.style.height = (MH * s) + 'px';
      sprites = R.map((_, i) => faiSprite(i)); misteri = R.map((_, i) => faiMistero(i));
      return true;
    }
    function avvia() {
      if (!vivo) return;
      if (!layout()) { requestAnimationFrame(avvia); return; }
      if (window.ResizeObserver) { let w0 = box.clientWidth; ro = new ResizeObserver(() => { if (box.clientWidth && Math.abs(box.clientWidth - w0) > 1) { w0 = box.clientWidth; layout(); } }); ro.observe(box); }
      prossima = scegli(); dopo = scegli(); attesa = .3; aggiornaRighe();
      ultimo = performance.now(); raf = requestAnimationFrame(frame);
    }
    requestAnimationFrame(avvia);

    const bAzzera = el('button', { class: 'posti-togli', type: 'button', testo: 'Rimetti tutti in piedi' });
    bAzzera.addEventListener('click', () => {
      if (!confirm('Far alzare tutti dalla tavolata e ricominciare da capo?')) return;
      st.seduti.fill(false); st.record = 0; salva(); postiEl.forEach((_, i) => mostraPosto(i)); ricomincia();
    });
    return el('div', { class: 'tav' }, tavola, info, righe, box, el('div', { style: 'text-align:center;margin-top:8px' }, bAzzera));
  }

  /* ------------------------------------------------------- GATTINI (Tetris con i gatti) */
  // Un Tetris in cui ogni tessera è un gattino che si "versa" in una forma strana (i gatti prendono tutte le forme!).
  // Ogni gatto ha la testa (con orecchie e baffi), il corpo e la coda; quando una riga si completa i gatti fanno "Miao!".
  // Comandi: tasti freccia / spazio, bottoni sotto, oppure sul campo: trascina per spostare, tocca per girare, scatta in giù per farlo cadere.
  function gattini(cfg) {
    const C = 10, RW = 20;
    const FORME = [                                                          // celle di ogni forma; la prima è la TESTA, l'ultima la CODA
      { n: 'I', c: [[0, 0], [1, 0], [2, 0], [3, 0]], p: [1.5, .5] }, { n: 'O', c: [[0, 0], [1, 0], [0, 1], [1, 1]], p: null },
      { n: 'T', c: [[0, 0], [1, 0], [2, 0], [1, 1]], p: [1, 1] }, { n: 'S', c: [[1, 0], [2, 0], [0, 1], [1, 1]], p: [1, 1] },
      { n: 'Z', c: [[0, 0], [1, 0], [1, 1], [2, 1]], p: [1, 1] }, { n: 'J', c: [[0, 0], [0, 1], [1, 1], [2, 1]], p: [1, 1] },
      { n: 'L', c: [[2, 0], [0, 1], [1, 1], [2, 1]], p: [1, 1] }];
    const PELI = [['#e8a04a', '#a8641a'], ['#a3acb6', '#68717c'], ['#3d3d47', '#1f1f27'], ['#f6f0e4', '#c9bea8'], ['#d9a066', '#fff2dc'], ['#c9b08a', '#5a3e28'], ['#e8c46c', '#b88a2a']];
    const MIAO = ['Miao!', 'Prrr…', 'Mrrau!', 'Miao miao!'];
    const CH = 'calendario-avvento:gattini:record';
    const info = el('p', { class: 'gioco-info', testo: cfg.suggerimento || 'Completa le righe: i gatti si adattano a ogni forma!' });
    const righe = el('p', { class: 'cuori-record' });
    const cv = el('canvas', { class: 'gat-canvas' }), ctx = cv.getContext('2d');
    const cvN = el('canvas', { class: 'gat-next', width: '88', height: '60' }), ctxN = cvN.getContext('2d');
    const overlay = el('div', { class: 'gat-ov' }); overlay.hidden = true;
    const box = el('div', { class: 'gat-box' }, cv, overlay);

    let grid, pezzo, prossimo, sacco = [], punti = 0, nRighe = 0, livello = 1, caduta = 0, finito = false, anim = null, miao = null;
    let W = 300, s = 30, dpr = 1, raf = 0, ultimo = 0, vivo = true, ro = null, record = 0, tt = 0;
    try { record = Number(localStorage.getItem(CH)) || 0; } catch (e) { /* ignora */ }
    const intervallo = () => Math.max(.07, .8 - (livello - 1) * .07);

    const nuovaGriglia = () => Array.from({ length: RW }, () => Array(C).fill(null));
    function prendi() {                                                     // un "sacchetto" con tutte e 7 le forme, mescolato
      if (!sacco.length) sacco = mescola([0, 1, 2, 3, 4, 5, 6]);
      const k = sacco.pop(), f = FORME[k];
      return { k, cells: f.c.map((q, i) => [q[0], q[1], i]), x: 3, y: 0 };      // [dx, dy, ruolo]
    }
    const urta = (cells, x, y) => cells.some(([dx, dy]) => { const cx = x + dx, cy = y + dy; return cx < 0 || cx >= C || cy >= RW || (cy >= 0 && grid[cy][cx]); });
    function muovi(dx, dy) { if (finito || anim) return false; if (urta(pezzo.cells, pezzo.x + dx, pezzo.y + dy)) return false; pezzo.x += dx; pezzo.y += dy; return true; }
    function gira() {
      if (finito || anim) return;
      const p = FORME[pezzo.k].p; if (!p) return;
      const nc = pezzo.cells.map(([x, y, r]) => [p[0] - (y - p[1]), p[1] + (x - p[0]), r]);
      for (const k of [0, -1, 1, -2, 2]) if (!urta(nc, pezzo.x + k, pezzo.y)) { pezzo.cells = nc; pezzo.x += k; return; }
    }
    const cadutaDolce = () => { if (muovi(0, 1)) { punti += 1; caduta = 0; aggiorna(); } };
    function cadutaForte() {
      if (finito || anim) return;
      let n = 0; while (muovi(0, 1)) n++;
      punti += 2 * n; blocca();
    }
    function blocca() {
      for (const [dx, dy, r] of pezzo.cells) { const cy = pezzo.y + dy; if (cy >= 0) grid[cy][pezzo.x + dx] = { k: pezzo.k, r }; }
      const piene = []; for (let y = 0; y < RW; y++) if (grid[y].every(Boolean)) piene.push(y);
      if (piene.length) { anim = { righe: piene, t: 0 }; miao = { t: 0, testo: MIAO[Math.floor(Math.random() * MIAO.length)], n: piene.length }; }
      else nascita();
      aggiorna();
    }
    function nascita() {
      pezzo = prossimo; prossimo = prendi(); caduta = 0;
      if (urta(pezzo.cells, pezzo.x, pezzo.y)) finisci();
      disegnaProssimo();
    }
    function togliRighe() {
      const r = anim.righe, n = r.length;
      grid = grid.filter((_, y) => !r.includes(y)); while (grid.length < RW) grid.unshift(Array(C).fill(null));
      nRighe += n; punti += [0, 100, 300, 500, 800][n] * livello; livello = 1 + Math.floor(nRighe / 10);
      if (n === 4) festa();
      anim = null; nascita(); aggiorna();
    }
    function finisci() {
      finito = true;
      if (punti > record) { record = punti; try { localStorage.setItem(CH, String(record)); } catch (e) { /* ignora */ } }
      const b = el('button', { class: 'bottone', type: 'button', testo: '🔁 Riprova' }); b.addEventListener('click', ricomincia);
      overlay.replaceChildren(el('p', { class: 'orda-tit', testo: '😿 La vasca dei gatti è piena!' }), el('p', { testo: `Punti: ${punti}  ·  Righe: ${nRighe}  ·  Record: ${record}` }), b);
      overlay.hidden = false; aggiorna();
    }
    function ricomincia() {
      grid = nuovaGriglia(); sacco = []; punti = 0; nRighe = 0; livello = 1; finito = false; anim = null; miao = null;
      prossimo = prendi(); nascita(); overlay.hidden = true; aggiorna();
    }
    const aggiorna = () => { righe.textContent = `Punti: ${punti}  ·  Righe: ${nRighe}  ·  Livello: ${livello}  ·  Record: ${Math.max(record, punti)}`; };

    /* ---------- il gatto ---------- */
    function gatto(x, c, px, py, sz, k, ruolo, felice) {
      const [pelo, segno] = PELI[k], rr = sz * .3, i = sz * .06;
      c.save(); c.translate(px, py);
      c.fillStyle = pelo; c.beginPath(); c.roundRect(i, i, sz - 2 * i, sz - 2 * i, rr); c.fill();
      c.strokeStyle = segno; c.lineWidth = Math.max(1, sz * .07); c.lineCap = 'round';
      if (k === 3 || k === 4) { c.fillStyle = k === 4 ? '#3d3d47' : segno; c.globalAlpha = .55; c.beginPath(); c.arc(sz * .28, sz * .7, sz * .16, 0, 7); c.arc(sz * .74, sz * .32, sz * .13, 0, 7); c.fill(); c.globalAlpha = 1; }
      else for (let q = 0; q < 3; q++) { c.beginPath(); c.moveTo(sz * (.25 + q * .25), sz * .1); c.lineTo(sz * (.2 + q * .25), sz * .3); c.stroke(); }
      if (ruolo === 0) {                                                  // testa: orecchie, occhi, naso, baffi
        c.fillStyle = pelo; c.strokeStyle = segno;
        for (const sx of [.2, .8]) { c.beginPath(); c.moveTo(sz * (sx - .15), sz * .3); c.lineTo(sz * sx, -sz * .02); c.lineTo(sz * (sx + .15), sz * .3); c.closePath(); c.fill(); c.stroke(); }
        c.fillStyle = pelo; c.beginPath(); c.roundRect(i, i, sz - 2 * i, sz - 2 * i, rr); c.fill();
        for (const ex of [.3, .7]) {
          if (felice) { c.strokeStyle = '#2a1a10'; c.lineWidth = Math.max(1.5, sz * .08); c.beginPath(); c.arc(sz * ex, sz * .5, sz * .09, Math.PI, 0); c.stroke(); }
          else { c.fillStyle = '#d8f060'; c.beginPath(); c.ellipse(sz * ex, sz * .46, sz * .11, sz * .13, 0, 0, 7); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.ellipse(sz * ex, sz * .46, sz * .035, sz * .1, 0, 0, 7); c.fill(); }
        }
        c.fillStyle = '#e88aa0'; c.beginPath(); c.moveTo(sz * .43, sz * .64); c.lineTo(sz * .57, sz * .64); c.lineTo(sz * .5, sz * .72); c.closePath(); c.fill();
        c.strokeStyle = 'rgba(40,30,20,.55)'; c.lineWidth = Math.max(1, sz * .035);
        for (const d of [-1, 1]) for (const dy of [-.03, .05]) { c.beginPath(); c.moveTo(sz * (.5 + d * .13), sz * (.7 + dy)); c.lineTo(sz * (.5 + d * .36), sz * (.7 + dy * 3)); c.stroke(); }
      } else if (ruolo === 3) {                                           // coda: una codina che si arriccia
        c.strokeStyle = segno; c.lineWidth = Math.max(2, sz * .12);
        c.beginPath(); c.arc(sz * .62, sz * .62, sz * .2, Math.PI * .9, Math.PI * 2.1); c.stroke();
        c.fillStyle = '#f2c8d0'; c.beginPath(); c.arc(sz * .3, sz * .35, sz * .07, 0, 7); c.arc(sz * .42, sz * .3, sz * .07, 0, 7); c.fill();
      }
      c.restore();
    }

    /* ---------- disegno ---------- */
    function disegna() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#2a2233'; ctx.fillRect(0, 0, W, s * RW);
      ctx.strokeStyle = 'rgba(255,255,255,.06)'; ctx.lineWidth = 1;
      for (let x = 1; x < C; x++) { ctx.beginPath(); ctx.moveTo(x * s, 0); ctx.lineTo(x * s, s * RW); ctx.stroke(); }
      for (let y = 1; y < RW; y++) { ctx.beginPath(); ctx.moveTo(0, y * s); ctx.lineTo(W, y * s); ctx.stroke(); }
      const lamp = anim ? anim.righe : [];
      for (let y = 0; y < RW; y++) for (let x = 0; x < C; x++) { const g = grid[y][x]; if (g) gatto(null, ctx, x * s, y * s, s, g.k, g.r, lamp.includes(y)); }
      if (pezzo && !finito && !anim) {
        let fy = pezzo.y; while (!urta(pezzo.cells, pezzo.x, fy + 1)) fy++;       // ombra: dove cadrebbe
        if (fy > pezzo.y) { ctx.globalAlpha = .18; for (const [dx, dy] of pezzo.cells) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect((pezzo.x + dx) * s + 2, (fy + dy) * s + 2, s - 4, s - 4, s * .28); ctx.fill(); } ctx.globalAlpha = 1; }
        for (const [dx, dy, r] of pezzo.cells) if (pezzo.y + dy >= 0) gatto(null, ctx, (pezzo.x + dx) * s, (pezzo.y + dy) * s, s, pezzo.k, r, false);
      }
      if (anim) {
        for (const y of anim.righe) { ctx.fillStyle = `rgba(255,255,255,${.35 * Math.abs(Math.sin(anim.t * 14))})`; ctx.fillRect(0, y * s, W, s); }
        if (miao) { ctx.save(); ctx.font = `bold ${Math.round(s * 1.1)}px Georgia, serif`; ctx.textAlign = 'center'; ctx.fillStyle = '#ffe9a0'; ctx.strokeStyle = '#7d1219'; ctx.lineWidth = 4;
          const yy = anim.righe[0] * s - miao.t * 40; ctx.strokeText(miao.testo, W / 2, yy); ctx.fillText(miao.testo, W / 2, yy); ctx.restore(); }
      }
    }
    function disegnaProssimo() {
      ctxN.setTransform(1, 0, 0, 1, 0, 0); ctxN.clearRect(0, 0, 88, 60);
      const q = 15, cs = prossimo.cells, ox = 44 - ((Math.max(...cs.map(a => a[0])) + 1) * q) / 2 - Math.min(...cs.map(a => a[0])) * q, oy = 30 - ((Math.max(...cs.map(a => a[1])) + 1) * q) / 2 - Math.min(...cs.map(a => a[1])) * q + 0;
      for (const [dx, dy, r] of cs) gatto(null, ctxN, ox + dx * q, oy + dy * q, q, prossimo.k, r, false);
    }
    function frame(now) {
      if (!vivo) return;
      const dt = Math.min(.05, Math.max(0, (now - ultimo) / 1000)); ultimo = now; tt += dt;
      if (anim) { anim.t += dt; if (miao) miao.t += dt; if (anim.t > .4) togliRighe(); }
      else if (!finito) { caduta += dt; while (caduta >= intervallo() && !anim && !finito) { caduta -= intervallo(); if (!muovi(0, 1)) { blocca(); break; } } }
      disegna(); raf = requestAnimationFrame(frame);
    }

    /* ---------- comandi ---------- */
    const tasto = e => {
      const m = { ArrowLeft: () => muovi(-1, 0), ArrowRight: () => muovi(1, 0), ArrowDown: cadutaDolce, ArrowUp: gira, ' ': cadutaForte }[e.key];
      if (m) { e.preventDefault(); m(); }
    };
    window.addEventListener('keydown', tasto);
    let g0 = null;                                                        // gesto sul campo
    cv.addEventListener('pointerdown', e => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (er) { /* ignora */ } g0 = { x: e.clientX, y: e.clientY, t: performance.now(), px: e.clientX, mosso: false }; });
    cv.addEventListener('pointermove', e => {
      if (!g0) return;
      const cs = cv.getBoundingClientRect().width / C;
      while (e.clientX - g0.px > cs * .9) { muovi(1, 0); g0.px += cs * .9; g0.mosso = true; }
      while (g0.px - e.clientX > cs * .9) { muovi(-1, 0); g0.px -= cs * .9; g0.mosso = true; }
    });
    cv.addEventListener('pointerup', e => {
      if (!g0) return; const cs = cv.getBoundingClientRect().width / C, dy = e.clientY - g0.y, dt = performance.now() - g0.t, dx = Math.abs(e.clientX - g0.x);
      if (dy > cs * 3 && dt < 450 && dy > dx * 1.5) cadutaForte();
      else if (!g0.mosso && dx < 10 && Math.abs(dy) < 10 && dt < 300) gira();
      g0 = null;
    });
    cv.addEventListener('pointercancel', () => { g0 = null; });
    cv.addEventListener('contextmenu', e => e.preventDefault());
    function ripeti(btn, fn) {
      let iv = 0, to = 0; const ferma = () => { clearTimeout(to); clearInterval(iv); };
      btn.addEventListener('pointerdown', e => { e.preventDefault(); fn(); if (btn.dataset.rep) to = setTimeout(() => { iv = setInterval(fn, 85); }, 260); });
      for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) btn.addEventListener(ev, ferma);
      inPulizia(ferma); return btn;
    }
    const bott = (t, rep, fn, label) => ripeti(el('button', { class: 'gat-b', type: 'button', 'aria-label': label, testo: t, 'data-rep': rep ? '1' : null }), fn);
    const comandi = el('div', { class: 'gat-comandi' }, bott('◀', true, () => muovi(-1, 0), 'Sinistra'), bott('⟳', false, gira, 'Gira'), bott('▶', true, () => muovi(1, 0), 'Destra'), bott('▼', true, cadutaDolce, 'Giù'), bott('⤓', false, cadutaForte, 'Fai cadere'));

    function layout() {
      const w = box.clientWidth; if (!w) return false;
      dpr = Math.min(window.devicePixelRatio || 1, 2.5); s = Math.floor(w / C); W = s * C;
      cv.width = Math.round(W * dpr); cv.height = Math.round(s * RW * dpr); cv.style.width = W + 'px'; cv.style.height = (s * RW) + 'px';
      return true;
    }
    inPulizia(() => { vivo = false; cancelAnimationFrame(raf); window.removeEventListener('keydown', tasto); if (ro) ro.disconnect(); });
    function avvia() {
      if (!vivo) return;
      if (!layout()) { requestAnimationFrame(avvia); return; }
      if (window.ResizeObserver) { let w0 = box.clientWidth; ro = new ResizeObserver(() => { if (box.clientWidth && Math.abs(box.clientWidth - w0) > 1) { w0 = box.clientWidth; layout(); } }); ro.observe(box); }
      ricomincia(); ultimo = performance.now(); raf = requestAnimationFrame(frame);
    }
    requestAnimationFrame(avvia);
    return el('div', { class: 'gat' }, info, el('div', { class: 'gat-testa' }, righe, cvN), box, comandi);
  }

  /* ------------------------------------------------------ QUIZ SU DI LUI (lo scrive lui, lo fai tu) */
  // Due parti nella stessa casella: "Modifica il quiz" (lui scrive domande sui suoi gusti, con le risposte giuste) e "Fai il quiz"
  // (le domande arrivano mescolate e si vede quanto ci si ricorda!). Domande a scelta (2-4 risposte, una giusta) oppure a risposta
  // libera (una sola risposta scritta, confrontata senza badare a maiuscole e accenti). Tutto resta salvato sul telefono; c'è anche
  // un codice da copiare/incollare per portare il quiz su un altro telefono.
  function quizlui(cfg) {
    const CH = 'calendario-avvento:quizlui:' + (cfg.id || 'quiz');
    const SUGG = cfg.suggerimenti || ['Qual è il mio colore preferito?', 'Qual è il mio cibo preferito?', 'Cosa ordino sempre in pizzeria?', 'Qual è il mio film preferito?',
      'Qual è la mia canzone del momento?', 'Dove sogno di andare in vacanza?', 'Qual è il mio animale preferito?', 'Com\'è la mia colazione perfetta?',
      'Qual è la mia stagione preferita?', 'Qual è la cosa che dimentico sempre?'];
    const VERDETTI = cfg.verdetti || [[100, 'Perfetto! Altro che dimenticone 😎'], [70, 'Quasi quasi! Qualche dimenticanza, ma ci sei 💛'], [40, 'Hmm… il tuo lato dimenticone colpisce ancora 😅'], [0, 'Sei un dimenticone confermato 🫠 (si rimedia con tante coccole)']];
    const norm = t => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
    const valida = x => x && typeof x.q === 'string' && x.q.trim() && Array.isArray(x.o) && x.o.length >= 1 && x.o.every(o => typeof o === 'string' && o.trim());
    let d = { domande: [], record: 0 };
    try { const r = JSON.parse(localStorage.getItem(CH) || 'null'); if (r && Array.isArray(r.domande)) d = { domande: r.domande.filter(valida).map(x => ({ q: x.q.trim(), o: x.o.map(o => o.trim()), c: x.o.length > 1 ? Math.min(Math.max(0, x.c | 0), x.o.length - 1) : 0 })), record: Number(r.record) || 0 }; } catch (e) { /* ignora */ }
    const salva = () => { try { localStorage.setItem(CH, JSON.stringify(d)); } catch (e) { /* ignora */ } };
    const radice = el('div', { class: 'qz' });
    const vista = (...n) => { radice.replaceChildren(...n); radice.scrollIntoView({ block: 'nearest' }); };
    const btn = (t, f, cls = 'bottone') => { const b = el('button', { class: cls, type: 'button', testo: t }); b.addEventListener('click', f); return b; };

    /* ---------- schermata iniziale ---------- */
    function home() {
      const n = d.domande.length;
      vista(
        el('p', { class: 'gioco-info', testo: cfg.intro || 'Un quiz su di te: lo scrivi tu, poi lo faccio io. Vediamo se mi ricordo tutto!' }),
        el('p', { class: 'cuori-record', testo: n ? `Domande: ${n}  ·  Record: ${d.record}/${n}` : 'Ancora nessuna domanda: comincia da "Modifica il quiz".' }),
        el('div', { class: 'estr-bottoni' }, btn('✏️ Modifica il quiz', editor, 'bottone secondario'), (() => { const b = btn('🎯 Fai il quiz', gioca); b.disabled = !n; return b; })()),
        el('div', { style: 'text-align:center;margin-top:10px' }, btn('📋 Copia il quiz', copia, 'posti-togli'), el('span', { testo: '  ·  ' }), btn('📥 Incolla un quiz', importa, 'posti-togli')));
    }

    /* ---------- editor ---------- */
    function editor(msg) {
      const lista = el('div', { class: 'qz-lista' });
      d.domande.forEach((x, i) => {
        const risp = x.o.length === 1 ? `✍️ risposta libera: ${x.o[0]}` : x.o.map((o, j) => (j === x.c ? '✅ ' : '▫️ ') + o).join('\n');
        const t = btn('Togli', () => { if (!confirm('Togliere questa domanda?')) return; d.domande.splice(i, 1); salva(); editor(); }, 'posti-togli');
        lista.append(el('div', { class: 'qz-card' }, el('div', { class: 'qz-q', testo: `${i + 1}. ${x.q}` }), el('div', { class: 'qz-r', testo: risp }), t));
      });
      const dom = el('input', { class: 'estr-campo', type: 'text', maxlength: '120', placeholder: 'La domanda (es. Qual è il mio colore preferito?)', style: 'width:100%;box-sizing:border-box' });
      const chips = el('div', { class: 'posti-chip-riga' }, SUGG.filter(s => !d.domande.some(x => x.q === s)).slice(0, 6).map(s => { const c = el('button', { class: 'posti-chip', type: 'button', testo: s }); c.addEventListener('click', () => { dom.value = s; dom.focus(); }); return c; }));
      const righe = [0, 1, 2, 3].map(i => {
        const r = el('input', { type: 'radio', name: 'qz-giusta', value: String(i) }); if (i === 0) r.checked = true;
        const t = el('input', { class: 'estr-campo', type: 'text', maxlength: '80', placeholder: i === 0 ? 'Risposta giusta' : 'Altra risposta (facoltativa)', style: 'flex:1;min-width:0' });
        return { r, t, riga: el('label', { class: 'qz-opt' }, r, t) };
      });
      const err = el('p', { class: 'gioco-info', testo: msg || '' });
      const aggiungi = btn('➕ Aggiungi la domanda', () => {
        const q = dom.value.trim(), o = righe.map((x, i) => ({ t: x.t.value.trim(), i })).filter(x => x.t), sel = righe.findIndex(x => x.r.checked);
        if (!q) { err.textContent = 'Scrivi la domanda.'; return; }
        if (!o.length) { err.textContent = 'Scrivi almeno la risposta giusta.'; return; }
        if (o.length > 1 && !o.some(x => x.i === sel)) { err.textContent = 'Seleziona (il pallino) la risposta giusta, scritta in una casella piena.'; return; }
        d.domande.push({ q, o: o.map(x => x.t), c: o.length > 1 ? o.findIndex(x => x.i === sel) : 0 }); salva(); editor('✅ Domanda aggiunta!');
      });
      vista(el('p', { class: 'gioco-info', testo: 'Scrivi le domande sui tuoi gusti. Con 2–4 risposte è a scelta (il pallino segna quella giusta); con una sola è a risposta libera.' }),
        lista, el('div', { class: 'qz-form' }, el('p', { class: 'qz-tit', testo: 'Nuova domanda' }), dom, chips, righe.map(x => x.riga), err, aggiungi),
        el('div', { style: 'text-align:center;margin-top:10px' }, btn('← Fatto', home, 'bottone secondario')));
    }

    /* ---------- si gioca ---------- */
    function gioca() {
      const ord = mescola(d.domande.map((_, i) => i)); let k = 0, giuste = 0;
      function domanda() {
        const x = d.domande[ord[k]], testa = el('p', { class: 'cuori-record', testo: `Domanda ${k + 1} di ${ord.length}  ·  Giuste: ${giuste}` });
        const fb = el('div', { class: 'qz-fb' });
        const chiudi = ok => {
          if (ok) giuste++;
          fb.replaceChildren(el('p', { class: ok ? 'qz-ok' : 'qz-no', testo: ok ? '✅ Giusto!' : `❌ Era: ${x.o[x.c]}` }), btn(k + 1 < ord.length ? 'Avanti →' : 'Vedi il risultato', () => { k++; k < ord.length ? domanda() : fine(); }));
          if (ok) festa();
        };
        let cmd;
        if (x.o.length > 1) {
          const giusta = x.o[x.c];
          cmd = el('div', { class: 'qz-opzioni' }, mescola(x.o).map(o => { const b = btn(o, () => { for (const q of cmd.children) q.disabled = true; b.classList.add(o === giusta ? 'qz-giusta' : 'qz-sbagliata'); chiudi(o === giusta); }, 'bottone secondario'); return b; }));
        } else {
          const campo = el('input', { class: 'estr-campo', type: 'text', placeholder: 'La tua risposta', maxlength: '80', style: 'width:100%;box-sizing:border-box' });
          const vai = btn('Rispondi', () => { if (!campo.value.trim()) return; campo.disabled = vai.disabled = true; const a = norm(campo.value), g = norm(x.o[0]); chiudi(a === g || (g.length > 3 && (a.includes(g) || g.includes(a)) && Math.abs(a.length - g.length) <= 3)); });
          campo.addEventListener('keydown', e => { if (e.key === 'Enter') vai.click(); });
          cmd = el('div', { class: 'qz-opzioni' }, campo, vai);
        }
        vista(testa, el('div', { class: 'qz-dom', testo: x.q }), cmd, fb);
      }
      function fine() {
        const n = ord.length, pct = Math.round(100 * giuste / n), nuovo = giuste > d.record;
        if (nuovo) { d.record = giuste; salva(); }
        if (pct === 100) festa();
        vista(el('p', { class: 'qz-dom', testo: `${giuste} su ${n}` }), el('p', { class: 'gioco-info', testo: (VERDETTI.find(v => pct >= v[0]) || VERDETTI[VERDETTI.length - 1])[1] }),
          el('p', { class: 'cuori-record', testo: nuovo ? '🏆 Nuovo record!' : `Record: ${d.record}/${n}` }),
          el('div', { class: 'estr-bottoni' }, btn('🔁 Rifai il quiz', gioca), btn('← Indietro', home, 'bottone secondario')));
      }
      domanda();
    }

    /* ---------- copia / incolla (per usare il quiz su un altro telefono) ---------- */
    const codifica = () => btoa(unescape(encodeURIComponent(JSON.stringify(d.domande))));
    function copia() {
      if (!d.domande.length) { alert('Il quiz è ancora vuoto.'); return; }
      const c = codifica();
      (navigator.clipboard ? navigator.clipboard.writeText(c) : Promise.reject()).then(() => alert('Codice copiato! Incollalo con "Incolla un quiz" sull\'altro telefono.'))
        .catch(() => { importa(c, true); });
    }
    function importa(testo, soloMostra) {
      const area = el('textarea', { class: 'estr-campo', rows: '5', placeholder: 'Incolla qui il codice del quiz', style: 'width:100%;box-sizing:border-box' }); if (typeof testo === 'string') area.value = testo;
      const err = el('p', { class: 'gioco-info', testo: soloMostra ? 'Copia il codice qui sotto (tieni premuto → Seleziona tutto → Copia).' : 'Attenzione: il quiz importato sostituisce quello di adesso.' });
      vista(err, area, el('div', { class: 'estr-bottoni' }, soloMostra ? null : btn('Importa', () => {
        try { const arr = JSON.parse(decodeURIComponent(escape(atob(area.value.trim())))); const buone = arr.filter(valida); if (!buone.length) throw 0; d.domande = buone.map(x => ({ q: x.q.trim(), o: x.o.map(o => o.trim()), c: x.o.length > 1 ? Math.min(Math.max(0, x.c | 0), x.o.length - 1) : 0 })); salva(); home(); }
        catch (e) { err.textContent = 'Codice non valido: controlla di averlo copiato tutto.'; }
      }), btn('← Indietro', home, 'bottone secondario')));
    }

    home();
    return radice;
  }

  /* ------------------------------------------------------------ LETTERA (busta animata) */
  // Una busta con il sigillo: si tocca, la patta si apre, la lettera esce e si legge riga per riga, scritta in un carattere da
  // "lettering" (corsivi calligrafici dell'iPhone/Mac). Il testo si scrive in contenuti.js (vedi la guida in cima a quel file).
  function lettera(cfg) {
    const paragrafi = String(cfg.testo || '').split(/\n\s*\n/).map(t => t.trim()).filter(Boolean);
    const scena = el('div', { class: 'let-scena' });
    const sigillo = el('button', { class: 'let-sigillo', type: 'button', 'aria-label': 'Apri la lettera', testo: cfg.sigillo || '❤️' });
    const carta = el('div', { class: 'let-carta' }, el('div', { class: 'let-carta-righe' }));
    const busta = el('div', { class: 'let-busta' }, el('div', { class: 'let-dietro' }), carta, el('div', { class: 'let-davanti' }), el('div', { class: 'let-patta' }), sigillo);
    const invito = el('p', { class: 'gioco-info', testo: cfg.invito || 'Tocca il sigillo per aprire ✉️' });
    const foglio = el('article', { class: 'let-foglio' }); foglio.hidden = true;
    const timer = [];
    inPulizia(() => timer.forEach(clearTimeout));

    function riempi() {
      const righe = [];
      if (cfg.destinatario) righe.push(el('p', { class: 'let-dest let-riga', testo: cfg.destinatario }));
      if (paragrafi.length) paragrafi.forEach(p => righe.push(el('p', { class: 'let-corpo let-riga', testo: p })));
      else righe.push(el('p', { class: 'let-corpo let-riga let-vuota', testo: 'La lettera è ancora da scrivere… ✍️' }));
      if (cfg.firma) righe.push(el('p', { class: 'let-firma let-riga', testo: cfg.firma }));
      righe.forEach((r, i) => r.style.animationDelay = (.5 + i * .55) + 's');
      const chiudi = el('button', { class: 'bottone secondario', type: 'button', testo: '✉️ Richiudi la busta' });
      chiudi.addEventListener('click', richiudi);
      foglio.replaceChildren(el('div', { class: 'let-fregio', testo: '❦' }), ...righe, el('div', { style: 'text-align:center;margin-top:18px' }, chiudi));
    }
    function apri() {
      if (scena.classList.contains('apri')) return;
      scena.classList.add('apri'); sigillo.disabled = true; invito.textContent = '';
      riempi();
      timer.push(setTimeout(() => {
        busta.hidden = true; foglio.hidden = false; scena.classList.add('letta');
        foglio.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }, 1900));
    }
    function richiudi() {
      foglio.hidden = true; busta.hidden = false; scena.classList.remove('apri', 'letta'); sigillo.disabled = false; invito.textContent = cfg.invito || 'Tocca il sigillo per aprire ✉️';
      busta.scrollIntoView({ block: 'nearest' });
    }
    sigillo.addEventListener('click', apri);
    busta.addEventListener('click', apri);
    scena.append(busta, foglio);
    return el('div', { class: 'let' }, invito, scena);
  }

  /* ------------------------------------------------ REGALO DIFFICILE (stile Cooking Mama) */
  // Una scatola chiusa in sei modi, uno più fastidioso dell'altro: sciogliere il fiocco, tagliare il nastro adesivo, grattare via la carta,
  // girare la chiave del lucchetto, staccare il sigillo e far saltare il coperchio. Alla fine c'è il buono (si può "usare" una volta).
  function regalo(cfg) {
    const B = Object.assign({ titolo: 'Scegli il film', testo: 'senza lamentele da parte mia', nota: 'Valido per una serata film: scegli tu, io non fiato.', firma: '' }, cfg.buono || {});
    const CH = 'calendario-avvento:regalo:' + (cfg.id || 'regalo');
    let mem = {}; try { mem = JSON.parse(localStorage.getItem(CH) || '{}') || {}; } catch (e) { mem = {}; }
    const salva = () => { try { localStorage.setItem(CH, JSON.stringify(mem)); } catch (e) { /* ignora */ } };
    const BRAVO = ['Perfetto! ✨', 'Che manualità! 👏', 'Bravissimo! 🌟', 'Wow, che precisione! 🎯', 'Ancora uno! 💪', 'Quasi fatto… 😏'];
    const timer = []; let raf = 0, vivo = true;
    inPulizia(() => { vivo = false; timer.forEach(clearTimeout); cancelAnimationFrame(raf); });

    const SVGT = (a, ...c) => `<svg viewBox="0 0 320 300" class="reg-svg" aria-hidden="true">${a}</svg>`;
    const sotto = `<defs><linearGradient id="reg-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8a1426"/><stop offset="1" stop-color="#5c0c18"/></linearGradient></defs>
      <ellipse cx="160" cy="268" rx="120" ry="12" fill="rgba(0,0,0,.35)"/>
      <rect x="60" y="140" width="200" height="120" rx="6" fill="url(#reg-g)"/><rect x="150" y="140" width="20" height="120" fill="#e8c067" opacity=".9"/>
      <g id="reg-coperchio"><rect x="52" y="108" width="216" height="38" rx="5" fill="#a81f2e"/><rect x="150" y="108" width="20" height="38" fill="#e8c067"/>
        <g id="reg-sigillo"><rect id="reg-sig-r" x="52" y="119" width="216" height="14" fill="#fff6e0" stroke="#d9c79a"/><text x="60" y="130" font-size="9" fill="#b3202a" font-weight="700">  TIRA LA LINGUETTA →  ·  NON APRIRE  ·  RIPROVA  ·  </text>
          <path id="reg-linguetta" d="M268 119 l16 7 -16 7 z" fill="#b3202a"/></g></g>
      <g transform="translate(160 205)"><g id="reg-lucchetto"><path d="M-13 -4 v-17 a13 13 0 0 1 26 0 v17" fill="none" stroke="#c9a23c" stroke-width="6" stroke-linecap="round"/>
        <rect x="-24" y="-4" width="48" height="38" rx="7" fill="#e8c067" stroke="#9a7424" stroke-width="2"/>
        <g id="reg-chiave"><circle r="11" cy="15" fill="#fff6e0" stroke="#9a7424" stroke-width="2"/><rect x="-3" y="15" width="6" height="22" rx="2" fill="#9a7424"/><rect x="0" y="28" width="9" height="4" fill="#9a7424"/></g></g></g>`;
    const sopra = `<g id="reg-nastro"><rect id="reg-nastro-r" x="52" y="186" width="216" height="20" fill="rgba(245,230,170,.9)" stroke="#c9b06a" stroke-dasharray="4 3"/></g>
      <g id="reg-fiocco"><rect x="150" y="108" width="20" height="152" fill="#e8c067" stroke="#b98c2e"/>
        <ellipse cx="132" cy="96" rx="30" ry="16" transform="rotate(-18 132 96)" fill="#f2d27a" stroke="#b98c2e" stroke-width="2"/><ellipse cx="188" cy="96" rx="30" ry="16" transform="rotate(18 188 96)" fill="#f2d27a" stroke="#b98c2e" stroke-width="2"/>
        <path d="M155 104 l-22 40 10-2 -4 10 z M165 104 l22 40 -10-2 4 10 z" fill="#e8c067" stroke="#b98c2e"/><circle cx="160" cy="102" r="11" fill="#e8c067" stroke="#b98c2e" stroke-width="2"/></g>
      <text id="reg-forbici" x="0" y="0" font-size="30" opacity="0">✂️</text>`;

    const sottoEl = el('div', { class: 'reg-l' }); sottoEl.innerHTML = SVGT(sotto);
    const cv = el('canvas', { class: 'reg-carta' });
    const sopraEl = el('div', { class: 'reg-l reg-l-sopra' }); sopraEl.innerHTML = SVGT(sopra);
    const palco = el('div', { class: 'reg-palco' }, sottoEl, cv, sopraEl);
    const $s = id => palco.querySelector('#' + id);
    const info = el('p', { class: 'gioco-info', testo: '' }), punti = el('div', { class: 'reg-punti' });
    const barra = el('div', { class: 'reg-barra' }, el('div', { class: 'reg-barra-in' }));
    const buonoBox = el('div', { class: 'reg-buono-box' }); buonoBox.hidden = true;
    let corrente = -1, att = null, bloccato = false;

    /* ---------- coordinate ---------- */
    const pos = e => { const r = palco.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 320, (e.clientY - r.top) / r.height * 300]; };
    const sp = (id, t) => { const x = $s(id); if (x) x.setAttribute('transform', t); };
    const progresso = p => { barra.firstChild.style.width = Math.round(100 * p) + '%'; };
    const via = (id, css) => { const x = $s(id); if (x) { x.style.transition = 'transform .8s ease-in, opacity .8s'; x.style.transformBox = 'fill-box'; x.style.transformOrigin = 'center'; requestAnimationFrame(() => Object.assign(x.style, css)); } };

    /* ---------- i sei passi ---------- */
    const ORA = () => performance.now();
    const PASSI = [
      { t: 'Sciogli il fiocco 🎀', h: 'Tira il nastro di lato, piano e con costanza: se strappi, il nodo si stringe!',
        reset() { this.on = false; progresso(0); const f = $s('reg-fiocco'); f.style.transition = 'none'; f.style.transform = ''; f.style.opacity = 1; },
        giu(x, y) { if (Math.hypot(x - 160, y - 105) < 55) { this.x0 = x; this.lx = x; this.lt = ORA(); this.on = true; } },
        muovi(x) {
          if (!this.on) return; const t = ORA(), v = Math.abs(x - this.lx) / Math.max(16, t - this.lt); this.lx = x; this.lt = t;
          if (v > .5 && Math.abs(x - this.x0) > 10) { this.on = false; fallisci('Troppo di fretta! Il nodo si è stretto 😬'); return; }
          const p = Math.min(1, Math.abs(x - this.x0) / 130); progresso(p); const f = $s('reg-fiocco'); f.style.transform = `translateX(${(x - this.x0) * .5}px) scaleX(${1 - .35 * p})`; f.style.transformOrigin = '160px 108px';
          if (p >= 1) { this.on = false; via('reg-fiocco', { transform: `translate(${x > this.x0 ? 200 : -200}px,-60px) rotate(${x > this.x0 ? 70 : -70}deg)`, opacity: 0 }); fatto(); } },
        su() { if (this.on) { this.on = false; this.reset(); } } },
      { t: 'Taglia il nastro adesivo ✂️', h: 'Segui il nastro da sinistra a destra senza uscire: se tagli la carta è un disastro!',
        reset() { this.on = false; progresso(0); const r = $s('reg-nastro-r'); r.setAttribute('x', 52); r.setAttribute('width', 216); $s('reg-forbici').setAttribute('opacity', 0); },
        giu(x, y) { if (Math.abs(y - 196) < 20 && x < 100) { this.on = true; this.m = 52; } },
        muovi(x, y) {
          const fb = $s('reg-forbici'); if (!this.on) return;
          if (Math.abs(y - 196) > 12) { this.on = false; fallisci('Ahi! Hai tagliato la carta 😱'); return; }
          fb.setAttribute('transform', `translate(${x - 12} ${y + 10})`); fb.setAttribute('opacity', 1);
          this.m = Math.max(this.m, Math.min(268, x)); const p = (this.m - 52) / 216; progresso(p); const r = $s('reg-nastro-r'); r.setAttribute('x', this.m); r.setAttribute('width', 268 - this.m);
          if (p >= .98) { this.on = false; fb.setAttribute('opacity', 0); via('reg-nastro', { transform: 'translateY(90px) rotate(8deg)', opacity: 0 }); fatto(); } },
        su() { if (this.on) { this.on = false; fallisci('Hai smesso a metà: il nastro si è riattaccato 🙃'); } } },
      { t: 'Strappa la carta 📜', h: 'Gratta tutta la carta, ma entro 14 secondi: poi si rinforza!',
        reset() { this.on = false; this.t0 = 0; progresso(0); cv.style.transition = 'none'; cv.style.opacity = 1; pittura(); },
        giu(x, y) { if (!this.t0) this.t0 = ORA(); this.on = true; this.l = [x, y]; this.gratta(x, y); },
        gratta(x, y) { const c = cv.getContext('2d'), k = cv.width / 320; c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'destination-out'; c.lineWidth = 26 * k; c.lineCap = 'round'; c.beginPath(); c.moveTo(this.l[0] * k, this.l[1] * k); c.lineTo(x * k, y * k); c.stroke(); this.l = [x, y]; },
        muovi(x, y) { if (!this.on) return; this.gratta(x, y); if (ORA() - this.t0 > 14000) { this.on = false; fallisci('Tempo scaduto: la carta si è rinforzata 📜'); } },
        su() { this.on = false; if (this.t0 && ORA() - this.t0 > 14000) { fallisci('Tempo scaduto: la carta si è rinforzata 📜'); return; } this.controlla(); },
        controlla() { const c = cv.getContext('2d'), k = cv.width / 320, d = c.getImageData(Math.round(52 * k), Math.round(108 * k), Math.round(216 * k), Math.round(152 * k)).data; let v = 0, n = 0; for (let i = 3; i < d.length; i += 4 * 29) { n++; if (d[i] < 40) v++; } const p = Math.min(1, v / n / .93); progresso(p); if (p >= 1) { cv.style.transition = 'opacity .6s'; cv.style.opacity = 0; fatto(); } } },
      { t: 'Gira la chiave 🔑', h: 'Un giro e mezzo in tondo attorno al lucchetto, sempre nello stesso verso e senza fermarti troppo!',
        reset() { this.on = false; progresso(0); $s('reg-chiave').setAttribute('transform', 'rotate(0 0 15)'); },
        giu(x, y) { if (Math.hypot(x - 160, y - 220) < 150) { this.on = true; this.a = Math.atan2(y - 220, x - 160); this.tot = 0; this.dir = 0; this.ind = 0; this.lt = ORA(); } },
        muovi(x, y) {
          if (!this.on) return; const r = Math.hypot(x - 160, y - 220), t = ORA();
          if (r < 12 || r > 165) { this.on = false; fallisci('La chiave si è incastrata! 🔒'); return; }
          if (t - this.lt > 1600) { this.on = false; fallisci('Ti sei fermato: la chiave si è bloccata 🔒'); return; }
          const a = Math.atan2(y - 220, x - 160); let d = a - this.a; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI;
          if (Math.abs(d) > .02) { this.lt = t; const s = Math.sign(d); if (!this.dir) this.dir = s; if (s !== this.dir) { this.ind += Math.abs(d); if (this.ind > 1.1) { this.on = false; fallisci('Hai girato dalla parte sbagliata! 🔒'); return; } } else this.ind = Math.max(0, this.ind - Math.abs(d)); }
          this.tot += d; this.a = a; const p = Math.min(1, Math.abs(this.tot) / (3 * Math.PI)); progresso(p); $s('reg-chiave').setAttribute('transform', `rotate(${this.tot * 180 / Math.PI} 0 15)`);
          if (p >= 1) { this.on = false; via('reg-lucchetto', { transform: 'translateY(110px) rotate(25deg)', opacity: 0 }); fatto(); } },
        su() { if (this.on) { this.on = false; this.tot = 0; fallisci('Hai mollato la chiave: si è richiusa 🔒'); } } },
      { t: 'Stacca il sigillo 🏷️', h: 'Tira la linguetta lungo la striscia, restando dritto: se si strappa, ricomincia!',
        reset() { this.on = false; progresso(0); $s('reg-sig-r').setAttribute('width', 216); $s('reg-linguetta').setAttribute('transform', ''); },
        giu(x, y) { if (x > 225 && Math.abs(y - 126) < 22) { this.on = true; this.m = 268; } },
        muovi(x, y) {
          if (!this.on) return; if (Math.abs(y - 126) > 15) { this.on = false; fallisci('Si è strappato di traverso! ✂️'); return; }
          this.m = Math.min(this.m, Math.max(52, x)); const p = (268 - this.m) / 216; progresso(p); $s('reg-sig-r').setAttribute('width', Math.max(0, this.m - 52)); $s('reg-linguetta').setAttribute('transform', `translate(${this.m - 268} 0)`);
          if (p >= .98) { this.on = false; $s('reg-sigillo').style.display = 'none'; fatto(); } },
        su() { if (this.on) { this.on = false; fallisci('Hai lasciato la linguetta: il sigillo si è riattaccato 😤'); } } },
      { t: 'Fai saltare il coperchio 💥', h: 'Tocca veloce, veloce! Se rallenti il coperchio ricade; hai 12 secondi.',
        reset() { this.p = 0; this.t0 = 0; progresso(0); const c = $s('reg-coperchio'); c.style.transition = 'none'; c.style.transform = ''; c.style.opacity = 1; },
        avvia() { this.p = 0; this.t0 = 0; this.ult = ORA(); const passo = now => { if (!vivo) return; if (corrente === 5 && !bloccato) { this.p = Math.max(0, this.p - (now - this.ult) / 1000 * .3); progresso(this.p); if (this.t0 && ORA() - this.t0 > 12000) { fallisci('Il coperchio non ha ceduto: troppo lento! 🐢'); } } this.ult = now; raf = requestAnimationFrame(passo); }; cancelAnimationFrame(raf); raf = requestAnimationFrame(passo); },
        giu() { if (bloccato) return; if (!this.t0) this.t0 = ORA(); this.p = Math.min(1, this.p + .1); progresso(this.p); const c = $s('reg-coperchio'); c.style.transformBox = 'fill-box'; c.style.transformOrigin = 'center'; c.style.transition = 'none'; c.style.transform = `translateY(${-this.p * 8}px) rotate(${(Math.random() - .5) * 3}deg)`; if (this.p >= 1) { bloccato = true; c.style.transition = 'transform .9s cubic-bezier(.2,.8,.3,1), opacity .9s'; requestAnimationFrame(() => { c.style.transform = 'translate(-30px,-190px) rotate(-24deg)'; c.style.opacity = 0; }); fatto(); } } }
    ];

    /* ---------- sbagliare: si perde un cuore, la prova riparte; con tre errori la scatola ricomincia da capo ---------- */
    let vite = 3;
    function fallisci(msg) {
      if (bloccato) return; bloccato = true; vite--;
      info.textContent = msg; progresso(0); disegnaPunti();
      palco.classList.remove('reg-scossa'); void palco.offsetWidth; palco.classList.add('reg-scossa');
      if (vite <= 0) { info.textContent = msg + ' — Tre errori: la scatola si richiude da sola e ricomincia da capo! 📦'; timer.push(setTimeout(() => { mem.aperto = false; salva(); radice.replaceWith(regalo(cfg)); }, 2400)); return; }
      timer.push(setTimeout(() => { if (PASSI[corrente].reset) PASSI[corrente].reset(); mostraPasso(corrente); }, 1300));
    }
    function disegnaPunti() {
      punti.replaceChildren(el('span', { class: 'reg-vite', testo: '❤️'.repeat(Math.max(0, vite)) + '🖤'.repeat(Math.max(0, 3 - vite)) }), ...PASSI.map((_, k) => el('span', { class: 'reg-punto' + (k < corrente ? ' fatto' : k === corrente ? ' ora' : '') })));
    }

    function mostraPasso(i) {
      corrente = i; bloccato = false; att = PASSI[i]; progresso(0);
      info.textContent = `${PASSI[i].t} — ${PASSI[i].h}`;
      disegnaPunti();
      if (att.avvia) att.avvia();
    }
    function fatto() {
      bloccato = true; progresso(1);
      const bravo = BRAVO[Math.min(corrente, BRAVO.length - 1)]; info.textContent = bravo; if (corrente < PASSI.length - 1) festaPiccola();
      if (corrente + 1 < PASSI.length) timer.push(setTimeout(() => mostraPasso(corrente + 1), 1100));
      else timer.push(setTimeout(finale, 900));
    }
    function festaPiccola() { palco.classList.remove('reg-lampo'); void palco.offsetWidth; palco.classList.add('reg-lampo'); }

    /* ---------- il buono ---------- */
    function finale(rimosso) {
      mem.aperto = true; salva(); punti.replaceChildren(); barra.hidden = true; info.textContent = '🎉 Ce l\'hai fatta! Dentro c\'era…';
      if (!rimosso) festa();
      disegnaBuono();
      buonoBox.hidden = false; palco.hidden = true; buonoBox.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    function disegnaBuono() {
      const usa = el('button', { class: 'bottone', type: 'button', testo: mem.usato ? `✅ Usato il ${mem.usato}` : '🎬 Usa il buono' }); usa.disabled = !!mem.usato;
      usa.addEventListener('click', () => { mem.usato = new Date().toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' }); salva(); festa(); disegnaBuono(); });
      const rifai = el('button', { class: 'posti-togli', type: 'button', testo: '🔁 Rifai tutta l\'apertura (per divertimento)' });
      rifai.addEventListener('click', riparti);
      buonoBox.replaceChildren(el('div', { class: 'reg-buono' },
        el('div', { class: 'reg-buono-top', testo: '🎟️ BUONO' }), el('div', { class: 'reg-buono-tit', testo: B.titolo }), el('div', { class: 'reg-buono-testo', testo: B.testo }),
        el('div', { class: 'reg-buono-nota', testo: B.nota }), B.firma ? el('div', { class: 'reg-buono-firma', testo: B.firma }) : null), el('div', { style: 'text-align:center;margin-top:12px' }, usa), el('div', { style: 'text-align:center;margin-top:8px' }, rifai));
    }
    function riparti() { timer.forEach(clearTimeout); cancelAnimationFrame(raf); mem.aperto = false; salva(); radice.replaceWith(regalo(cfg)); }

    /* ---------- comandi ---------- */
    palco.addEventListener('pointerdown', e => { e.preventDefault(); try { palco.setPointerCapture(e.pointerId); } catch (er) { /* ignora */ } if (bloccato || !att) return; const [x, y] = pos(e); att.giu && att.giu(x, y); });
    palco.addEventListener('pointermove', e => { if (bloccato || !att) return; const [x, y] = pos(e); att.muovi && att.muovi(x, y); });
    for (const ev of ['pointerup', 'pointercancel']) palco.addEventListener(ev, () => { if (!bloccato && att && att.su) att.su(); });
    palco.addEventListener('contextmenu', e => e.preventDefault());

    const radice = el('div', { class: 'reg' }, info, punti, palco, barra, buonoBox);
    function pittura() {
      const k = Number(cv.dataset.k) || 1;
      const c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.scale(k, k);
      c.save(); c.beginPath(); c.rect(52, 108, 216, 152); c.clip();
      c.fillStyle = '#2f6b4a'; c.fillRect(52, 108, 216, 152);
      c.fillStyle = 'rgba(255,255,255,.25)'; c.font = '16px serif'; c.textAlign = 'center'; for (let y = 124; y < 260; y += 24) for (let x = 66; x < 268; x += 28) c.fillText(((x + y) / 28 | 0) % 2 ? '✦' : '❄', x + ((y / 24 | 0) % 2) * 14, y);
      c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(52, 252, 216, 8);
      c.restore();
    }
    // carta da regalo (si disegna quando la scatola ha la larghezza giusta)
    function preparaCarta() {
      const w = palco.clientWidth; if (!w) { requestAnimationFrame(preparaCarta); return; }
      const dpr = Math.min(window.devicePixelRatio || 1, 2), k = w / 320 * dpr; cv.width = Math.round(w * dpr); cv.height = Math.round(w * 300 / 320 * dpr);
      cv.dataset.k = k; pittura();
      if (mem.aperto) { finale(true); return; }
      mostraPasso(0);
    }
    requestAnimationFrame(preparaCarta);
    return radice;
  }

  /* ------------------------------------------------------- CASA NUOVA (lista del trasloco + mobili) */
  // Una lista di controllo completa per il trasloco (con la parte burocratica italiana), con le spunte, la possibilità di aggiungere voci
  // proprie e un conto alla rovescia; più una sezione "Mobili" per tenere traccia di cosa comprare, ordinare e montare in ogni stanza.
  // I testi della lista sono generici e vanno controllati sul sito del proprio Comune/ente: le regole cambiano da un posto all'altro.
  // Con "!" davanti una voce è importante/con scadenza; dopo "|" c'è un chiarimento.
  const CASA_LISTA = [
    { t: '🔍 1. Prima di firmare (la casa)', v: [
      '! Visita con calma, a diverse ore del giorno | rumori, luce, odori, umidità sui muri e agli angoli del soffitto, parcheggio',
      'Prova acqua calda, rubinetti, scarichi, interruttori, prese, finestre e tapparelle, citofono',
      '! Controlla impianti: caldaia e libretto di impianto, certificato/dichiarazione di conformità (elettrico e gas)',
      '! Chiedi l\'APE (attestato di prestazione energetica) | il proprietario deve fornirlo',
      'Chiedi le spese condominiali (importo e cosa comprendono) e il regolamento di condominio',
      'Chiedi come sono le utenze: contatori, riscaldamento autonomo o centralizzato, internet/fibra disponibile',
      'Misura stanze, porte, ascensore e scale: servono per mobili e per il furgone',
      'Controlla la zona: mezzi, negozi, ZTL/parcheggio, raccolta rifiuti, scuole/servizi se servono'] },
    { t: '📝 2. Contratto e documenti della casa', v: [
      '! Leggi il contratto con attenzione (durata, canone, aggiornamento ISTAT, disdetta, spese a carico di chi) | fattelo rileggere da una seconda persona',
      '! Se è un affitto: il contratto va REGISTRATO (di solito entro 30 giorni dalla firma, lo fa il proprietario o l\'agenzia) | chiedi la ricevuta di registrazione',
      'Deposito cauzionale: importo, a chi va versato, ricevuta firmata | tracciabile (bonifico) meglio che in contanti',
      '! Verbale di consegna con foto e inventario: segna ogni difetto già presente (graffi, macchie, rotture) | tieni una copia firmata',
      'Se è un acquisto: rogito, voltura/volture, imposte, mutuo e assicurazione obbligatoria collegata | controlla con il notaio',
      'Assicurazione casa (incendio, danni, responsabilità civile) | valuta una polizza per il contenuto',
      'Fai copie/foto di tutti i documenti e conservale in una cartella (anche digitale)',
      'Chiedi tutte le chiavi, i telecomandi, il codice del cancello/box e dell\'allarme (e quante copie)'] },
    { t: '💡 3. Utenze e servizi', v: [
      '! Luce: nuova attivazione, voltura o subentro | serve POD (codice del contatore), dati dell\'intestatario e lettura',
      '! Gas: nuova attivazione, voltura o subentro | serve PDR (codice del contatore) e lettura',
      'Acqua: contratto con il gestore locale e lettura contatore',
      '! Internet/telefono: richiesta di trasloco della linea o nuova attivazione | spesso ci vogliono giorni o settimane, parti PRESTO',
      '! Disdici o trasferisci le utenze della casa precedente, con lettura finale (foto del contatore) | così non paghi consumi non tuoi',
      '! Rifiuti (TARI): comunica l\'inizio dell\'occupazione al Comune/gestore, e la cessazione per la casa lasciata | controlla le scadenze del tuo Comune',
      'Canone RAI: controlla che sia aggiornato (di solito addebitato nella bolletta della luce) | se cambia l\'intestatario della luce, verifica',
      'Condominio: contatta l\'amministratore, comunica i tuoi dati, chiedi tabella millesimale e modalità di pagamento',
      'Controlla che le bollette arrivino all\'indirizzo giusto (o in digitale) e imposta i pagamenti'] },
    { t: '🏛️ 4. Residenza e documenti (burocrazia)', v: [
      '! Cambio di residenza: dichiarazione all\'anagrafe del Comune | di norma entro 20 giorni dal trasferimento; online o allo sportello. Controlla le regole del tuo Comune',
      '! Se vi trasferite in due: nella dichiarazione indicate chi vive con chi (famiglia anagrafica) | serve per il nucleo e per alcuni servizi',
      '! Dopo la dichiarazione l\'ufficio verifica che si viva davvero lì: tieni a portata di mano il contratto e un documento | possibile controllo della Polizia locale',
      'Chiedi un certificato di residenza (o stato di famiglia) appena è pronto, può servire per molte pratiche',
      '! Carta d\'identità: verifica se va aggiornata con il nuovo indirizzo (cartacea) o gestita dall\'anagrafe (CIE) | chiedi allo sportello',
      '! Patente e libretto di circolazione: controlla che l\'aggiornamento dell\'indirizzo parta (di solito lo comunica il Comune alla Motorizzazione e arriva un adesivo da applicare) | se non arriva, informati',
      'Tessera sanitaria e medico di base: se cambi Comune/ASL, scegli il nuovo medico e aggiorna i dati | porta tessera e documento',
      'Agenzia delle Entrate: verifica che il domicilio fiscale sia aggiornato | normalmente segue la residenza',
      'Se hai SPID, CIE o PEC: aggiorna l\'indirizzo dove richiesto',
      'Elenca i documenti da aggiornare e fai una foto delle ricevute di ogni pratica'] },
    { t: '📮 5. Avvisa chi deve sapere il nuovo indirizzo', v: [
      '! Banca, carte di credito e investimenti | controlla anche dove arrivano le comunicazioni',
      '! Assicurazioni (auto, salute, vita, casa) | un indirizzo sbagliato può cambiare il premio o far perdere comunicazioni importanti',
      'Datore di lavoro / ufficio paghe e INPS/INAIL se serve',
      'Poste: valuta il servizio di inoltro della posta | utile per qualche mese',
      'Abbonamenti e servizi: streaming, palestra, riviste, telefonia mobile, app di consegna',
      'Acquisti online e portali di spedizione: aggiorna indirizzi di consegna e fatturazione',
      'Amici e parenti: manda il nuovo indirizzo (e scrivilo a mano per chi preferisce)',
      'Università/scuola, albo professionale o associazioni, se ne fai parte',
      'Targa e veicoli: controlla anche bollo e domicilio dell\'assicurazione | e un eventuale permesso ZTL/parcheggio del nuovo quartiere',
      'Animali: aggiorna indirizzo e contatti nella banca dati/anagrafe (microchip) e dal veterinario | per i cani è obbligatorio, informati per gli altri animali'] },
    { t: '📦 6. Organizza il trasloco', v: [
      '! Fissa la data e prenota in anticipo furgone, ditta o amici/aiuti | evita fine mese e weekend',
      'Compra scatole, nastro, pluriball, buste, pennarelli, etichette | scatole piccole per i libri e per le cose pesanti',
      'Fai un piano per stanza: cosa va, cosa si regala, cosa si butta | meno cose = meno scatole',
      '! Verifica con il Comune se serve un permesso per occupare il suolo pubblico (furgone in doppia fila) o per la ZTL | di solito va chiesto in anticipo',
      'Prenota l\'ascensore (se condominio) e avvisa i vicini della data',
      'Etichetta ogni scatola con stanza, contenuto e un colore | e un segno speciale per fragile e "da aprire subito"',
      'Fai una lista/foto delle cose di valore e porta con te documenti, gioielli e oggetti importanti',
      'Smonta i mobili con calma, conserva viti e pezzi piccoli in buste etichettate',
      'Frigorifero e freezer: svuota e scongela 24-48 ore prima | lavatrice: svuota l\'acqua dai tubi',
      'Pulizia: concorda chi pulisce la casa lasciata e quella nuova prima del trasloco, se si può',
      'Chiavi: ricorda di restituire le chiavi e le copie al proprietario/agenzia e di farti rilasciare ricevuta'] },
    { t: '🚚 7. Il giorno del trasloco', v: [
      '! Foto/lettura dei contatori (luce, gas, acqua) alla casa vecchia e alla nuova | con data e ora',
      'Fai un giro finale nella casa vecchia: armadi, cantina, balcone, ripostigli, prese, interruttori',
      '! Verbale di riconsegna firmato (casa vecchia) e di consegna (casa nuova) | foto di ogni stanza',
      'Prepara un kit del primo giorno: lampadine, caricabatterie, carta igienica, sapone, asciugamani, lenzuola, medicinali, cavo prolunga, attrezzi base',
      'Tieni documenti, chiavi, telefono e portafoglio con te, non nel furgone',
      'Acqua e cibo per chi aiuta | e ringrazia chi ti dà una mano',
      'Proteggi pavimenti, spigoli e ascensore se serve',
      'Spegni luci e chiudi acqua/gas nella casa vecchia prima di uscire'] },
    { t: '🏠 8. Appena entrati nella casa nuova', v: [
      '! Controlla subito lo stato della casa rispetto al verbale e segnala difetti nuovi per iscritto, con foto',
      'Controlla che luce, gas, acqua e internet funzionino; se qualcosa non va, chiama subito il fornitore',
      'Cambia la serratura o chiedi di farlo se è importante (e chiedi tutte le chiavi)',
      'Controlla rilevatori di fumo/CO, la caldaia e il libretto di impianto',
      'Scrivi il nome sul citofono e sulla cassetta delle lettere',
      'Presentati all\'amministratore e ai vicini; chiedi giorni e modalità della raccolta rifiuti',
      'Pulisci e organizza la cucina e il bagno per primi',
      'Disponi i mobili con le misure: segna cosa manca nella sezione "Mobili"'] },
    { t: '✅ 9. Dopo qualche settimana: ricontrolla tutto', v: [
      '! Controlla che il cambio di residenza risulti completato (certificato nuovo) | in caso di dubbio chiedi all\'anagrafe',
      '! Controlla che la nuova patente/libretto o i documenti siano aggiornati e che l\'adesivo sia arrivato',
      '! Controlla le bollette: lettura iniziale giusta, intestatario giusto, nessun consumo della casa vecchia',
      'Controlla che le utenze della casa vecchia siano chiuse e non arrivino addebiti',
      'Controlla che posta e comunicazioni arrivino all\'indirizzo giusto (e che l\'inoltro della posta funzioni)',
      'Controlla che il contratto di affitto sia stato registrato e conserva la ricevuta | e che il deposito cauzionale sia segnato',
      'Controlla che banca, assicurazioni e lavoro abbiano il nuovo indirizzo',
      'Riguarda la lista: tutto ciò che è ancora senza spunta va fatto o spostato'] }
  ];
  const STATI_MOBILI = ['💭 Da decidere', '🛒 Da comprare', '📦 Ordinato', '✅ Arrivato', '🔧 Montato'];
  const STANZE_MOBILI = ['Ingresso', 'Soggiorno', 'Cucina', 'Camera', 'Bagno', 'Studio', 'Balcone', 'Altro'];
  const MOBILI_IDEE = ['Letto', 'Materasso', 'Armadio', 'Comodino', 'Divano', 'Tavolo', 'Sedie', 'Mobile TV', 'Libreria', 'Scrivania', 'Scarpiera', 'Appendiabiti', 'Specchio', 'Tende', 'Lampade', 'Tappeto', 'Frigorifero', 'Lavatrice', 'Forno', 'Mensole'];

  function casanuova(cfg) {
    const CH = 'calendario-avvento:casa:' + (cfg.id || 'casa');
    let d = { fatte: {}, mie: [], mobili: [], data: '' };
    try { const r = JSON.parse(localStorage.getItem(CH) || 'null'); if (r) d = { fatte: r.fatte || {}, mie: Array.isArray(r.mie) ? r.mie : [], mobili: Array.isArray(r.mobili) ? r.mobili : [], data: r.data || '' }; } catch (e) { /* ignora */ }
    const salva = () => { try { localStorage.setItem(CH, JSON.stringify(d)); } catch (e) { /* ignora */ } };
    const LISTA = cfg.lista || CASA_LISTA;
    const radice = el('div', { class: 'cs' });
    let scheda = 'lista';
    const btn = (t, f, cls = 'bottone') => { const b = el('button', { class: cls, type: 'button', testo: t }); b.addEventListener('click', f); return b; };
    const campo = (ph, att = {}) => el('input', { class: 'estr-campo', type: 'text', maxlength: '120', placeholder: ph, 'aria-label': ph, style: 'width:100%;box-sizing:border-box', ...att });
    const voci = () => LISTA.flatMap((g, gi) => g.v.map((t, vi) => ({ id: `${gi}.${vi}`, g: g.t, t })));

    /* ---------- lista delle cose da fare ---------- */
    function lista() {
      const tutte = voci(), mieSolo = d.mie, tot = tutte.length + mieSolo.length, fatte = tutte.filter(x => d.fatte[x.id]).length + mieSolo.filter(x => d.fatte[x.id]).length;
      const barra = el('div', { class: 'reg-barra', style: 'max-width:none' }, el('div', { class: 'reg-barra-in', style: `width:${Math.round(100 * fatte / Math.max(1, tot))}%` }));
      const dt = el('input', { class: 'estr-campo', type: 'date', value: d.data || '', 'aria-label': 'Data del trasloco' });
      dt.addEventListener('change', () => { d.data = dt.value; salva(); disegna(); });
      let conto = '';
      if (d.data) { const g = Math.round((new Date(d.data + 'T00:00:00') - new Date(new Date().toDateString())) / 86400000); conto = g > 1 ? `⏳ Mancano ${g} giorni al trasloco` : g === 1 ? '⏳ Il trasloco è domani!' : g === 0 ? '🚚 Il trasloco è oggi!' : `📅 Il trasloco è stato ${-g} giorni fa`; }
      const riga = (id, t, mio) => {
        const [testo, nota] = t.replace(/^!\s*/, '').split(' | '), imp = t.startsWith('!');
        const c = el('input', { type: 'checkbox', 'aria-label': testo }); c.checked = !!d.fatte[id];
        c.addEventListener('change', () => { d.fatte[id] = c.checked; if (!c.checked) delete d.fatte[id]; salva(); disegna(); });
        const x = mio ? btn('✕', () => { if (!confirm('Togliere questa voce?')) return; d.mie = d.mie.filter(m => m.id !== id); delete d.fatte[id]; salva(); disegna(); }, 'posti-togli') : null;
        return el('label', { class: 'cs-voce' + (c.checked ? ' fatta' : '') + (imp ? ' imp' : '') }, c, el('span', { class: 'cs-t' }, el('span', { testo: (imp ? '⚠️ ' : '') + testo }), nota ? el('span', { class: 'cs-n', testo: nota }) : null), x);
      };
      const gruppi = LISTA.map((g, gi) => {
        const vv = g.v.map((t, vi) => ({ id: `${gi}.${vi}`, t })), f = vv.filter(x => d.fatte[x.id]).length;
        const det = el('details', { class: 'cs-gruppo' }, el('summary', { testo: `${g.t}  (${f}/${vv.length})` }), vv.map(x => riga(x.id, x.t)));
        det.open = !!(scheda === 'lista' && d.aperti && d.aperti[gi]); det.addEventListener('toggle', () => { d.aperti = d.aperti || {}; d.aperti[gi] = det.open; salva(); });
        return det;
      });
      const nuovo = campo('Aggiungi una cosa da fare…');
      const agg = btn('➕ Aggiungi', () => { const t = nuovo.value.trim(); if (!t) return; d.mie.push({ id: 'm' + Date.now(), t }); salva(); disegna(); });
      nuovo.addEventListener('keydown', e => { if (e.key === 'Enter') agg.click(); });
      const mieEl = el('details', { class: 'cs-gruppo' }, el('summary', { testo: `✍️ Le mie voci  (${mieSolo.filter(x => d.fatte[x.id]).length}/${mieSolo.length})` }), mieSolo.map(m => riga(m.id, m.t, true)));
      mieEl.open = true;
      return [el('p', { class: 'gioco-info', testo: cfg.invito || 'Tutto quello che serve per il trasloco, anche la burocrazia. Controlla due volte!' }),
        el('div', { class: 'cs-conto' }, el('span', { testo: 'Data del trasloco: ' }), dt, conto ? el('div', { class: 'cs-conto-t', testo: conto }) : null),
        el('p', { class: 'cuori-record', testo: `Fatto ${fatte} su ${tot} (${Math.round(100 * fatte / Math.max(1, tot))}%)` }), barra,
        el('p', { class: 'cs-avviso', testo: 'Le regole e i tempi cambiano da Comune a Comune: dove c\'è un ⚠️ controlla sempre sul sito o allo sportello.' }),
        ...gruppi, mieEl, el('div', { class: 'cs-aggiungi' }, nuovo, agg)];
    }

    /* ---------- mobili ---------- */
    function mobili() {
      const nome = campo('Cosa serve? (es. Divano)'), nota = campo('Misure, colore, link, note…');
      const stanza = el('select', { class: 'estr-campo', 'aria-label': 'Stanza' }, STANZE_MOBILI.map(s => el('option', { value: s, testo: s })));
      const prezzo = campo('Budget in € (facoltativo)', { type: 'number', inputmode: 'decimal', maxlength: '8' });
      const idee = el('div', { class: 'posti-chip-riga' }, MOBILI_IDEE.filter(i => !d.mobili.some(m => m.nome.toLowerCase() === i.toLowerCase())).slice(0, 12).map(i => { const c = el('button', { class: 'posti-chip', type: 'button', testo: i }); c.addEventListener('click', () => { nome.value = i; nome.focus(); }); return c; }));
      const agg = btn('➕ Aggiungi', () => { const n = nome.value.trim(); if (!n) { nome.focus(); return; } d.mobili.push({ id: 'o' + Date.now(), nome: n, stanza: stanza.value, stato: 0, prezzo: Number(prezzo.value) || 0, nota: nota.value.trim() }); salva(); disegna(); });
      const previsto = d.mobili.reduce((a, m) => a + (m.prezzo || 0), 0), preso = d.mobili.filter(m => m.stato >= 2).reduce((a, m) => a + (m.prezzo || 0), 0);
      const ord = [...d.mobili].sort((a, b) => STANZE_MOBILI.indexOf(a.stanza) - STANZE_MOBILI.indexOf(b.stanza) || a.stato - b.stato);
      const carte = ord.map(m => {
        const s = el('button', { class: 'cs-stato s' + m.stato, type: 'button', testo: STATI_MOBILI[m.stato], 'aria-label': 'Cambia stato' });
        s.addEventListener('click', () => { m.stato = (m.stato + 1) % STATI_MOBILI.length; salva(); disegna(); });
        const mod = btn('✏️', () => { const v = prompt('Budget in € (0 = nessuno)', String(m.prezzo || 0)); if (v === null) return; m.prezzo = Number(String(v).replace(',', '.')) || 0; const n = prompt('Nota', m.nota || ''); if (n !== null) m.nota = n.trim(); salva(); disegna(); }, 'posti-togli');
        const x = btn('Togli', () => { if (!confirm(`Togliere "${m.nome}"?`)) return; d.mobili = d.mobili.filter(q => q.id !== m.id); salva(); disegna(); }, 'posti-togli');
        return el('div', { class: 'qz-card cs-mobile' }, el('div', { class: 'qz-q', testo: `${m.nome}${m.prezzo ? ' · ' + m.prezzo + ' €' : ''}` }), el('div', { class: 'qz-r', testo: `📍 ${m.stanza}${m.nota ? '\n' + m.nota : ''}` }), el('div', { class: 'cs-riga-az' }, s, mod, x));
      });
      return [el('p', { class: 'gioco-info', testo: 'Tieni traccia dei mobili: tocca lo stato per farlo avanzare (da decidere → montato).' }),
        el('p', { class: 'cuori-record', testo: d.mobili.length ? `${d.mobili.length} ${d.mobili.length === 1 ? 'voce' : 'voci'} · Previsto: ${previsto} € · Già ordinato/arrivato: ${preso} €` : 'Ancora nessun mobile: aggiungi il primo!' }),
        el('div', { class: 'qz-form' }, el('p', { class: 'qz-tit', testo: 'Nuovo mobile / oggetto' }), nome, idee, stanza, prezzo, nota, agg),
        el('div', { class: 'qz-lista' }, carte)];
    }

    function disegna() {
      const pan = radice.closest('.scheda-pannello'), y0 = pan ? pan.scrollTop : 0;
      const tab = (id, t) => { const b = el('button', { class: 'posti-chip' + (scheda === id ? ' attivo' : ''), type: 'button', testo: t }); b.addEventListener('click', () => { scheda = id; disegna(); }); return b; };
      radice.replaceChildren(el('div', { class: 'posti-chip-riga cs-tab' }, tab('lista', '✅ Da fare'), tab('mobili', '🛋️ Mobili')), ...(scheda === 'lista' ? lista() : mobili()));
      if (pan) pan.scrollTop = y0;
    }
    disegna();
    return radice;
  }

  /* ----------------------------------------------------------------- 2048 DEI BUONI */
  // Ogni numero del 2048 è un buono: più la tessera è alta, più il buono è grande.
  const BUONI_2048 = [
    { e: '🤗', t: 'Un abbraccio lungo', n: 'A richiesta, senza limite di tempo.' },                 // 4
    { e: '☕', t: 'Colazione preparata da me', n: 'Anche a letto, se vuoi.' },                  // 8
    { e: '🎵', t: 'Scegli tu la musica', n: 'Per tutta una serata, senza commenti.' },        // 16
    { e: '🍦', t: 'Gelato o aperitivo', n: 'Dove vuoi tu, offro io.' },                      // 32
    { e: '🍝', t: 'Cena cucinata da me', n: 'Scegli tu il menù.' },                           // 64
    { e: '💆', t: 'Massaggio di 10 minuti', n: 'Dove vuoi tu.' },                            // 128
    { e: '🍽️', t: 'Cena fuori', n: 'Scegli tu il posto, offro io.' },                        // 256
    { e: '🚗', t: 'Gita in giornata', n: 'Scegli tu dove.' },
    { e: '🧳', t: 'Weekend fuori', n: 'Scegli tu la meta.' },
    { e: '🌟', t: 'Il jolly: un desiderio', n: 'Chiedi, e (con ragionevolezza) si avvera.' }
  ];

  function buoni2048(cfg) {
    const BUONI = (Array.isArray(cfg.buoni) && cfg.buoni.length ? cfg.buoni : BUONI_2048).slice(0, 10).map((b, i) => ({ e: b.e || BUONI_2048[i % 10].e, t: b.t || ('Buono ' + (i + 1)), n: b.n || '' }));
    const NL = BUONI.length + 1;                                              // livelli: il 2 è una tessera normale, i buoni partono dal 4 (fino al 2048)
    const CH = 'calendario-avvento:buoni2048:' + (cfg.id || 'buoni');
    let d = { g: null, punti: 0, record: 0, sbloccati: {}, usati: {} };
    try { const r = JSON.parse(localStorage.getItem(CH) || 'null'); if (r) d = { g: Array.isArray(r.g) && r.g.length === 16 ? r.g.map(x => Math.max(0, Math.min(NL, x | 0))) : null, punti: Number(r.punti) || 0, record: Number(r.record) || 0, sbloccati: r.sbloccati || {}, usati: r.usati || {} }; } catch (e) { /* ignora */ }
    const salva = () => { try { localStorage.setItem(CH, JSON.stringify(d)); } catch (e) { /* ignora */ } };

    const radice = el('div', { class: 'd48' });
    const info = el('p', { class: 'gioco-info', testo: cfg.suggerimento || 'Scorri per unire due numeri uguali: ogni nuovo numero sblocca un buono!' });
    const stat = el('p', { class: 'cuori-record' });
    const toast = el('div', { class: 'd48-toast' }); toast.hidden = true;
    const tavola = el('div', { class: 'd48-tavola', role: 'application', 'aria-label': 'Tavola del 2048: scorri per muovere le tessere' });
    const overlay = el('div', { class: 'd48-ov' }); overlay.hidden = true;
    const box = el('div', { class: 'd48-box' }, tavola, overlay);
    const elenco = el('div', { class: 'd48-buoni' });
    const btn = (t, f, cls = 'bottone') => { const b = el('button', { class: cls, type: 'button', testo: t }); b.addEventListener('click', f); return b; };
    let nuove = new Set(), fuse = new Set(), tToast = 0, tConf = 0, vivo = true;

    const vuoto = () => Array(16).fill(0);
    function spawn() {
      const v = []; d.g.forEach((x, i) => { if (!x) v.push(i); });
      if (!v.length) return; const i = v[Math.floor(Math.random() * v.length)];
      d.g[i] = Math.random() < .9 ? 1 : 2; nuove.add(i);
    }
    function nuova() {
      d.g = vuoto(); d.punti = 0; nuove = new Set(); fuse = new Set(); spawn(); spawn(); overlay.hidden = true; salva(); disegna();
    }
    const righe = dir => {
      const L = [];
      for (let a = 0; a < 4; a++) {
        const q = [];
        for (let b = 0; b < 4; b++) q.push(dir === 'sx' ? a * 4 + b : dir === 'dx' ? a * 4 + 3 - b : dir === 'su' ? b * 4 + a : (3 - b) * 4 + a);
        L.push(q);
      }
      return L;
    };
    function muovi(dir) {
      if (!d.g || !overlay.hidden) return;
      nuove = new Set(); fuse = new Set(); let cambiato = false; const creati = new Set();
      for (const q of righe(dir)) {
        const vals = q.map(i => d.g[i]).filter(Boolean), out = [];
        for (let k = 0; k < vals.length; k++) {
          if (vals[k] === vals[k + 1] && vals[k] < NL) { out.push(vals[k] + 1); d.punti += 2 ** (vals[k] + 1); fuse.add(q[out.length - 1]); creati.add(vals[k] + 1); k++; }
          else out.push(vals[k]);
        }
        while (out.length < 4) out.push(0);
        q.forEach((i, k) => { if (d.g[i] !== out[k]) cambiato = true; d.g[i] = out[k]; });
      }
      if (!cambiato) { fuse = new Set(); return; }
      spawn(); if (d.punti > d.record) d.record = d.punti;
      sblocca(creati); salva(); disegna();
      if (!possibile()) fine();
    }
    const possibile = () => {
      if (d.g.some(x => !x)) return true;
      for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const x = d.g[r * 4 + c]; if ((c < 3 && x === d.g[r * 4 + c + 1]) || (r < 3 && x === d.g[(r + 1) * 4 + c])) return true; }
      return false;
    };
    // un buono si scopre solo UNENDO due tessere (non quando una tessera compare da sola)
    function sblocca(creati) {
      for (const k of [...creati].sort((a, b) => a - b)) {
        if (k < 2 || d.sbloccati[k]) continue;
        d.sbloccati[k] = true;
        const b = BUONI[k - 2];
        toast.textContent = `🎁 Buono scoperto: ${b.e} ${b.t}!`; toast.hidden = false; clearTimeout(tToast); tToast = setTimeout(() => { toast.hidden = true; }, 3200);
        if (k >= 4) festa();
      }
    }
    function fine() {
      const max = Math.max(0, ...d.g);
      overlay.replaceChildren(el('p', { class: 'orda-tit', testo: '😿 Nessuna mossa!' }), el('p', { testo: `Tessera più alta: ${2 ** max}  ·  Punti: ${d.punti}` }), el('p', { class: 'gioco-info', testo: 'I buoni già sbloccati restano tuoi.' }), btn('🔁 Nuova partita', nuova));
      overlay.hidden = false;
    }

    function disegna() {
      tavola.replaceChildren(...d.g.map((x, i) => el('div', { class: 'd48-c' + (x ? ' t' + x : '') + (nuove.has(i) ? ' nuova' : '') + (fuse.has(i) ? ' fusa' : '') },
        x ? [x >= 2 ? el('span', { class: 'd48-e', testo: d.sbloccati[x] ? BUONI[x - 2].e : '🎁' }) : null, el('span', { class: 'd48-n', testo: String(2 ** x) })] : [])));
      const nS = Object.keys(d.sbloccati).length, nU = Object.keys(d.usati).length;
      stat.textContent = `Punti: ${d.punti}  ·  Record: ${d.record}  ·  Buoni scoperti: ${nS}/${BUONI.length}${nU ? `  ·  Riscattati: ${nU}` : ''}`;
      elenco.replaceChildren(el('h3', { class: 'd48-h', testo: '🎟️ I tuoi buoni' }), ...BUONI.map((b, i) => voce(b, i + 2)));
    }
    function voce(b, k) {
      const sbl = !!d.sbloccati[k], usato = d.usati[k];
      const r = el('div', { class: 'd48-voce' + (sbl ? '' : ' chiuso') + (usato ? ' usato' : '') });
      r.append(el('span', { class: 'd48-badge t' + k, testo: String(2 ** k) }));
      const t = el('div', { class: 'd48-vt' });
      if (!sbl) t.append(el('strong', { testo: '🔒 Buono da scoprire' }), el('span', { class: 'd48-vn', testo: `Si sblocca con la tessera ${2 ** k}` }));
      else {
        t.append(el('strong', { testo: `${b.e} ${b.t}` }));
        if (b.n) t.append(el('span', { class: 'd48-vn', testo: b.n }));
        if (usato) t.append(el('span', { class: 'd48-vn', testo: `✅ Riscattato il ${usato}` }));
      }
      r.append(t);
      if (sbl && !usato) {
        const rb = btn('Riscatta', () => {
          if (rb.dataset.pronto) { clearTimeout(tConf); d.usati[k] = new Date().toLocaleDateString('it-IT', { day: 'numeric', month: 'numeric' }); salva(); festa(); disegna(); return; }
          rb.dataset.pronto = '1'; rb.textContent = 'Sicuro? Tocca ancora'; rb.classList.add('attenzione');
          clearTimeout(tConf); tConf = setTimeout(() => { if (rb.isConnected) { delete rb.dataset.pronto; rb.textContent = 'Riscatta'; rb.classList.remove('attenzione'); } }, 4000);
        }, 'bottone d48-riscatta');
        r.append(rb);
      } else if (usato) r.append(btn('↩️', () => { delete d.usati[k]; salva(); disegna(); }, 'bottone secondario d48-annulla'));
      return r;
    }

    /* ---------- controlli: scorrimento col dito, frecce della tastiera ---------- */
    let p0 = null;
    tavola.addEventListener('pointerdown', e => { p0 = { x: e.clientX, y: e.clientY, id: e.pointerId }; try { tavola.setPointerCapture(e.pointerId); } catch (er) { /* ignora */ } });
    tavola.addEventListener('pointerup', e => {
      if (!p0) return; const dx = e.clientX - p0.x, dy = e.clientY - p0.y; p0 = null;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 22) return;
      muovi(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'dx' : 'sx') : (dy > 0 ? 'giu' : 'su'));
    });
    tavola.addEventListener('pointercancel', () => { p0 = null; });
    const tasti = e => {
      const m = { ArrowLeft: 'sx', ArrowRight: 'dx', ArrowUp: 'su', ArrowDown: 'giu' }[e.key];
      if (!m || !vivo || !radice.isConnected) return; e.preventDefault(); muovi(m);
    };
    window.addEventListener('keydown', tasti);
    inPulizia(() => { vivo = false; window.removeEventListener('keydown', tasti); clearTimeout(tToast); clearTimeout(tConf); });

    const frecce = el('div', { class: 'd48-frecce' },
      btn('⬅️', () => muovi('sx'), 'bottone secondario'), btn('⬆️', () => muovi('su'), 'bottone secondario'),
      btn('⬇️', () => muovi('giu'), 'bottone secondario'), btn('➡️', () => muovi('dx'), 'bottone secondario'));
    const nuovaBtn = btn('🔁 Nuova partita', () => { if (nuovaBtn.dataset.pronto) { delete nuovaBtn.dataset.pronto; nuovaBtn.textContent = '🔁 Nuova partita'; nuova(); return; } nuovaBtn.dataset.pronto = '1'; nuovaBtn.textContent = 'Sicuro? Tocca ancora'; setTimeout(() => { delete nuovaBtn.dataset.pronto; nuovaBtn.textContent = '🔁 Nuova partita'; }, 3500); }, 'bottone secondario');

    radice.append(info, stat, toast, box, frecce, el('div', { class: 'cs-riga-az', style: 'justify-content:center' }, nuovaBtn), elenco);
    if (!d.g) { d.g = vuoto(); spawn(); spawn(); salva(); }
    disegna(); if (!possibile()) fine();
    return radice;
  }

  /* ----------------------------------------------------------------- ANGOLO DI CALMA */
  function relax(cfg) {
    const nome = cfg.nome || 'Max';
    const radice = el('div', { class: 'rl' });
    const info = el('p', { class: 'gioco-info', testo: cfg.suggerimento || `${nome} dorme. Accarezzalo col dito, accendi i suoni che ti piacciono e respira piano.` });

    // ----- la scena (finestra con la pioggia, coperta, gatto che dorme) -----
    let gocce = '';
    for (let i = 0; i < 26; i++) { const x = 36 + Math.round(Math.random() * 228); gocce += `<line x1="${x}" y1="10" x2="${x - 3}" y2="${20 + Math.round(Math.random() * 6)}" style="animation-duration:${(.7 + Math.random() * .6).toFixed(2)}s;animation-delay:-${(Math.random() * 1.4).toFixed(2)}s"/>`; }
    let stelle = '';
    for (const [x, y] of [[60, 50], [96, 38], [128, 66], [180, 46], [250, 90], [74, 100], [206, 118], [48, 138]]) stelle += `<circle cx="${x}" cy="${y}" r="1.3" fill="#fff6d8" opacity=".8"/>`;
    const scena = el('div', { class: 'rl-scena' });
    scena.innerHTML = `
      <svg viewBox="0 0 300 360" role="img" aria-label="${nome} dorme su una coperta, davanti a una finestra">
        <defs>
          <linearGradient id="rl-cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0f1830"/><stop offset="1" stop-color="#2a3a6a"/></linearGradient>
          <clipPath id="rl-fin"><rect x="34" y="28" width="232" height="162" rx="8"/></clipPath>
        </defs>
        <rect width="300" height="360" fill="#3d2f4a"/>
        <rect y="240" width="300" height="120" fill="#6b4a32"/>
        <rect x="30" y="24" width="240" height="170" rx="14" fill="#8a6a3a"/>
        <rect x="34" y="28" width="232" height="162" rx="8" fill="url(#rl-cielo)"/>
        <g clip-path="url(#rl-fin)">${stelle}<circle cx="228" cy="66" r="15" fill="#fff6d8"/><circle cx="234" cy="62" r="13" fill="#1d2a52"/>
          <g class="rl-pioggia">${gocce}</g></g>
        <path d="M150 28V190M34 109H266" stroke="#8a6a3a" stroke-width="4"/>
        <rect x="20" y="192" width="260" height="12" rx="4" fill="#9b7845"/>
        <ellipse cx="150" cy="290" rx="112" ry="40" fill="#b3202a"/>
        <ellipse cx="150" cy="290" rx="100" ry="33" fill="none" stroke="#e8c067" stroke-width="2" stroke-dasharray="5 6"/>
        <g class="rl-gatto">
          <path d="M205 292 C245 292 240 322 170 320" fill="none" stroke="#8a7358" stroke-width="15" stroke-linecap="round"/>
          <path d="M226 304q4 6 2 12M236 300q5 6 3 12" fill="none" stroke="#3f3125" stroke-width="3.5" stroke-linecap="round"/>
          <ellipse cx="152" cy="283" rx="62" ry="33" fill="#8a7358"/>
          <path d="M138 258q4 12 0 22M158 255q4 12 0 24M178 258q4 12 0 22M196 264q3 10 0 18" fill="none" stroke="#3f3125" stroke-width="4" stroke-linecap="round"/>
          <circle cx="104" cy="282" r="25" fill="#8a7358"/>
          <path d="M84 266l-4-22 20 12z" fill="#8a7358"/>
          <path d="M86 262l-1-12 9 6z" fill="#b98b78"/>
          <path d="M114 262C126 250 146 252 151 262C150 271 140 274 131 270C124 268 118 266 114 262Z" fill="#8a7358"/>
          <path d="M121 262C130 258 141 259 145 263" fill="none" stroke="#b98b78" stroke-width="3" stroke-linecap="round"/>
          <path d="M104 262v8M97 263l2 7M111 263l-2 7" fill="none" stroke="#3f3125" stroke-width="2.2" stroke-linecap="round"/>
          <ellipse cx="104" cy="292" rx="12" ry="8" fill="#b59c78"/>
          <path d="M91 281q5 5 10 0M112 281q5 5 10 0" fill="none" stroke="#1f160e" stroke-width="2.4" stroke-linecap="round"/>
          <path d="M104 289l-3 3h6z" fill="#c98a86"/>
          <path d="M96 296q8 4 16 0" fill="none" stroke="#1f160e" stroke-width="1.6" stroke-linecap="round"/>
        </g>
        <g class="rl-zzz" fill="#fff6d8" font-family="Georgia,serif" font-weight="700">
          <text x="76" y="232" font-size="16">z</text><text x="62" y="214" font-size="20">z</text><text x="46" y="192" font-size="24">Z</text></g>
      </svg>`;
    const bagliore = el('div', { class: 'rl-fuoco' });
    const cuori = el('div', { class: 'rl-cuori', 'aria-hidden': 'true' });
    const zona = el('div', { class: 'rl-zona', 'aria-label': `Accarezza ${nome}` });
    const respiro = el('div', { class: 'rl-respiro' }, el('div', { class: 'rl-cerchio' }), el('div', { class: 'rl-resp-t', testo: '' }));
    respiro.hidden = true;
    scena.append(bagliore, cuori, zona, respiro);

    // ----- suoni: pioggia e camino sono registrazioni vere (media/suoni, licenza CC0) che si ripetono senza stacco; le fusa sono sintetizzate e "respirano" -----
    const CH = 'calendario-avvento:relax:' + (cfg.id || 'relax');
    let ac = null, master = null, vivo = true, nodi = {}, tVita = 0, tRespiro = [], ultimoCuore = 0, ultimaCarezza = 0, tDecadi = 0, fase = 0;
    const stato = { pioggia: false, camino: false, fusa: false, respira: false };
    const MAXV = { pioggia: 1.5, camino: 1.5, fusa: 1.1 };                      // volume a cursore al massimo
    const liv = { pioggia: .5, camino: .5, fusa: .5 };                          // cursori (0–1)
    const v = { pioggia: 1, camino: 1 };                                        // "vita" dei suoni: passeggiata casuale
    try { const r = JSON.parse(localStorage.getItem(CH) || 'null'); if (r) for (const k of Object.keys(liv)) if (typeof r[k] === 'number') liv[k] = Math.max(0, Math.min(1, r[k])); } catch (e) { /* ignora */ }
    let tipoP = 0;                                                              // quale pioggia (0 = A, 1 = B, 2 = C)
    try { const r = JSON.parse(localStorage.getItem(CH) || 'null'); if (r && r.tipo >= 0 && r.tipo < 3) tipoP = r.tipo | 0; } catch (e) { /* ignora */ }
    const salvaLiv = () => { try { localStorage.setItem(CH, JSON.stringify({ ...liv, tipo: tipoP })); } catch (e) { /* ignora */ } };
    // iPhone/Safari: l'audio parte solo da un gesto dell'utente e di base tace con l'interruttore del silenzioso. Si "sveglia" con audioSession (iOS 16.4+) e con un
    // elemento <audio> silenzioso in ripetizione (iOS più vecchi): così l'audio esce anche col telefono in modalità silenziosa.
    let silenzio = null;
    function sbloccaIOS() {
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* ignora */ }
      try {
        if (!silenzio) {
          const n = 8000, b = new Uint8Array(44 + n), v = new DataView(b.buffer), sc = (o, t) => { for (let i = 0; i < t.length; i++) b[o + i] = t.charCodeAt(i); };
          sc(0, 'RIFF'); v.setUint32(4, 36 + n, true); sc(8, 'WAVE'); sc(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); sc(36, 'data'); v.setUint32(40, n, true); b.fill(128, 44);
          silenzio = new Audio(URL.createObjectURL(new Blob([b], { type: 'audio/wav' }))); silenzio.loop = true; silenzio.setAttribute('playsinline', '');
        }
        const p = silenzio.play(); if (p && p.catch) p.catch(() => { /* ignora */ });
      } catch (e) { /* ignora */ }
    }
    function audio() {
      sbloccaIOS();
      if (!ac) {
        const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
        ac = new C(); master = ac.createGain(); master.gain.value = .9; master.connect(ac.destination);
      }
      if (ac.state !== 'running') { try { const p = ac.resume(); if (p && p.catch) p.catch(() => { /* ignora */ }); } catch (e) { /* ignora */ } }
      return ac;
    }
    info.dataset.base = info.textContent;
    function verifica() {                                                      // se dopo un attimo l'audio non è partito lo diciamo, invece di restare muti
      setTimeout(() => {
        if (!vivo || !ac) return;
        if (ac.state !== 'running') { try { ac.resume(); } catch (e) { /* ignora */ } info.textContent = '🔇 L\'audio non è partito: tocca di nuovo il tasto. Controlla anche che il telefono non sia in modalità silenziosa e che il volume sia alto.'; }
        else if (info.textContent.startsWith('🔇')) info.textContent = info.dataset.base;
      }, 800);
    }
    function rumore(tipo) {
      const len = ac.sampleRate * 3, buf = ac.createBuffer(1, len, ac.sampleRate), dd = buf.getChannelData(0); let l = 0;
      for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; if (tipo === 'bruno') { l = (l + .02 * w) / 1.02; dd[i] = l * 3.5; } else dd[i] = w; }
      const s = ac.createBufferSource(); s.buffer = buf; s.loop = true; s.start(); return s;
    }
    const vol = (g, x, t = .6) => g.gain.setTargetAtTime(x, ac.currentTime, t);
    const filtro = (tipo, f, q) => { const b = ac.createBiquadFilter(); b.type = tipo; b.frequency.value = f; if (q) b.Q.value = q; return b; };
    const PIOGGE = ['media/suoni/pioggia.mp3', 'media/suoni/pioggia-b.mp3', 'media/suoni/pioggia-c.mp3'];   // A, B, C: da scegliere ascoltando
    const dati = {};
    function carica(file) {
      if (dati[file]) return Promise.resolve(dati[file]);
      return fetch(file).then(r => { if (!r.ok) throw new Error('no'); return r.arrayBuffer(); })
        .then(buf => new Promise((ok, ko) => ac.decodeAudioData(buf, ok, ko))).then(x => { dati[file] = x; return x; });
    }
    function suona(chiave, file) {                                              // registrazione ripetuta senza stacco (sostituisce quella in corso)
      carica(file).then(dati2 => {
        if (!vivo || !ac) return;
        if (nodi[chiave + 'Src']) { try { nodi[chiave + 'Src'].stop(); } catch (e) { /* ignora */ } }
        const src = ac.createBufferSource(); src.buffer = dati2; src.loop = true; src.connect(nodi[chiave + 'Mod']); src.start(); nodi[chiave + 'Src'] = src;
      }).catch(() => { info.textContent = 'Non riesco a caricare il suono: ricarica la pagina.'; });
    }
    function creaRegistrazione(chiave, file) {
      const mod = ac.createGain(), g = ac.createGain(); g.gain.value = 0; mod.connect(g); g.connect(master); nodi[chiave] = g; nodi[chiave + 'Mod'] = mod;
      suona(chiave, file);
    }
    function creaFusa() {
      const s = rumore('bruno'), lp = filtro('lowpass', 170), m = ac.createGain(), resp = ac.createGain(), a = ac.createGain(), lfo = ac.createOscillator(), prof = ac.createGain();
      m.gain.value = .5; resp.gain.value = 1; a.gain.value = 0; lfo.frequency.value = 25; prof.gain.value = .5; lfo.connect(prof); prof.connect(m.gain); lfo.start();
      s.connect(lp); lp.connect(m); m.connect(resp); resp.connect(a); a.connect(master); nodi.fusa = a; nodi.fusaResp = resp; nodi.fusaLfo = lfo;
    }
    const passo = (x, lo, hi, st) => Math.max(lo, Math.min(hi, x + (Math.random() - .5) * st));
    function vita() {                                                           // ogni ~350 ms i suoni cambiano un poco
      if (!vivo || !ac || !nodi.pioggia) return; const t = ac.currentTime;
      v.pioggia = passo(v.pioggia, .8, 1.2, .25); nodi.pioggiaMod.gain.setTargetAtTime(v.pioggia, t, .9);
      v.camino = passo(v.camino, .8, 1.2, .25); nodi.caminoMod.gain.setTargetAtTime(v.camino, t, .9);
      fase += .39 * (2 * Math.PI) / 3.4;                                       // un "respiro" delle fusa ogni ~3,4 s
      nodi.fusaResp.gain.setTargetAtTime((.62 + .38 * Math.sin(fase)) * (.9 + Math.random() * .2), t, .18);
      nodi.fusaLfo.frequency.setTargetAtTime(22 + Math.random() * 6, t, .3);
    }
    function volumi() {
      if (!ac || !nodi.pioggia) return; const carezza = Date.now() - ultimaCarezza < 900;
      vol(nodi.pioggia, stato.pioggia ? liv.pioggia * MAXV.pioggia : 0); vol(nodi.camino, stato.camino ? liv.camino * MAXV.camino : 0);
      const f = liv.fusa * MAXV.fusa; vol(nodi.fusa, carezza || attivo ? f : stato.fusa ? f * .7 : 0, carezza || attivo ? .2 : .35);
    }
    const aggiornaSuoni = () => volumi();
    function preparaAudio() {
      if (!audio()) return false;
      if (!nodi.pioggia) { creaRegistrazione('pioggia', PIOGGE[tipoP]); creaRegistrazione('camino', 'media/suoni/fuoco.mp3'); creaFusa(); tVita = setInterval(vita, 350); }
      return true;
    }

    // ----- comandi -----
    const bott = {};
    function interruttore(chiave, etichetta, extra) {
      const b = el('button', { class: 'bottone secondario rl-b', type: 'button', 'aria-pressed': 'false', testo: etichetta });
      b.addEventListener('click', () => {
        stato[chiave] = !stato[chiave]; b.setAttribute('aria-pressed', stato[chiave] ? 'true' : 'false'); b.classList.toggle('acceso', stato[chiave]);
        if (chiave !== 'respira') { if (stato[chiave] && !preparaAudio()) { info.textContent = 'Il suono non è disponibile su questo telefono.'; return; } }
        if (chiave === 'pioggia') scena.classList.toggle('piove', stato.pioggia);
        if (chiave === 'camino') scena.classList.toggle('fuoco', stato.camino);
        if (chiave === 'respira') respirazione();
        aggiornaSuoni();
        if (chiave !== 'respira' && stato[chiave]) verifica();
      });
      bott[chiave] = b; return b;
    }
    function respirazione() {
      tRespiro.forEach(clearTimeout); tRespiro = [];
      respiro.hidden = !stato.respira; if (!stato.respira) return;
      const t = respiro.querySelector('.rl-resp-t'), c = respiro.querySelector('.rl-cerchio');
      const ciclo = () => {
        if (!vivo || !stato.respira) return;
        t.textContent = 'Inspira…'; c.className = 'rl-cerchio su';
        tRespiro.push(setTimeout(() => { if (!stato.respira) return; t.textContent = 'Espira…'; c.className = 'rl-cerchio giu'; }, 4000));
        tRespiro.push(setTimeout(ciclo, 10000));
      };
      ciclo();
    }
    const comandi = el('div', { class: 'rl-comandi' },
      interruttore('pioggia', '🌧️ Pioggia'), interruttore('camino', '🔥 Camino'), interruttore('fusa', '😺 Fusa'), interruttore('respira', '🫧 Respira'));

    // ----- carezze -----
    let attivo = false;
    const accarezza = e => {
      if (!attivo) return; const ora = Date.now(); ultimaCarezza = ora;
      if (ac && nodi.fusa) vol(nodi.fusa, .75, .2);
      if (ora - ultimoCuore > 230) {
        ultimoCuore = ora; const r = zona.getBoundingClientRect(), s = scena.getBoundingClientRect();
        const h = el('span', { class: 'rl-cuore', testo: ['💗', '🧡', '💛', '🤍'][Math.floor(Math.random() * 4)], style: `left:${Math.max(0, Math.min(94, (e.clientX - s.left) / s.width * 100 + (Math.random() - .5) * 8))}%;top:${Math.max(0, (e.clientY - s.top) / s.height * 100 - 4)}%` });
        cuori.append(h); setTimeout(() => h.remove(), 1700); void r;
      }
      clearTimeout(tDecadi); tDecadi = setTimeout(aggiornaSuoni, 1000);
    };
    zona.addEventListener('pointerdown', e => { attivo = true; try { zona.setPointerCapture(e.pointerId); } catch (er) { /* ignora */ } preparaAudio(); accarezza(e); });
    zona.addEventListener('pointermove', accarezza);
    const fineCarezza = () => { attivo = false; preparaAudio(); clearTimeout(tDecadi); tDecadi = setTimeout(aggiornaSuoni, 1000); };   // (anche alla fine del tocco: su iPhone è quello che vale come gesto)
    zona.addEventListener('pointerup', fineCarezza); zona.addEventListener('pointercancel', fineCarezza);

    inPulizia(() => { vivo = false; clearInterval(tVita); clearTimeout(tDecadi); tRespiro.forEach(clearTimeout); try { if (ac) ac.close(); } catch (e) { /* ignora */ } try { if (silenzio) silenzio.pause(); } catch (e) { /* ignora */ } });

    const cursore = (chiave, etichetta) => {
      const inp = el('input', { type: 'range', min: '0', max: '100', step: '1', value: String(Math.round(liv[chiave] * 100)), 'aria-label': 'Intensità: ' + etichetta });
      inp.addEventListener('input', () => {
        liv[chiave] = Number(inp.value) / 100; salvaLiv();
        if (!stato[chiave] && liv[chiave] > 0) bott[chiave].click(); else volumi();
      });
      return el('label', { class: 'rl-cursore' }, el('span', { testo: etichetta }), inp);
    };
    const cursori = el('div', { class: 'rl-cursori' }, cursore('pioggia', '🌧️ Pioggia'), cursore('camino', '🔥 Camino'), cursore('fusa', '😺 Fusa'));
    const scelta = el('div', { class: 'rl-scelta' }, el('span', { testo: 'Tipo di pioggia:' }));
    ['A', 'B', 'C'].forEach((n, i) => {
      const bb = el('button', { class: 'bottone secondario rl-b' + (i === tipoP ? ' acceso' : ''), type: 'button', testo: n, 'aria-pressed': i === tipoP ? 'true' : 'false' });
      bb.addEventListener('click', () => {
        tipoP = i; salvaLiv(); [...scelta.querySelectorAll('button')].forEach((x, k) => { x.classList.toggle('acceso', k === i); x.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
        if (!stato.pioggia) bott.pioggia.click(); else if (nodi.pioggia) suona('pioggia', PIOGGE[i]);
      });
      scelta.append(bb);
    });
    radice.append(info, scena, comandi, cursori, scelta, el('p', { class: 'gioco-info rl-nota', testo: 'Se non senti i suoni, controlla che il telefono non sia in modalità silenziosa.' }));
    return radice;
  }

  /* ----------------------------------------------------------------- BISCOTTO DELLA FORTUNA */
  // BOZZA dei messaggi scritta da Claude: da rileggere e cambiare (si possono sostituire da contenuti.js con messaggi: [...]).
  const BISCOTTI = [
    'Oggi qualcuno pensa a te più di quanto immagini.',
    'Oggi ti ricorderai tutto. Quasi.',
    'Il posto più caldo del divano è già stato occupato da Max. Se lo vuoi, chiedi gentilmente.',
    'Una cosa piccola oggi andrà benissimo. Accorgitene.',
    'Il pacco che aspetti arriverà esattamente quando sarai sotto la doccia.',
    'Oggi non devi essere produttivo. Devi solo essere te.',
    'Chi dimentica le cose, ricorda le persone. Funziona così.',
    'Un abbraccio ti aspetta. Non scade, ma è meglio non farlo aspettare.',
    'Lunedì sarà gentile con te. Non è una promessa, è una speranza.',
    'Stasera si mangia bene. Non so cosa, ma lo so.',
    'Ricordati di bere un bicchiere d\'acqua. Lo dice il biscotto, non io.',
    'Qualcuno ride ancora a una tua battuta di tre settimane fa.',
    'Oggi una coccola al gatto vale doppio.',
    'Non hai perso niente. È solo in un posto che ancora non hai guardato.',
    'Un giorno questa casa sarà piena di libri. Intanto, una mensola alla volta.',
    'Il momento giusto per fare una pausa è esattamente adesso.',
    'Fai finta di essere calmo: di solito funziona.',
    'Domani avrai già dimenticato questo messaggio. Per fortuna c\'è la raccolta.',
    'Una persona che ti vuole bene ti sta pensando mentre leggi questo.',
    'Ti conviene portare l\'ombrello. O comunque sapere dove l\'hai lasciato.',
    'Oggi le cose vanno al loro posto. Anche quelle che non sai dove sia.',
    'C\'è una playlist giusta per questo momento. La troverai a metà del secondo ascolto.',
    'Il tuo lato migliore oggi è quello che fa le fusa.',
    'Nessuna notifica è urgente quanto una pausa caffè.',
    'Hai fatto più cose di quelle che ti accorgi di aver fatto.',
    'Presto avrai un nuovo angolo preferito. Il gatto lo troverà prima di te.',
    'Non esistono errori di trasloco: solo scatole con una storia.',
    'Un pensiero gentile ti sta arrivando. Tieni il telefono a portata di mano.',
    'La giornata migliore è quella in cui ci si sente a casa. Anche in mezzo alle scatole.',
    'Fai una cosa per volta, e falla bene. Il gatto lo fa da sempre.',
    'Oggi qualcosa si sistemerà da solo. Lascialo fare.',
    'Se non sai dove sono gli occhiali, guarda sulla testa. Ma poi dillo a me.',
    'Ricordati che sei bravo in cose che nemmeno sai di saper fare.',
    'Stasera: divano, coperta, gatto. Nell\'ordine che preferisci.',
    'La fortuna di oggi ha le orecchie a punta e fa miao.',
    'Non è tardi. Non è presto. È proprio il momento giusto.'
  ];

  function biscotto(cfg) {
    const MSG = (Array.isArray(cfg.messaggi) && cfg.messaggi.length ? cfg.messaggi : BISCOTTI).map(String);
    const CH = 'calendario-avvento:biscotto:' + (cfg.id || 'biscotto');
    const N = MSG.length;
    let d = { ordine: [], pos: 0, aperti: [] };
    try {
      const r = JSON.parse(localStorage.getItem(CH) || 'null');
      if (r) d = { ordine: (r.ordine || []).filter(i => i >= 0 && i < N), pos: Number(r.pos) || 0, aperti: (r.aperti || []).filter(i => i >= 0 && i < N) };
    } catch (e) { /* ignora */ }
    const salva = () => { try { localStorage.setItem(CH, JSON.stringify(d)); } catch (e) { /* ignora */ } };
    const mazzo = escludi => { const o = mescola([...Array(N).keys()]); if (escludi != null && N > 1 && o[0] === escludi) [o[0], o[1]] = [o[1], o[0]]; return o; };
    if (d.ordine.length !== N || d.pos >= N) { d.ordine = mazzo(); d.pos = 0; }

    const radice = el('div', { class: 'fc' });
    const info = el('p', { class: 'gioco-info', testo: cfg.suggerimento || 'Tocca il biscotto per spezzarlo.' });
    const forma = 'M34 128C34 52 128 30 160 92C192 30 266 52 266 128C266 168 202 176 150 152C98 176 34 168 34 128Z';
    const bott = el('button', { class: 'fc-biscotto', type: 'button', 'aria-label': 'Spezza il biscotto' });
    bott.innerHTML = `
      <svg viewBox="0 0 300 200" aria-hidden="true">
        <defs>
          <linearGradient id="fc-oro" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1c56a"/><stop offset="1" stop-color="#d79a3a"/></linearGradient>
          <clipPath id="fc-sx"><rect x="0" y="0" width="150" height="200"/></clipPath>
          <clipPath id="fc-dx"><rect x="150" y="0" width="150" height="200"/></clipPath>
        </defs>
        <ellipse cx="150" cy="184" rx="104" ry="9" fill="rgba(0,0,0,.2)"/>
        <g class="fc-meta fc-m1" clip-path="url(#fc-sx)"><path d="${forma}" fill="url(#fc-oro)" stroke="#a8691a" stroke-width="3" stroke-linejoin="round"/><path d="M70 100C90 70 128 66 148 96" fill="none" stroke="#fff3c9" stroke-width="4" stroke-linecap="round" opacity=".6"/></g>
        <g class="fc-meta fc-m2" clip-path="url(#fc-dx)"><path d="${forma}" fill="url(#fc-oro)" stroke="#a8691a" stroke-width="3" stroke-linejoin="round"/><path d="M178 90C200 66 236 72 250 100" fill="none" stroke="#fff3c9" stroke-width="4" stroke-linecap="round" opacity=".6"/></g>
      </svg>`;
    const striscia = el('div', { class: 'fc-striscia' });
    const frase = el('p', { class: 'fc-frase' }), numeri = el('p', { class: 'fc-numeri' });
    striscia.append(el('div', { class: 'fc-carta' }, frase, numeri));
    const altro = el('button', { class: 'bottone fc-altro', type: 'button', testo: '🥠 Un altro biscotto' });
    const raccolta = el('details', { class: 'fc-raccolta' });
    let aperto = false;

    function disegnaRaccolta() {
      raccolta.hidden = !d.aperti.length;
      raccolta.replaceChildren(el('summary', { testo: `📜 I biscotti già aperti (${d.aperti.length} su ${N})` }),
        el('ol', { reversed: 'reversed' }, ...[...d.aperti].reverse().map(i => el('li', { testo: MSG[i] }))));
    }
    function apri() {
      if (aperto) return; aperto = true;
      const i = d.ordine[d.pos++]; if (d.pos >= N) { d.ordine = mazzo(i); d.pos = 0; }
      if (!d.aperti.includes(i)) d.aperti.push(i);
      salva();
      const n = new Set(); while (n.size < 6) n.add(1 + Math.floor(Math.random() * 90));
      frase.textContent = MSG[i]; numeri.textContent = 'Numeri fortunati: ' + [...n].sort((a, b) => a - b).join(' · ');
      radice.classList.add('aperto'); info.textContent = '';
      disegnaRaccolta();
      setTimeout(() => { if (radice.isConnected) striscia.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, 500);
    }
    function nuovo() { aperto = false; radice.classList.remove('aperto'); info.textContent = cfg.suggerimento || 'Tocca il biscotto per spezzarlo.'; }
    bott.addEventListener('click', apri);
    altro.addEventListener('click', nuovo);

    radice.append(info, bott, striscia, el('div', { class: 'fc-az' }, altro), raccolta);
    disegnaRaccolta();
    return radice;
  }

  /* ----------------------------------------------------------------- LANTERNE NEL CIELO */
  function lanterne(cfg) {
    const CH = 'calendario-avvento:lanterne:' + (cfg.id || 'lanterne');
    let desideri = [];
    try { const r = JSON.parse(localStorage.getItem(CH) || 'null'); if (Array.isArray(r)) desideri = r.filter(x => x && typeof x.t === 'string').slice(-40); } catch (e) { /* ignora */ }
    const salva = () => { try { localStorage.setItem(CH, JSON.stringify(desideri)); } catch (e) { /* ignora */ } };

    const radice = el('div', { class: 'lan' });
    const info = el('p', { class: 'gioco-info', testo: cfg.suggerimento || 'Scrivi un desiderio (anche solo una parola) e lascia salire la lanterna. Tocca una lanterna per rileggere il suo desiderio.' });
    const cv = el('canvas', { class: 'lan-canvas', 'aria-label': 'Cielo notturno con le lanterne' }), ctx = cv.getContext('2d');
    const box = el('div', { class: 'lan-box' }, cv);
    const didascalia = el('p', { class: 'lan-didascalia', 'aria-live': 'polite' });
    const campo = el('input', { class: 'estr-campo', type: 'text', maxlength: '60', placeholder: 'Il tuo desiderio…', 'aria-label': 'Il tuo desiderio', style: 'width:100%;box-sizing:border-box' });
    const bVia = el('button', { class: 'bottone', type: 'button', testo: '🏮 Lascia andare la lanterna' });
    const form = el('div', { class: 'lan-form' }, campo, bVia);

    let W = 320, H = 420, dpr = 1, raf = 0, ultimo = 0, vivo = true, ro = null, t = 0, tDid = 0;
    const lanterne = [], stelle = [];
    const rnd = (a, b) => a + Math.random() * (b - a);
    const seme = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

    function creaStelle() { stelle.length = 0; for (let i = 0; i < 70; i++) stelle.push({ x: Math.random(), y: Math.random() * .8, r: rnd(.5, 1.5), f: rnd(0, 6.28), v: rnd(.6, 1.8) }); }
    function nuovaLanterna(testo, opzioni = {}) {
      const L = { x: opzioni.x ?? rnd(.08, .92), y: opzioni.y ?? rnd(.1, 1.05), s: opzioni.s ?? rnd(.55, 1), v: rnd(.012, .028), fase: rnd(0, 6.28), sw: rnd(.4, 1), testo: testo || '', mostra: opzioni.mostra || 0, extra: opzioni.extra || 0, ambient: !testo, alpha: opzioni.alpha ?? 1 };
      lanterne.push(L); return L;
    }
    function inizia() {
      lanterne.length = 0; creaStelle();
      for (let i = 0; i < 7; i++) nuovaLanterna('', { alpha: .55, s: rnd(.35, .7) });                    // lanterne "di compagnia"
      desideri.forEach((d, i) => nuovaLanterna(d.t, { x: .08 + seme(i) * .84, y: .08 + seme(i + 50) * .9, s: .5 + seme(i + 9) * .45, alpha: .8 }));
    }
    function dimensiona() {
      const w = Math.max(240, Math.floor(box.clientWidth || cv.parentElement.clientWidth || 320)); W = w; H = Math.round(w * 1.3);
      dpr = Math.min(window.devicePixelRatio || 1, 2); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px';
    }

    function disegnaLanterna(L) {
      const cx = L.x * W + Math.sin(t * L.sw + L.fase) * 8 * L.s, cy = L.y * H, w = 30 * L.s, h = 40 * L.s, f = .82 + .18 * Math.sin(t * 7 + L.fase * 3) * Math.sin(t * 3.1 + L.fase);
      const a = L.alpha;
      ctx.save(); ctx.globalAlpha = a;
      const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, w * 3.2); g.addColorStop(0, `rgba(255,190,90,${.5 * f})`); g.addColorStop(1, 'rgba(255,150,40,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, w * 3.2, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.moveTo(cx - w * .42, cy - h / 2); ctx.lineTo(cx + w * .42, cy - h / 2); ctx.quadraticCurveTo(cx + w * .62, cy, cx + w * .32, cy + h / 2); ctx.lineTo(cx - w * .32, cy + h / 2); ctx.quadraticCurveTo(cx - w * .62, cy, cx - w * .42, cy - h / 2); ctx.closePath();
      const c = ctx.createLinearGradient(0, cy - h / 2, 0, cy + h / 2); c.addColorStop(0, `rgba(255,236,170,${f})`); c.addColorStop(.6, `rgba(255,170,70,${f})`); c.addColorStop(1, `rgba(230,110,40,${f})`);
      ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = 'rgba(120,60,20,.7)'; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = 'rgba(90,40,15,.85)'; ctx.fillRect(cx - w * .42, cy - h / 2 - 2, w * .84, 3); ctx.fillRect(cx - w * .32, cy + h / 2 - 1, w * .64, 3);
      ctx.restore();
      if (L.mostra > 0 && L.testo) {                                                                       // il desiderio appena lasciato resta scritto per un po'
        ctx.save(); ctx.globalAlpha = Math.min(1, L.mostra / 2); ctx.fillStyle = '#fff6d8'; ctx.shadowColor = 'rgba(0,0,0,.8)'; ctx.shadowBlur = 4;
        ctx.font = `italic ${Math.round(14 * (W / 320))}px Georgia, serif`; ctx.textAlign = 'center';
        const parole = L.testo.split(' '); let riga = '', y = cy + h / 2 + 22; const righe = [];
        for (const p of parole) { const prova = riga ? riga + ' ' + p : p; if (ctx.measureText(prova).width > W * .7 && riga) { righe.push(riga); riga = p; } else riga = prova; }
        if (riga) righe.push(riga); righe.forEach((r, k) => ctx.fillText(r, Math.max(W * .36, Math.min(W * .64, cx)), y + k * 17));
        ctx.restore();
      }
    }
    function disegnaScena() {
      const sf = ctx.createLinearGradient(0, 0, 0, H); sf.addColorStop(0, '#0b1230'); sf.addColorStop(.55, '#26224f'); sf.addColorStop(1, '#4b2f55');
      ctx.fillStyle = sf; ctx.fillRect(0, 0, W, H);
      for (const s of stelle) { ctx.globalAlpha = .45 + .45 * Math.sin(t * s.v + s.f); ctx.fillStyle = '#fff6d8'; ctx.beginPath(); ctx.arc(s.x * W, s.y * H, s.r, 0, 7); ctx.fill(); }
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#fff6d8'; ctx.beginPath(); ctx.arc(W * .8, H * .13, 20, 0, 7); ctx.fill(); ctx.fillStyle = '#26224f'; ctx.beginPath(); ctx.arc(W * .8 + 8, H * .13 - 5, 17, 0, 7); ctx.fill();
      for (const L of lanterne) disegnaLanterna(L);
      // colline e gatto che guarda in su
      ctx.fillStyle = '#120d22'; ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(0, H * .9); ctx.quadraticCurveTo(W * .25, H * .84, W * .5, H * .91); ctx.quadraticCurveTo(W * .78, H * .96, W, H * .88); ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
      const gx = W * .22, gy = H * .865, k = W / 320;
      ctx.beginPath(); ctx.ellipse(gx, gy, 11 * k, 14 * k, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(gx, gy - 17 * k, 8 * k, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.moveTo(gx - 8 * k, gy - 21 * k); ctx.lineTo(gx - 6 * k, gy - 31 * k); ctx.lineTo(gx - 1 * k, gy - 24 * k); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(gx + 8 * k, gy - 21 * k); ctx.lineTo(gx + 6 * k, gy - 31 * k); ctx.lineTo(gx + 1 * k, gy - 24 * k); ctx.closePath(); ctx.fill();
      ctx.lineWidth = 4 * k; ctx.strokeStyle = '#120d22'; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(gx + 9 * k, gy + 10 * k); ctx.quadraticCurveTo(gx + 26 * k, gy + 8 * k, gx + 24 * k, gy - 6 * k); ctx.stroke();
    }
    function passo(now) {
      if (!vivo) return; const dt = Math.min(.05, (now - ultimo) / 1000 || .016); ultimo = now; t += dt;
      for (const L of lanterne) {
        const rapida = L.extra > 0 ? 1 + L.extra * 5 : 1; L.y -= L.v * dt * rapida; if (L.extra > 0) L.extra = Math.max(0, L.extra - dt * .25);
        if (L.mostra > 0) L.mostra -= dt;
        if (L.y < -.1) { L.y = 1.08; L.x = L.ambient ? rnd(.08, .92) : L.x; }
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); disegnaScena();
      raf = requestAnimationFrame(passo);
    }
    function mostra(testo) { didascalia.textContent = testo; clearTimeout(tDid); tDid = setTimeout(() => { didascalia.textContent = ''; }, 5000); }
    cv.addEventListener('pointerdown', e => {
      const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; let migliore = null, md = 1e9;
      for (const L of lanterne) { if (!L.testo) continue; const cx = L.x * W, cy = L.y * H, d = Math.hypot(x - cx, y - cy); if (d < md) { md = d; migliore = L; } }
      if (migliore && md < 46) mostra('🏮 «' + migliore.testo + '»');
    });
    function lascia() {
      const testo = campo.value.trim().slice(0, 60); bVia.disabled = true; setTimeout(() => { bVia.disabled = false; }, 1500);
      const L = nuovaLanterna(testo, { x: .5, y: .82, s: .95, mostra: testo ? 9 : 0, extra: 1 }); L.ambient = !testo; L.alpha = 1;
      if (testo) { desideri.push({ t: testo, d: Date.now() }); desideri = desideri.slice(-40); salva(); }
      campo.value = ''; if (lanterne.length > 70) { const i = lanterne.findIndex(x => x.ambient); if (i >= 0) lanterne.splice(i, 1); }
    }
    bVia.addEventListener('click', lascia);
    campo.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); lascia(); } });

    radice.append(info, box, didascalia, form);
    // parte quando la scheda è nella pagina e ha una larghezza
    dimensiona(); inizia(); raf = requestAnimationFrame(passo);
    if (window.ResizeObserver) { ro = new ResizeObserver(() => { dimensiona(); }); ro.observe(box); }
    inPulizia(() => { vivo = false; cancelAnimationFrame(raf); clearTimeout(tDid); if (ro) ro.disconnect(); });
    return radice;
  }

  /* ----------------------------------------------------------------- COSA CUCINO */
  // BOZZA: le ricette sono scritte da Claude (semplici, per 1 persona) e vanno rilette. Sempre in casa: acqua, sale, olio, pepe.
  const CUCINA_ING = [
    ['Dispensa', [['pasta', '🍝', 'Pasta'], ['riso', '🍚', 'Riso'], ['farina', '🌾', 'Farina'], ['pane', '🍞', 'Pane'], ['passata', '🍅', 'Passata di pomodoro'], ['tonno', '🐟', 'Tonno in scatola'], ['legumi', '🫘', 'Fagioli o ceci in scatola'], ['zucchero', '🍬', 'Zucchero'], ['lievito', '🧁', 'Lievito per dolci'], ['piselli', '🟢', 'Piselli'], ['gnocchi', '🥟', 'Gnocchi di patate'], ['miele', '🍯', 'Miele'], ['cioccolato', '🍫', 'Cioccolato']]],
    ['Frigo', [['uova', '🥚', 'Uova'], ['latte', '🥛', 'Latte'], ['burro', '🧈', 'Burro'], ['parmigiano', '🧀', 'Parmigiano'], ['mozzarella', '🧀', 'Mozzarella'], ['prosciutto', '🥓', 'Prosciutto cotto'], ['pancetta', '🥓', 'Pancetta o guanciale'], ['ricotta', '🧀', 'Ricotta'], ['yogurt', '🥛', 'Yogurt'], ['panna', '🥛', 'Panna da cucina']]],
    ['Verdura e frutta', [['pomodori', '🍅', 'Pomodori'], ['cipolla', '🧅', 'Cipolla'], ['aglio', '🧄', 'Aglio'], ['patate', '🥔', 'Patate'], ['zucchine', '🥒', 'Zucchine'], ['peperoni', '🫑', 'Peperoni'], ['spinaci', '🥬', 'Spinaci'], ['funghi', '🍄', 'Funghi'], ['melanzane', '🍆', 'Melanzane'], ['limone', '🍋', 'Limone'], ['basilico', '🌿', 'Basilico'], ['prezzemolo', '🌿', 'Prezzemolo'], ['peperoncino', '🌶️', 'Peperoncino'], ['carote', '🥕', 'Carote'], ['insalata', '🥗', 'Insalata'], ['banane', '🍌', 'Banane'], ['mele', '🍎', 'Mele']]],
    ['Carne e pesce', [['pollo', '🍗', 'Petto di pollo'], ['macinato', '🥩', 'Carne macinata'], ['salsiccia', '🌭', 'Salsiccia'], ['pesce', '🐟', 'Filetti di pesce']]]
  ];
  // ricetta(titolo, emoji, tempo, [ingredienti necessari], [ingredienti facoltativi], [quantità], [passi], consiglio)
  const ricetta = (n, e, t, i, o, q, p, c) => ({ n, e, t, i, o, q, p, c: c || '' });
  const CUCINA_RICETTE = [
    ricetta('Pasta aglio, olio e peperoncino', '🌶️', '15 min', ['pasta', 'aglio'], ['peperoncino', 'prezzemolo'],
      ['80–100 g di pasta', '1–2 spicchi d\'aglio', 'olio, sale', 'peperoncino, se ti piace'],
      ['Cuoci la pasta in acqua salata.', 'Intanto scalda 4 cucchiai d\'olio a fuoco basso con l\'aglio a fettine e il peperoncino, senza farlo scurire: se brucia diventa amaro.', 'Scola la pasta tenendo mezzo bicchiere d\'acqua di cottura, versala in padella e saltala 1 minuto, aggiungendo un po\' d\'acqua.'],
      'L\'acqua di cottura rende la salsa cremosa.'),
    ricetta('Pasta al pomodoro', '🍅', '20 min', ['pasta', 'passata'], ['cipolla', 'aglio', 'basilico', 'parmigiano'],
      ['80–100 g di pasta', '200 g di passata', 'mezza cipolla o 1 spicchio d\'aglio', 'olio, sale'],
      ['Soffriggi la cipolla tritata (o l\'aglio) in 3 cucchiai d\'olio per 3 minuti a fuoco dolce.', 'Aggiungi la passata e un pizzico di sale e cuoci 10–12 minuti a fuoco basso.', 'Cuoci la pasta, scolala e uniscila al sugo con basilico e parmigiano, se li hai.'],
      'Un pizzico di zucchero toglie l\'acidità della passata.'),
    ricetta('Pasta al tonno', '🐟', '20 min', ['pasta', 'tonno', 'passata'], ['aglio', 'prezzemolo', 'peperoncino'],
      ['80–100 g di pasta', '1 scatoletta di tonno', '150 g di passata', '1 spicchio d\'aglio', 'olio, sale'],
      ['Soffriggi l\'aglio in 2 cucchiai d\'olio per 1 minuto, poi aggiungi la passata e cuoci 8 minuti.', 'Spegni il fuoco, unisci il tonno sgocciolato e mescola: il tonno non va cotto troppo.', 'Cuoci la pasta, scolala e saltala nel sugo con un po\' di prezzemolo.']),
    ricetta('Carbonara', '🥚', '25 min', ['pasta', 'uova', 'pancetta', 'parmigiano'], [],
      ['100 g di pasta', '2 uova (o 1 uovo + 1 tuorlo)', '50 g di pancetta o guanciale a dadini', '30 g di parmigiano (o pecorino) grattugiato', 'pepe nero'],
      ['Cuoci la pasta in acqua con pochissimo sale: pancetta e formaggio sono già salati.', 'Rosola la pancetta in padella senza olio finché è croccante, poi spegni il fuoco.', 'In una ciotola sbatti le uova con il formaggio e molto pepe.', 'Scola la pasta tenendo un po\' d\'acqua, versala nella padella con la pancetta (fuoco spento) e unisci la crema d\'uovo mescolando in fretta, con un cucchiaio d\'acqua di cottura alla volta, finché è cremosa.'],
      'Mai sul fuoco acceso quando metti le uova, altrimenti diventano una frittata.'),
    ricetta('Pasta burro e parmigiano', '🧈', '12 min', ['pasta', 'burro', 'parmigiano'], [],
      ['80–100 g di pasta', '20 g di burro', '3 cucchiai di parmigiano'],
      ['Cuoci la pasta al dente e tieni un mestolo d\'acqua di cottura.', 'Scolala e rimettila nella pentola con burro, parmigiano e un po\' d\'acqua di cottura.', 'Mescola energicamente per 1 minuto finché diventa cremosa.'],
      'Un po\' di pepe nero macinato sopra, e sei a posto.'),
    ricetta('Pasta con le zucchine', '🥒', '20 min', ['pasta', 'zucchine'], ['aglio', 'parmigiano'],
      ['80–100 g di pasta', '1 zucchina media', '1 spicchio d\'aglio', 'olio, sale, parmigiano (se vuoi)'],
      ['Taglia la zucchina a rondelle sottili.', 'Scalda 3 cucchiai d\'olio con l\'aglio, aggiungi le zucchine e cuoci 8–10 minuti mescolando, finché sono dorate e tenere.', 'Cuoci la pasta, scolala tenendo un po\' d\'acqua e saltala in padella con le zucchine e il parmigiano.'],
      'Schiaccia qualche rondella con la forchetta per fare una cremina.'),
    ricetta('Pasta limone e parmigiano', '🍋', '15 min', ['pasta', 'limone', 'burro', 'parmigiano'], [],
      ['80–100 g di pasta', '1 limone (scorza e succo di mezzo)', '20 g di burro', '3 cucchiai di parmigiano'],
      ['Cuoci la pasta al dente e tieni un po\' d\'acqua di cottura.', 'In padella sciogli il burro con la scorza grattugiata (solo la parte gialla) e il succo di mezzo limone.', 'Aggiungi la pasta scolata e un po\' d\'acqua di cottura, spegni il fuoco, unisci il parmigiano e mescola finché è cremosa.']),
    ricetta('Pasta e fagioli veloce', '🫘', '25 min', ['pasta', 'legumi'], ['passata', 'cipolla', 'aglio'],
      ['1 scatola di fagioli (circa 250 g)', '60 g di pasta corta', 'mezza cipolla', '100 g di passata', 'olio, sale'],
      ['Soffriggi la cipolla tritata in olio per 3 minuti.', 'Aggiungi i fagioli scolati, la passata e mezzo bicchiere d\'acqua e cuoci 10 minuti.', 'Schiaccia metà dei fagioli con la forchetta per rendere la zuppa cremosa.', 'Aggiungi la pasta e un bicchiere d\'acqua e cuoci finché è al dente, mescolando e allungando con acqua se serve.']),
    ricetta('Pasta con la salsiccia', '🌭', '25 min', ['pasta', 'salsiccia'], ['cipolla', 'passata', 'parmigiano'],
      ['80–100 g di pasta', '1 salsiccia', 'mezza cipolla', '100 g di passata, se ne hai', 'olio, sale'],
      ['Togli la pelle alla salsiccia e sbriciolala in padella con un filo d\'olio e la cipolla a fettine.', 'Cuoci 8–10 minuti, poi aggiungi la passata (se la usi) e cuoci altri 5 minuti.', 'Cuoci la pasta, scolala e saltala nel condimento.'],
      'La salsiccia deve essere ben cotta, senza parti rosa.'),
    ricetta('Ragù veloce', '🥩', '40 min', ['pasta', 'macinato', 'passata'], ['cipolla', 'aglio', 'parmigiano'],
      ['100 g di pasta', '100 g di carne macinata', '150 g di passata', 'mezza cipolla', 'olio, sale'],
      ['Soffriggi la cipolla in olio per 3 minuti, poi aggiungi la carne e rosolala sbriciolandola, finché non è più rosa.', 'Unisci la passata, un pizzico di sale e mezzo bicchiere d\'acqua e cuoci 25 minuti a fuoco basso, mescolando ogni tanto.', 'Cuoci la pasta e condiscila.']),
    ricetta('Pasta fredda tonno e pomodori', '🍝', '20 min', ['pasta', 'tonno', 'pomodori'], ['mozzarella', 'limone', 'basilico'],
      ['80–100 g di pasta', '1 scatoletta di tonno', '1 pomodoro', 'olio, sale'],
      ['Cuoci la pasta, scolala e raffreddala sotto l\'acqua fredda.', 'Condiscila con tonno sgocciolato, pomodoro a cubetti, olio e sale (e basilico o mozzarella, se hai).']),
    ricetta('Riso bianco burro e parmigiano', '🍚', '20 min', ['riso', 'burro', 'parmigiano'], [],
      ['80 g di riso', '15 g di burro', '2 cucchiai di parmigiano', 'sale'],
      ['Cuoci il riso in acqua salata per il tempo scritto sulla confezione (di solito 12–15 minuti).', 'Scolalo, rimettilo nella pentola con burro e parmigiano e mescola.']),
    ricetta('Riso con uova e piselli', '🍚', '20 min', ['riso', 'uova'], ['piselli', 'prosciutto', 'cipolla'],
      ['80 g di riso', '1 uovo', '2 cucchiai di piselli, se ne hai', 'olio, sale, salsa di soia se ce l\'hai'],
      ['Cuoci il riso e scolalo (viene meglio se è avanzato del giorno prima).', 'Scalda un filo d\'olio in padella e cuoci i piselli 3 minuti.', 'Spostali da un lato, strapazza l\'uovo e poi unisci il riso: salta a fuoco vivo 3–4 minuti con un pizzico di sale.']),
    ricetta('Insalata di riso', '🥗', '25 min', ['riso', 'tonno', 'pomodori'], ['mozzarella', 'prosciutto', 'piselli', 'limone'],
      ['80 g di riso', '1 scatoletta di tonno', '1 pomodoro', 'olio, sale'],
      ['Cuoci il riso, scolalo, raffreddalo sotto l\'acqua fredda e scolalo bene.', 'Aggiungi il tonno sgocciolato, il pomodoro a cubetti (e mozzarella o prosciutto a dadini, se hai) e condisci con olio e sale.']),
    ricetta('Frittata', '🍳', '15 min', ['uova'], ['parmigiano', 'patate', 'zucchine', 'cipolla', 'prosciutto', 'spinaci'],
      ['2–3 uova', '2 cucchiai di parmigiano', 'sale, pepe, olio', 'quello che vuoi dentro: zucchine, patate lessate, prosciutto, spinaci…'],
      ['Sbatti le uova con sale, pepe e parmigiano. Se usi verdure crude, cuocile prima in padella con un po\' d\'olio finché sono tenere.', 'Scalda un filo d\'olio in una padella antiaderente e versa il composto.', 'Cuoci a fuoco basso, coperta, per 5–6 minuti. Gira la frittata con l\'aiuto di un piatto e cuoci l\'altro lato 2–3 minuti.']),
    ricetta('Uova strapazzate su pane tostato', '🍞', '10 min', ['uova', 'pane'], ['burro'],
      ['2 uova', '1–2 fette di pane', '10 g di burro', 'sale, pepe'],
      ['Tosta il pane.', 'Sciogli il burro in padella a fuoco basso, versa le uova sbattute con un pizzico di sale e mescola piano con una spatola finché sono cremose.', 'Servi sul pane tostato.'],
      'Toglile dal fuoco un attimo prima che siano pronte: finiscono di cuocere nel piatto caldo.'),
    ricetta('Omelette prosciutto e formaggio', '🥓', '10 min', ['uova', 'prosciutto'], ['mozzarella', 'parmigiano', 'burro'],
      ['2–3 uova', '2 fette di prosciutto cotto', '30 g di mozzarella o parmigiano', 'burro o olio, sale, pepe'],
      ['Sbatti le uova con sale e pepe e versale in una padella antiaderente con un filo di burro o olio.', 'Quando sono quasi rapprese, metti prosciutto e formaggio su metà e richiudi a mezzaluna.', 'Cuoci ancora 1 minuto.']),
    ricetta('Pane alla francese', '🍞', '10 min', ['pane', 'uova', 'latte'], ['zucchero', 'burro'],
      ['2 fette di pane', '1 uovo', '50 ml di latte', '1 cucchiaino di zucchero', 'burro'],
      ['Sbatti l\'uovo con latte e zucchero in un piatto fondo.', 'Immergi le fette di pane 20 secondi per lato.', 'Cuoci in padella con un po\' di burro a fuoco medio 2–3 minuti per lato, finché sono dorate.']),
    ricetta('Toast prosciutto e formaggio', '🥪', '8 min', ['pane', 'prosciutto', 'mozzarella'], ['burro'],
      ['2 fette di pane', '2 fette di prosciutto cotto', '40 g di mozzarella (o formaggio a fette)', 'un po\' di burro'],
      ['Spalma un velo di burro fuori dal pane. Dentro metti prosciutto e formaggio.', 'Cuoci in padella a fuoco medio 2–3 minuti per lato, finché è dorato e il formaggio si scioglie.'],
      'Asciuga bene la mozzarella con carta, altrimenti fa acqua.'),
    ricetta('Pizzette di pane', '🍕', '15 min', ['pane', 'passata', 'mozzarella'], ['basilico', 'prosciutto'],
      ['2 fette di pane', '3–4 cucchiai di passata', '60 g di mozzarella a pezzetti', 'olio, sale, origano'],
      ['Accendi il forno a 200 °C. Metti il pane su una teglia con carta forno.', 'Su ogni fetta metti passata con un pizzico di sale, mozzarella e un filo d\'olio.', 'Cuoci 8–10 minuti, finché il formaggio fonde.']),
    ricetta('Bruschette', '🍞', '10 min', ['pane', 'pomodori'], ['aglio', 'basilico'],
      ['2 fette di pane', '1–2 pomodori', '1 spicchio d\'aglio', 'olio, sale, basilico'],
      ['Tosta il pane e strofina sopra uno spicchio d\'aglio.', 'Taglia i pomodori a cubetti, condiscili con olio, sale e basilico e distribuiscili sul pane.']),
    ricetta('Caprese', '🍅', '5 min', ['mozzarella', 'pomodori'], ['basilico'],
      ['1 mozzarella', '2 pomodori', 'basilico', 'olio, sale, origano'],
      ['Affetta pomodori e mozzarella e alternali nel piatto.', 'Condisci con olio, sale e basilico spezzettato.'],
      'Con i pomodori maturi la differenza si sente: tienili fuori dal frigo.'),
    ricetta('Insalata di tonno e fagioli', '🥗', '10 min', ['legumi', 'tonno'], ['cipolla', 'limone', 'prezzemolo'],
      ['1 scatola di fagioli o ceci', '1 scatoletta di tonno', '1/4 di cipolla in fettine sottili, se ti piace', 'olio, limone, sale, pepe'],
      ['Sciacqua i fagioli sotto l\'acqua e scolali.', 'Mescolali con il tonno sgocciolato e la cipolla.', 'Condisci con olio, limone, sale e pepe.'],
      'Lasciala riposare 10 minuti: i sapori si legano.'),
    ricetta('Zuppa di ceci', '🥣', '20 min', ['legumi', 'cipolla'], ['passata', 'pane', 'aglio'],
      ['1 scatola di ceci', 'mezza cipolla', '1 cucchiaio di passata', 'olio, sale, pepe', 'pane per accompagnare'],
      ['Soffriggi la cipolla in olio, aggiungi i ceci scolati, la passata e 2 bicchieri d\'acqua.', 'Cuoci 15 minuti, poi frulla o schiaccia con la forchetta metà dei ceci.', 'Servi con pane tostato e un filo d\'olio.']),
    ricetta('Pollo al limone', '🍋', '20 min', ['pollo', 'limone'], ['farina', 'burro', 'prezzemolo'],
      ['1 petto di pollo a fettine (150–200 g)', '1 limone (il succo)', '1 cucchiaio di farina', '10 g di burro o un filo d\'olio', 'sale'],
      ['Infarina leggermente le fettine di pollo e scuotile.', 'Scalda il burro o l\'olio in padella e cuoci il pollo 3–4 minuti per lato, finché è dorato e dentro non è più rosa.', 'Versa il succo di limone e lascia sfumare 1 minuto girando le fette nel sughetto.'],
      'Il pollo non deve essere rosa dentro: se hai dubbi, tagliane un pezzo e guarda.'),
    ricetta('Pollo ai peperoni', '🫑', '25 min', ['pollo', 'peperoni'], ['cipolla', 'passata'],
      ['1 petto di pollo a straccetti', '1 peperone', 'mezza cipolla', 'olio, sale'],
      ['Rosola il pollo in un filo d\'olio per 5 minuti, finché non è più rosa, e mettilo da parte.', 'Nella stessa padella soffriggi cipolla e peperone a listarelle, coperti, per 10 minuti.', 'Rimetti il pollo, aggiungi sale e cuoci altri 5 minuti.']),
    ricetta('Pollo e patate al forno', '🍗', '50 min', ['pollo', 'patate'], ['aglio', 'cipolla'],
      ['1 petto di pollo a cubetti', '2 patate medie a spicchi', '1 spicchio d\'aglio', 'olio, sale, pepe, rosmarino se ne hai'],
      ['Accendi il forno a 200 °C. Metti le patate in una teglia con olio, sale e aglio e cuoci 15 minuti.', 'Aggiungi il pollo, condiscilo e rimetti in forno per 20–25 minuti, girando una volta.', 'Controlla che il pollo sia cotto fino al centro.']),
    ricetta('Polpette al sugo', '🧆', '40 min', ['macinato', 'uova', 'pane', 'passata'], ['parmigiano', 'aglio', 'prezzemolo', 'latte'],
      ['150 g di carne macinata', '1 uovo', '1 fetta di pane ammollata nel latte (o acqua) e strizzata', '2 cucchiai di parmigiano', '200 g di passata', 'sale, pepe'],
      ['Mescola macinato, uovo, pane strizzato, parmigiano, sale e pepe e forma palline grandi come una noce.', 'In una padella scalda la passata con un goccio d\'acqua e un pizzico di sale, a fuoco dolce.', 'Metti dentro le polpette e cuoci coperte 15–20 minuti, girandole una volta. Devono essere cotte dentro.']),
    ricetta('Patate al forno', '🥔', '40 min', ['patate'], ['aglio'],
      ['2–3 patate', 'olio, sale', 'rosmarino o aglio, se ne hai'],
      ['Accendi il forno a 200 °C. Sbuccia le patate e tagliale a spicchi di circa 2 cm.', 'Asciugale, mettile in una teglia con olio e sale e cuocile 35–40 minuti, girandole a metà.'],
      'Asciugale bene prima di condirle: diventano più croccanti.'),
    ricetta('Purè di patate', '🥔', '30 min', ['patate', 'latte', 'burro'], ['parmigiano'],
      ['2 patate (circa 300 g)', '50 ml di latte', '20 g di burro', 'sale, noce moscata se hai'],
      ['Sbuccia le patate, tagliale a pezzi e lessale in acqua salata per circa 20 minuti, finché la forchetta entra facilmente.', 'Scolale e schiacciale finché sono calde.', 'Aggiungi burro e latte tiepido un po\' alla volta, mescolando, fino a una crema.']),
    ricetta('Crema di zucchine', '🥒', '30 min', ['zucchine', 'patate'], ['cipolla', 'parmigiano'],
      ['2 zucchine', '1 patata', 'mezza cipolla', 'olio, sale', 'circa mezzo litro d\'acqua'],
      ['Taglia tutto a pezzetti. Soffriggi la cipolla in olio per 2 minuti, aggiungi zucchine e patata e copri appena con acqua.', 'Cuoci 20 minuti dal bollore.', 'Frulla con il frullatore a immersione (o schiaccia con la forchetta), aggiungi sale e un filo d\'olio crudo.']),
    ricetta('Peperoni in padella', '🫑', '25 min', ['peperoni'], ['cipolla', 'aglio', 'passata'],
      ['2 peperoni', 'mezza cipolla', 'olio, sale', '2 cucchiai di passata, se vuoi'],
      ['Lava i peperoni, togli semi e filamenti e tagliali a listarelle.', 'Soffriggi la cipolla in olio, aggiungi i peperoni e il sale, copri e cuoci 15–20 minuti a fuoco medio-basso, mescolando ogni tanto.']),
    ricetta('Parmigiana veloce di melanzane', '🍆', '50 min', ['melanzane', 'passata', 'mozzarella'], ['parmigiano', 'basilico'],
      ['1 melanzana grande', '200 g di passata', '100 g di mozzarella', '2 cucchiai di parmigiano', 'olio, sale'],
      ['Accendi il forno a 200 °C. Taglia la melanzana a fette da 1 cm, spennellale d\'olio, mettile in teglia con un pizzico di sale e cuocile 15 minuti, girandole a metà.', 'Scalda la passata con un po\' di sale per 5 minuti.', 'In una pirofila alterna strati di sugo, melanzane, mozzarella a pezzetti e parmigiano.', 'Cuoci 20 minuti.']),
    ricetta('Spinaci saltati', '🥬', '10 min', ['spinaci'], ['aglio', 'parmigiano', 'uova'],
      ['200 g di spinaci (freschi o surgelati)', '1 spicchio d\'aglio', 'olio, sale'],
      ['Se sono freschi, lavali bene; se sono surgelati, usali così.', 'Scalda l\'olio con l\'aglio, aggiungi gli spinaci e il sale e cuoci 5–8 minuti, mescolando, finché sono morbidi e senza acqua.']),
    ricetta('Funghi trifolati', '🍄', '15 min', ['funghi', 'aglio'], ['prezzemolo', 'limone'],
      ['200 g di funghi champignon', '1 spicchio d\'aglio', 'olio, sale', 'prezzemolo'],
      ['Pulisci i funghi con un panno umido (non lavarli: assorbono acqua) e affettali.', 'Scalda l\'olio con l\'aglio, aggiungi i funghi a fiamma vivace, senza coperchio, e saltali 8–10 minuti.', 'Aggiungi sale a fine cottura e il prezzemolo.']),
    ricetta('Pancakes', '🥞', '25 min', ['farina', 'uova', 'latte', 'lievito'], ['zucchero', 'burro'],
      ['120 g di farina', '1 uovo', '150 ml di latte', '1 cucchiaio di zucchero', '1 cucchiaino di lievito', '1 pizzico di sale', 'burro per la padella'],
      ['Mescola farina, zucchero, lievito e sale. In un\'altra ciotola sbatti uovo e latte.', 'Versa i liquidi nella farina e mescola poco: qualche grumo piccolo va bene.', 'Scalda una padella con un velo di burro, versa un mestolino di pastella e cuoci finché si formano le bollicine (circa 2 minuti), poi gira e cuoci ancora 1 minuto.'],
      'Non mescolare troppo: i pancakes vengono più soffici.'),
    ricetta('Crêpes', '🥞', '25 min', ['farina', 'uova', 'latte'], ['burro', 'zucchero', 'limone'],
      ['100 g di farina', '2 uova', '250 ml di latte', '10 g di burro fuso', '1 pizzico di sale'],
      ['Sbatti uova e latte, poi aggiungi la farina un po\' alla volta, il sale e il burro fuso: deve venire una pastella liscia e liquida.', 'Se puoi, lasciala riposare 15 minuti.', 'Scalda una padella antiaderente appena unta, versa un mestolino ruotando la padella e cuoci 1 minuto per lato.', 'Farcisci con zucchero e limone, o con quello che ti piace.'])
,
    ricetta('Gnocchi al pomodoro', '🥟', '15 min', ['gnocchi', 'passata'], ['aglio', 'cipolla', 'basilico', 'parmigiano'],
      ['200 g di gnocchi di patate', '150 g di passata', 'mezza cipolla o 1 spicchio d\'aglio', 'olio, sale'],
      ['Soffriggi cipolla (o aglio) in 2 cucchiai d\'olio, aggiungi la passata e un pizzico di sale e cuoci 10 minuti.', 'Porta a bollore una pentola d\'acqua salata e butta gli gnocchi: sono pronti quando vengono a galla (2–3 minuti).', 'Scolali con una schiumarola, uniscili al sugo e mescola piano. Parmigiano e basilico, se li hai.']),
    ricetta('Gnocchi burro e parmigiano', '🧈', '10 min', ['gnocchi', 'burro', 'parmigiano'], [],
      ['200 g di gnocchi di patate', '20 g di burro', '3 cucchiai di parmigiano'],
      ['Cuoci gli gnocchi in acqua bollente salata: sono pronti quando vengono a galla (2–3 minuti).', 'Sciogli il burro in padella, aggiungi gli gnocchi scolati e il parmigiano e mescola 1 minuto con un cucchiaio d\'acqua di cottura.']),
    ricetta('Pasta cacio e pepe veloce', '🧀', '15 min', ['pasta', 'parmigiano'], [],
      ['80–100 g di pasta', '4–5 cucchiai di parmigiano (o pecorino) grattugiato', 'tanto pepe nero'],
      ['Cuoci la pasta in poca acqua salata e tieni da parte un bicchiere d\'acqua di cottura.', 'In padella tosta il pepe macinato a secco per 30 secondi, poi aggiungi un mestolino d\'acqua di cottura.', 'Unisci la pasta scolata. A fuoco spento aggiungi il formaggio e mescola con un po\' d\'acqua, finché diventa una crema senza grumi.'],
      'Il formaggio va aggiunto a fuoco spento, altrimenti fa i grumi.'),
    ricetta('Pasta prosciutto e panna', '🥓', '15 min', ['pasta', 'prosciutto', 'panna'], ['parmigiano', 'piselli'],
      ['80–100 g di pasta', '2 fette di prosciutto cotto a striscioline', '50 ml di panna da cucina', 'parmigiano, sale, pepe'],
      ['Cuoci la pasta al dente.', 'In padella scalda il prosciutto per 2 minuti con un filo d\'olio, poi aggiungi la panna e scalda a fuoco basso 2 minuti.', 'Unisci la pasta scolata con un po\' d\'acqua di cottura e il parmigiano e mescola.']),
    ricetta('Pasta ricotta e spinaci', '🥬', '20 min', ['pasta', 'ricotta', 'spinaci'], ['aglio', 'parmigiano', 'limone'],
      ['80–100 g di pasta', '100 g di ricotta', '150 g di spinaci', '1 spicchio d\'aglio', 'olio, sale, pepe'],
      ['Cuoci gli spinaci in padella con olio e aglio per 5–8 minuti finché sono morbidi.', 'Cuoci la pasta e tieni un po\' d\'acqua di cottura.', 'Mescola la ricotta con un paio di cucchiai d\'acqua di cottura per renderla cremosa, aggiungi gli spinaci, la pasta e un po\' di pepe.']),
    ricetta('Pasta alla Norma semplice', '🍆', '35 min', ['pasta', 'melanzane', 'passata'], ['aglio', 'basilico', 'parmigiano', 'ricotta'],
      ['80–100 g di pasta', '1 melanzana piccola', '150 g di passata', '1 spicchio d\'aglio', 'olio, sale'],
      ['Taglia la melanzana a cubetti e cuocila in padella con 3 cucchiai d\'olio e un pizzico di sale per 10 minuti, finché è dorata e morbida. Mettila da parte.', 'Nella stessa padella scalda olio e aglio, aggiungi la passata e cuoci 10 minuti.', 'Cuoci la pasta, scolala e uniscila al sugo con la melanzana. Basilico e formaggio grattugiato sopra.']),
    ricetta('Frittata di pasta', '🍳', '15 min', ['pasta', 'uova'], ['parmigiano', 'prosciutto'],
      ['un piatto di pasta avanzata già condita (o 100 g di pasta già cotta)', '2 uova', '2 cucchiai di parmigiano', 'olio, sale, pepe'],
      ['Sbatti le uova con parmigiano, sale e pepe e uniscile alla pasta.', 'Scalda un filo d\'olio in una padella antiaderente, versa il composto e premi un po\'.', 'Cuoci a fuoco medio 4–5 minuti per lato, girando con l\'aiuto di un piatto.']),
    ricetta('Risotto alla parmigiana', '🍚', '25 min', ['riso', 'burro', 'parmigiano', 'cipolla'], [],
      ['80 g di riso', 'mezza cipolla tritata finemente', '20 g di burro', '3 cucchiai di parmigiano', 'circa 300 ml di brodo caldo (o acqua calda con un dado)'],
      ['Soffriggi la cipolla in metà burro a fuoco dolce per 3 minuti.', 'Aggiungi il riso e tostalo 1–2 minuti, mescolando.', 'Versa un mestolo di brodo caldo alla volta e mescola: quando è assorbito aggiungine altro. Dopo 15–18 minuti il riso è cotto.', 'Spegni, aggiungi il burro rimasto e il parmigiano e mescola forte per mantecare. Lascia riposare 1 minuto.'],
      'Il brodo deve essere sempre caldo, altrimenti il riso si ferma di cuocere.'),
    ricetta('Minestrone veloce', '🥣', '35 min', ['patate', 'carote', 'zucchine'], ['cipolla', 'legumi', 'pasta', 'passata'],
      ['1 patata', '1 carota', '1 zucchina', 'mezza cipolla', 'olio, sale', 'se vuoi: fagioli in scatola o un pugno di pasta'],
      ['Taglia tutte le verdure a cubetti.', 'Soffriggi la cipolla in un filo d\'olio, aggiungi le verdure e fai rosolare 3 minuti.', 'Copri d\'acqua, sala e cuoci 25 minuti a fuoco basso. Se vuoi, aggiungi pasta o fagioli negli ultimi 10 minuti.']),
    ricetta('Vellutata di carote', '🥕', '30 min', ['carote', 'patate'], ['cipolla', 'parmigiano'],
      ['3 carote', '1 patata', 'mezza cipolla', 'olio, sale', 'circa mezzo litro d\'acqua'],
      ['Sbuccia e taglia a pezzetti carote e patata.', 'Soffriggi la cipolla in olio, aggiungi le verdure e copri appena d\'acqua.', 'Cuoci 20 minuti dal bollore, poi frulla fino a una crema. Aggiusta di sale e aggiungi un filo d\'olio crudo.']),
    ricetta('Insalata di carote e limone', '🥕', '10 min', ['carote', 'limone'], ['prezzemolo'],
      ['2 carote', 'il succo di mezzo limone', 'olio, sale'],
      ['Sbuccia le carote e grattugiale a listarelle.', 'Condiscile con succo di limone, un filo d\'olio e un pizzico di sale. Lascia riposare 10 minuti.']),
    ricetta('Insalata di pollo', '🥗', '25 min', ['pollo', 'insalata'], ['pomodori', 'limone', 'mozzarella', 'carote'],
      ['1 petto di pollo', 'un cespo di insalata', '1 pomodoro, se ne hai', 'olio, limone, sale'],
      ['Taglia il pollo a striscioline e cuocilo in padella con un filo d\'olio per 6–8 minuti, finché non è più rosa. Salalo e lascialo intiepidire.', 'Lava e spezza l\'insalata, aggiungi pomodoro e pollo e condisci con olio, limone e sale.'],
      'Il pollo deve essere cotto dentro: tagliane un pezzo per controllare.'),
    ricetta('Insalata nizzarda', '🥗', '20 min', ['insalata', 'uova', 'tonno'], ['pomodori', 'patate', 'cipolla'],
      ['un cespo di insalata', '1–2 uova', '1 scatoletta di tonno', '1 pomodoro, se ne hai', 'olio, sale, limone o aceto'],
      ['Metti le uova in acqua fredda, porta a bollore e cuocile 9 minuti. Raffreddale e sgusciale.', 'Spezza l\'insalata nel piatto, aggiungi il tonno sgocciolato, il pomodoro e le uova a spicchi.', 'Condisci con olio, sale e limone.']),
    ricetta('Uova al pomodoro', '🍳', '20 min', ['uova', 'passata'], ['cipolla', 'peperoni', 'peperoncino', 'pane', 'basilico'],
      ['2 uova', '200 g di passata', 'mezza cipolla', 'olio, sale', 'pane per la scarpetta'],
      ['Soffriggi la cipolla in un filo d\'olio per 3 minuti, aggiungi la passata e un pizzico di sale e cuoci 8 minuti.', 'Con un cucchiaio fai due buchette nel sugo e rompi dentro le uova.', 'Copri e cuoci a fuoco basso 4–5 minuti, finché l\'albume è rappreso. Servi col pane.']),
    ricetta('Straccetti di pollo al pomodoro', '🍗', '25 min', ['pollo', 'passata'], ['cipolla', 'aglio', 'basilico'],
      ['1 petto di pollo a striscioline', '150 g di passata', 'mezza cipolla o 1 spicchio d\'aglio', 'olio, sale'],
      ['Rosola il pollo in un filo d\'olio per 4–5 minuti, finché non è più rosa, e mettilo da parte.', 'Nella stessa padella soffriggi la cipolla, poi aggiungi la passata e un pizzico di sale e cuoci 8 minuti.', 'Rimetti il pollo nel sugo e cuoci altri 5 minuti.']),
    ricetta('Hamburger in padella', '🍔', '15 min', ['macinato', 'pane'], ['uova', 'cipolla', 'mozzarella', 'pomodori', 'insalata'],
      ['150 g di carne macinata', '2 fette di pane o un panino', 'sale, pepe', 'a piacere: formaggio, pomodoro, insalata'],
      ['Condisci la carne con sale e pepe e forma un disco spesso circa 2 cm, schiacciandolo bene.', 'Scalda una padella antiaderente (senza olio o con pochissimo) e cuoci l\'hamburger 4–5 minuti per lato, finché dentro non è più rosa.', 'Tosta il pane, assembla con quello che vuoi e servi.'],
      'Non schiacciare l\'hamburger mentre cuoce: perde i succhi.'),
    ricetta('Salsiccia e patate in padella', '🌭', '35 min', ['salsiccia', 'patate'], ['cipolla', 'peperoni'],
      ['1–2 salsicce', '2 patate', 'mezza cipolla', 'olio, sale'],
      ['Sbuccia le patate e tagliale a cubetti di 2 cm. Taglia la salsiccia a pezzi.', 'Scalda un filo d\'olio in padella, aggiungi le patate con un pizzico di sale e cuocile coperte 10 minuti.', 'Aggiungi salsiccia e cipolla e cuoci altri 15 minuti, girando ogni tanto, finché è tutto dorato e la salsiccia è cotta.']),
    ricetta('Filetti di pesce al limone', '🐟', '15 min', ['pesce', 'limone'], ['farina', 'burro', 'prezzemolo'],
      ['2 filetti di pesce (merluzzo, platessa…, anche surgelati e scongelati)', '1 limone', '1 cucchiaio di farina', '10 g di burro o un filo d\'olio', 'sale'],
      ['Asciuga i filetti, salali e passali nella farina scuotendo l\'eccesso.', 'Scalda burro o olio in padella e cuoci i filetti 3 minuti per lato, finché sono dorati e si sfaldano facilmente.', 'Spremi il limone sopra e servi subito.']),
    ricetta('Pesce al forno con patate', '🐟', '40 min', ['pesce', 'patate'], ['pomodori', 'limone', 'aglio'],
      ['2 filetti di pesce', '2 patate', 'olio, sale', 'limone o pomodorini, se ne hai'],
      ['Accendi il forno a 200 °C. Taglia le patate a fettine sottili e mettile in una teglia con olio e sale.', 'Cuocile 20 minuti, poi appoggia sopra i filetti, condisci con olio e sale (e pomodori o limone) e cuoci altri 12–15 minuti.']),
    ricetta('Insalata di patate', '🥔', '30 min', ['patate'], ['tonno', 'uova', 'cipolla', 'limone'],
      ['2–3 patate', '1 scatoletta di tonno, se vuoi', 'olio, sale, limone o aceto'],
      ['Lessa le patate con la buccia in acqua salata per 20–25 minuti, finché la forchetta entra facilmente.', 'Sbucciale e tagliale a cubetti quando sono tiepide.', 'Condisci con olio, sale e limone, e aggiungi tonno o uova sode, se vuoi.']),
    ricetta('Zucchine in padella', '🥒', '15 min', ['zucchine'], ['aglio', 'cipolla', 'parmigiano'],
      ['2 zucchine', '1 spicchio d\'aglio', 'olio, sale'],
      ['Taglia le zucchine a rondelle o a bastoncini.', 'Scalda l\'olio con l\'aglio, aggiungi le zucchine e cuocile a fuoco medio-alto per 8–10 minuti, mescolando, finché sono dorate. Sala a fine cottura.']),
    ricetta('Frittelle di banana', '🍌', '15 min', ['banane', 'uova'], ['farina', 'latte', 'zucchero', 'cioccolato'],
      ['1 banana molto matura', '2 uova', 'un cucchiaio di farina, se vuoi più consistenza', 'burro o olio per la padella'],
      ['Schiaccia la banana con la forchetta fino a una crema.', 'Aggiungi le uova sbattute (e la farina, se la usi) e mescola.', 'Cuoci piccoli cucchiai di composto in una padella antiaderente leggermente unta, 1–2 minuti per lato, finché sono dorati.'],
      'Più la banana è matura, più sono dolci: non serve zucchero.'),
    ricetta('Yogurt, frutta e miele', '🥛', '5 min', ['yogurt'], ['banane', 'mele', 'miele', 'cioccolato'],
      ['1 vasetto di yogurt', 'una banana o una mela a pezzetti', 'un cucchiaino di miele'],
      ['Versa lo yogurt in una ciotola, aggiungi la frutta a pezzetti e un filo di miele.', 'Se vuoi, aggiungi cioccolato grattugiato.']),
    ricetta('Mele al forno', '🍎', '35 min', ['mele'], ['zucchero', 'burro', 'miele'],
      ['2 mele', '2 cucchiaini di zucchero o di miele', '10 g di burro', 'cannella, se ne hai'],
      ['Accendi il forno a 180 °C. Lava le mele, togli il torsolo (con un coltellino o un levatorsolo) e mettile in una teglia.', 'Riempi il buco con zucchero (o miele), un pezzetto di burro e un po\' di cannella.', 'Cuoci 25–30 minuti, finché sono morbide. Servi tiepide.']),
    ricetta('Cioccolata calda', '🍫', '10 min', ['latte', 'cioccolato'], ['zucchero', 'panna'],
      ['250 ml di latte', '40 g di cioccolato fondente a pezzetti', 'un cucchiaino di zucchero, se vuoi'],
      ['Scalda il latte in un pentolino a fuoco basso, senza farlo bollire.', 'Aggiungi il cioccolato e mescola finché si scioglie del tutto.', 'Versa nella tazza. Un cucchiaio di panna sopra, se hai.'],
      'Mescola sempre: il latte si attacca facilmente al fondo.'),
    ricetta('Pane, ricotta e miele', '🍞', '5 min', ['pane', 'ricotta'], ['miele', 'banane', 'mele'],
      ['2 fette di pane', '3–4 cucchiai di ricotta', 'un filo di miele'],
      ['Tosta il pane.', 'Spalma la ricotta e aggiungi un filo di miele. Con fettine di banana o mela è ancora meglio.'])
  ];

  function cucina(cfg) {
    const BASE = Array.isArray(cfg.ricette) && cfg.ricette.length ? cfg.ricette : CUCINA_RICETTE;
    const CH = 'calendario-avvento:cucina:' + (cfg.id || 'cucina');
    let d = { ho: [], mie: [], extra: [] };
    try {
      const r = JSON.parse(localStorage.getItem(CH) || 'null');
      if (Array.isArray(r)) d.ho = r;                                                  // vecchio formato: solo gli ingredienti segnati
      else if (r) d = { ho: Array.isArray(r.ho) ? r.ho : [], mie: Array.isArray(r.mie) ? r.mie.filter(x => x && x.n && Array.isArray(x.p)) : [], extra: Array.isArray(r.extra) ? r.extra.filter(x => Array.isArray(x) && x.length === 2) : [] };
    } catch (e) { /* ignora */ }
    const possiedo = new Set(d.ho);
    const salva = () => { d.ho = [...possiedo]; try { localStorage.setItem(CH, JSON.stringify(d)); } catch (e) { /* ignora */ } };
    const aperte = new Set(), gruppiAperti = new Set([CUCINA_ING[0][0]]);
    let inModifica = null;                                                              // indice della ricetta propria che si sta modificando (null = nuova)

    const radice = el('div', { class: 'cu' });
    const info = el('p', { class: 'gioco-info', testo: cfg.suggerimento || 'Tocca quello che hai in casa: ti dico cosa puoi cucinare. In casa ci sono sempre acqua, sale, olio e pepe. Le quantità sono per 1 persona.' });
    const contatore = el('p', { class: 'cuori-record' });
    const gruppi = el('div', { class: 'cu-gruppi' });
    const risultati = el('div', { class: 'cu-ris' });
    const formBox = el('div', { class: 'cu-form-box' });
    const btn = (t, f, cls = 'bottone') => { const b = el('button', { class: cls, type: 'button', testo: t }); b.addEventListener('click', f); return b; };
    const tuttiIng = () => [...CUCINA_ING.flatMap(([, l]) => l), ...d.extra.map(([k, n]) => [k, '🍴', n])];
    const nomi = () => { const o = {}; tuttiIng().forEach(([k, e, n]) => { o[k] = `${e} ${n}`; }); return o; };

    /* ---------- ingredienti ---------- */
    function disegnaGruppi() {
      const lista = d.extra.length ? [...CUCINA_ING, ['I miei ingredienti', d.extra.map(([k, n]) => [k, '🍴', n])]] : CUCINA_ING;
      gruppi.replaceChildren(...lista.map(([titolo, ing]) => {
        const det = el('details', { class: 'cu-gruppo' }, el('summary', { testo: titolo }));
        det.open = gruppiAperti.has(titolo);
        det.addEventListener('toggle', () => { if (det.open) gruppiAperti.add(titolo); else gruppiAperti.delete(titolo); });
        const box = el('div', { class: 'cu-chips' });
        ing.forEach(([k, e, n]) => {
          const c = el('button', { class: 'cu-chip', type: 'button', 'aria-pressed': possiedo.has(k) ? 'true' : 'false', 'data-k': k, testo: `${e} ${n}` });
          c.addEventListener('click', () => { if (possiedo.has(k)) possiedo.delete(k); else possiedo.add(k); c.setAttribute('aria-pressed', possiedo.has(k) ? 'true' : 'false'); salva(); disegna(); });
          box.append(c);
          if (titolo === 'I miei ingredienti') box.append(btn('✕', () => togliIngrediente(k), 'cu-x'));
        });
        det.append(box); return det;
      }), aggiungiIng());
    }
    function aggiungiIng() {
      const campo = el('input', { class: 'estr-campo', type: 'text', maxlength: '30', placeholder: 'Un altro ingrediente (es. salmone)', 'aria-label': 'Un altro ingrediente', style: 'flex:1;min-width:0' });
      const vai = () => {
        const n = campo.value.trim(); if (!n) return; const k = 'x:' + n.toLowerCase();
        if (!d.extra.some(x => x[0] === k) && !tuttiIng().some(x => x[2].toLowerCase() === n.toLowerCase())) d.extra.push([k, n]);
        const trovato = tuttiIng().find(x => x[2].toLowerCase() === n.toLowerCase()); if (trovato) possiedo.add(trovato[0]);
        gruppiAperti.add('I miei ingredienti'); salva(); disegnaGruppi(); disegna();
      };
      campo.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); vai(); } });
      return el('div', { class: 'cu-aggiungi' }, campo, btn('➕', vai, 'bottone secondario'));
    }
    function togliIngrediente(k) {
      d.extra = d.extra.filter(x => x[0] !== k); possiedo.delete(k); d.mie.forEach(r => { r.i = r.i.filter(x => x !== k); }); salva(); disegnaGruppi(); disegna();
    }

    /* ---------- ricette ---------- */
    const manca = r => r.i.filter(k => !possiedo.has(k));
    const bonus = r => (r.o || []).filter(k => possiedo.has(k)).length;
    const tutteLeRicette = () => [...BASE.map((r, i) => [r, 'b' + i]), ...d.mie.map((r, i) => [{ ...r, o: [], mia: true, idx: i }, 'm' + i])];
    function scheda(r, id) {
      const m = manca(r), nm = nomi();
      const det = el('details', { class: 'cu-ric' + (m.length ? ' cu-manca' : '') });
      det.open = aperte.has(id);
      det.addEventListener('toggle', () => { if (det.open) aperte.add(id); else aperte.delete(id); });
      const sotto = !r.i.length ? (r.t || 'ricetta tua') : m.length ? `${r.t ? r.t + ' · ' : ''}ti manca: ${m.map(k => nm[k] || k).join(', ')}` : `${r.t ? r.t + ' · ' : ''}hai tutto!`;
      det.append(el('summary', {}, el('span', { class: 'cu-t', testo: `${r.e || '🍽️'} ${r.n}${r.mia ? ' ⭐' : ''}` }), el('span', { class: 'cu-s', testo: sotto })));
      if (r.q && r.q.length) det.append(el('p', { class: 'cu-h', testo: 'Ti serve' }), el('ul', {}, ...r.q.map(x => el('li', { testo: x }))));
      det.append(el('p', { class: 'cu-h', testo: 'Come si fa' }), el('ol', {}, ...r.p.map(x => el('li', { testo: x }))));
      if (r.c) det.append(el('p', { class: 'cu-cons', testo: '💡 ' + r.c }));
      if (r.mia) det.append(el('div', { class: 'cs-riga-az' }, btn('✏️ Modifica', () => apriForm(r.idx), 'bottone secondario'),
        btn('🗑️ Elimina', function () { if (this.dataset.pronto) { d.mie.splice(r.idx, 1); aperte.delete(id); salva(); disegna(); return; } this.dataset.pronto = '1'; this.textContent = 'Sicuro? Tocca ancora'; }, 'bottone secondario')));
      return det;
    }
    const sezione = (titolo, voci) => voci.length ? el('div', { class: 'cu-sez' }, el('h3', { class: 'cu-h3', testo: titolo }), ...voci.map(([r, id]) => scheda(r, id))) : null;
    function disegna() {
      contatore.textContent = possiedo.size ? `Hai segnato ${possiedo.size} ${possiedo.size === 1 ? 'cosa' : 'cose'}` : 'Non hai ancora segnato niente';
      const tutte = tutteLeRicette(), con = tutte.filter(([r]) => r.i.length), sub = [];
      if (possiedo.size) {
        const ord = (a, b) => bonus(b[0]) - bonus(a[0]);
        const fatte = con.filter(([r]) => !manca(r).length).sort(ord), una = con.filter(([r]) => manca(r).length === 1).sort(ord), due = con.filter(([r]) => manca(r).length === 2);
        sub.push(sezione(`✅ Puoi cucinarlo adesso (${fatte.length})`, fatte));
        if (!fatte.length) sub.push(el('p', { class: 'gioco-info', testo: 'Con quello che hai segnato non esce ancora una ricetta completa. Guarda qui sotto cosa ti manca, o segna altro.' }));
        sub.push(sezione(`🛒 Ti manca una cosa sola (${una.length})`, una), sezione(`🛒 Ti mancano due cose (${due.length})`, due));
      }
      const mie = tutte.filter(([r]) => r.mia);
      sub.push(sezione(`⭐ Le mie ricette (${mie.length})`, mie));
      risultati.replaceChildren(...sub.filter(Boolean), el('details', { class: 'cu-tutte' }, el('summary', { testo: `📖 Tutte le ricette (${tutte.length})` }), ...tutte.map(([r, id]) => scheda(r, id))));
    }
    function scegli() {
      const tutte = tutteLeRicette(), con = tutte.filter(([r]) => r.i.length);
      let pool = possiedo.size ? con.filter(([r]) => !manca(r).length) : [];
      if (!pool.length) pool = possiedo.size ? con.filter(([r]) => manca(r).length === 1) : tutte;
      if (!pool.length) pool = tutte;
      const [, id] = pool[Math.floor(Math.random() * pool.length)];
      aperte.clear(); aperte.add(id); disegna();
      const nodo = risultati.querySelector('.cu-ric[open]'); if (nodo) nodo.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }

    /* ---------- aggiungere o modificare una ricetta ---------- */
    function apriForm(idx) {
      inModifica = idx == null ? null : idx;
      const r = idx == null ? { n: '', e: '', t: '', i: [], q: [], p: [], c: '' } : d.mie[idx];
      const campo = (lbl, el2) => el('label', { class: 'cu-lbl' }, el('span', { testo: lbl }), el2);
      const inp = (v, ph, max = 80) => el('input', { class: 'estr-campo', type: 'text', maxlength: String(max), placeholder: ph, value: v, style: 'width:100%;box-sizing:border-box' });
      const area = (v, ph, righe) => { const a = el('textarea', { class: 'estr-campo cu-area', rows: String(righe), placeholder: ph, style: 'width:100%;box-sizing:border-box' }); a.value = v; return a; };
      const fN = inp(r.n, 'Per esempio: Pasta alla zucca'), fE = inp(r.e, '🍝', 4), fT = inp(r.t, 'Per esempio: 20 min', 20), fC = inp(r.c, 'Un consiglio, se ne hai uno', 160);
      fE.style.width = '5em'; fE.style.textAlign = 'center';
      const fQ = area((r.q || []).join('\n'), 'Un ingrediente per riga, con le quantità:\n100 g di pasta\n1 zucchina', 4);
      const fP = area((r.p || []).join('\n'), 'Un passaggio per riga:\nCuoci la pasta.\nSoffriggi la zucca…', 5);
      const scelti = new Set(r.i || []), chips = el('div', { class: 'cu-chips' });
      tuttiIng().forEach(([k, e, n]) => {
        const c = el('button', { class: 'cu-chip', type: 'button', 'aria-pressed': scelti.has(k) ? 'true' : 'false', testo: `${e} ${n}` });
        c.addEventListener('click', () => { if (scelti.has(k)) scelti.delete(k); else scelti.add(k); c.setAttribute('aria-pressed', scelti.has(k) ? 'true' : 'false'); });
        chips.append(c);
      });
      const msg = el('p', { class: 'gioco-info' });
      const salvaRicetta = () => {
        const n = fN.value.trim(), p = fP.value.split('\n').map(x => x.trim()).filter(Boolean);
        if (!n) { msg.textContent = 'Scrivi almeno il nome della ricetta.'; return; }
        if (!p.length) { msg.textContent = 'Scrivi almeno un passaggio (una riga per passaggio).'; return; }
        const nuova = { n, e: fE.value.trim() || '🍽️', t: fT.value.trim(), i: [...scelti], q: fQ.value.split('\n').map(x => x.trim()).filter(Boolean), p, c: fC.value.trim() };
        let id;
        if (inModifica == null) { d.mie.push(nuova); id = 'm' + (d.mie.length - 1); } else { d.mie[inModifica] = nuova; id = 'm' + inModifica; }
        aperte.add(id); salva(); formBox.replaceChildren(); disegna(); const nodo = risultati.querySelector('.cu-ric[open]'); if (nodo) nodo.scrollIntoView({ block: 'center', behavior: 'smooth' });
      };
      formBox.replaceChildren(el('div', { class: 'cu-form' },
        el('h3', { class: 'cu-h3', testo: inModifica == null ? '➕ Una ricetta tua' : '✏️ Modifica la ricetta' }),
        campo('Nome', fN), el('div', { class: 'cu-riga2' }, campo('Disegnino', fE), campo('Tempo', fT)),
        campo('Ingredienti e quantità', fQ),
        el('p', { class: 'cu-h', testo: 'Ingredienti principali' }), el('p', { class: 'gioco-info', testo: 'Tocca quelli che servono davvero: così capisco quando puoi cucinarla con quello che hai in casa. Se non ne tocchi nessuno, la ricetta resta solo nell\'elenco.' }), chips,
        campo('Come si fa', fP), campo('Consiglio (facoltativo)', fC), msg,
        el('div', { class: 'cs-riga-az', style: 'justify-content:center' }, btn('💾 Salva', salvaRicetta), btn('Annulla', () => formBox.replaceChildren(), 'bottone secondario'))));
      fN.focus({ preventScroll: true }); formBox.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }

    const azioni = el('div', { class: 'cs-riga-az', style: 'justify-content:center' },
      btn('🎲 Scegli tu per me', scegli), btn('➕ Aggiungi una ricetta', () => apriForm(null), 'bottone secondario'),
      btn('🗑️ Svuota la lista', () => { possiedo.clear(); salva(); disegnaGruppi(); disegna(); }, 'bottone secondario'));

    radice.append(info, gruppi, contatore, azioni, formBox, risultati);
    disegnaGruppi(); disegna();
    return radice;
  }

  /* ----------------------------------------------------------------- MEAL PREP */
  // BOZZA: ricette, quantità, durata in frigo, prezzi e valori nutrizionali sono STIME scritte da Claude e vanno riviste.
  // [nome, reparto, unità, prezzo (€/kg o €/pezzo), grammi per pezzo, kcal, proteine, carboidrati, grassi, fibre (per 100 g), tipo]
  const MP_ING = {
    pasta: ['Pasta', 'Dispensa', 'kg', 1.6, 0, 353, 11.5, 72, 1.5, 3, 'cereale'], riso: ['Riso', 'Dispensa', 'kg', 2.6, 0, 332, 6.7, 78, .4, 1, 'cereale'],
    farro: ['Farro', 'Dispensa', 'kg', 4, 0, 335, 15, 67, 2.5, 7, 'cereale'], pane: ['Pane', 'Dispensa', 'kg', 4.5, 0, 270, 8, 57, .5, 3, 'cereale'],
    gnocchi: ['Gnocchi di patate', 'Dispensa', 'kg', 3.5, 0, 145, 3.5, 32, .5, 1.5, 'cereale'],
    passata: ['Passata di pomodoro', 'Dispensa', 'kg', 1.5, 0, 24, 1.2, 4, .1, 1.4, 'sugo'],
    legumi: ['Fagioli o ceci in scatola', 'Dispensa', 'kg', 4.5, 0, 95, 6, 13, 1.5, 5.5, 'legumi'], lenticchie: ['Lenticchie secche', 'Dispensa', 'kg', 3.5, 0, 318, 23, 51, 1.5, 13, 'legumi'],
    tonno: ['Tonno in scatoletta', 'Dispensa', 'pz', 1.7, 60, 190, 25, 0, 10, 0, 'pesce'], piselli: ['Piselli surgelati', 'Dispensa', 'kg', 4, 0, 62, 5, 9, .5, 5, 'v'],
    uova: ['Uova', 'Frigo', 'pz', .4, 55, 128, 12.4, .7, 8.7, 0, 'uova'],
    mozzarella: ['Mozzarella', 'Frigo', 'kg', 8, 0, 253, 18.7, .4, 19.5, 0, 'latt'], parmigiano: ['Parmigiano', 'Frigo', 'kg', 22, 0, 392, 33.5, 0, 28, 0, 'latt'], ricotta: ['Ricotta', 'Frigo', 'kg', 7, 0, 146, 8.8, 3.5, 10.9, 0, 'latt'],
    patate: ['Patate', 'Verdura', 'kg', 1.6, 0, 80, 2, 17.5, .1, 1.6, 'tub'], zucchine: ['Zucchine', 'Verdura', 'kg', 2.6, 0, 11, 1.3, 1.4, .1, 1.1, 'v'],
    carote: ['Carote', 'Verdura', 'kg', 1.5, 0, 35, 1.1, 7.6, .2, 3.1, 'v'], cipolla: ['Cipolla', 'Verdura', 'kg', 1.8, 0, 26, 1, 5.7, .1, 1.4, 'v'],
    melanzane: ['Melanzane', 'Verdura', 'kg', 2.8, 0, 18, 1.1, 2.6, .4, 2.6, 'v'], peperoni: ['Peperoni', 'Verdura', 'kg', 3.8, 0, 26, .9, 5.3, .3, 1.9, 'v'],
    pomodori: ['Pomodori', 'Verdura', 'kg', 3.2, 0, 19, 1, 3.5, .2, 1, 'v'], broccoli: ['Broccoli', 'Verdura', 'kg', 3, 0, 28, 3, 2.2, .4, 2.6, 'v'],
    spinaci: ['Spinaci', 'Verdura', 'kg', 3.5, 0, 27, 3.2, 1.5, .4, 2.4, 'v'], funghi: ['Funghi', 'Verdura', 'kg', 6, 0, 25, 3.5, 1, .3, 2, 'v'], insalata: ['Insalata', 'Verdura', 'kg', 5, 0, 15, 1.4, 2, .2, 1.5, 'v'],
    pollo: ['Petto di pollo', 'Carne e pesce', 'kg', 9.5, 0, 110, 23, 0, 1.5, 0, 'bianca'], macinato: ['Carne macinata', 'Carne e pesce', 'kg', 9, 0, 200, 19, 0, 14, 0, 'rossa'],
    salsiccia: ['Salsiccia', 'Carne e pesce', 'kg', 8.5, 0, 300, 14, .5, 27, 0, 'rossa'], pesce: ['Filetti di pesce (merluzzo…)', 'Carne e pesce', 'kg', 11, 0, 75, 17, 0, .6, 0, 'pesce']
  };
  const MP_OLIO = [90, 0, 0, 10, 0];                                       // 10 g di olio per porzione (kcal, P, C, G, F)
  // pasto(titolo, emoji, giorni in frigo, si congela ('sì'|'no'|'in parte'), [[ingrediente, g (o pezzi) per 1 porzione]], passaggi, consiglio)
  const pasto = (n, e, giorni, cong, ing, p, c) => ({ n, e, giorni, cong, ing, p, c: c || '' });
  const MP_PASTI = [
    pasto('Pasta al ragù', '🍝', 3, 'sì', [['pasta', 90], ['macinato', 100], ['passata', 150], ['cipolla', 30]],
      ['Soffriggi la cipolla tritata in olio, aggiungi la carne e rosolala finché non è più rosa.', 'Aggiungi la passata, sale e mezzo bicchiere d\'acqua e cuoci 25–30 minuti a fuoco basso.', 'Cuoci la pasta un minuto meno del tempo scritto: si finirà di cuocere quando la riscaldi.', 'Condisci, dividi nei contenitori e lascia raffreddare aperti prima di chiuderli.'],
      'Per riscaldarla aggiungi un cucchiaio d\'acqua, così non si asciuga.'),
    pasto('Pollo e patate al forno', '🍗', 3, 'in parte', [['pollo', 150], ['patate', 250], ['cipolla', 20]],
      ['Accendi il forno a 200 °C. Taglia patate a spicchi e pollo a pezzi e mettili in teglia con olio, sale e cipolla a fettine.', 'Cuoci 35–40 minuti girando a metà, finché le patate sono dorate e il pollo non è più rosa al centro.', 'Lascia raffreddare e dividi nei contenitori.'],
      'Le patate cotte, scongelate, diventano molli: congela solo il pollo.'),
    pasto('Pasta e fagioli', '🫘', 3, 'sì', [['pasta', 50], ['legumi', 125], ['passata', 80], ['cipolla', 30]],
      ['Soffriggi la cipolla, aggiungi i fagioli scolati e la passata con un bicchiere d\'acqua e cuoci 10 minuti.', 'Schiaccia metà dei fagioli, aggiungi la pasta e acqua quanto basta e cuoci finché è al dente.', 'Dividi nei contenitori e lascia raffreddare prima di chiudere.'],
      'Si addensa in frigo: riscaldandola aggiungi un goccio d\'acqua.'),
    pasto('Zuppa di ceci e verdure', '🥣', 3, 'sì', [['legumi', 125], ['patate', 100], ['carote', 50], ['cipolla', 30], ['pane', 60]],
      ['Taglia verdure e patate a cubetti e soffriggi la cipolla.', 'Aggiungi patate, carote, ceci scolati e acqua a coprire; cuoci 25 minuti.', 'Frulla in parte per renderla cremosa e dividi nei contenitori. Il pane si tosta al momento.']),
    pasto('Polpette al sugo', '🧆', 3, 'sì', [['macinato', 120], ['uova', .5], ['pane', 20], ['parmigiano', 10], ['passata', 150]],
      ['Mescola macinato, uova, pane ammollato e strizzato, parmigiano, sale e pepe e forma le polpette.', 'Scalda la passata con un goccio d\'acqua, aggiungi le polpette e cuoci coperte 15–20 minuti, girandole una volta: devono essere cotte dentro.', 'Lascia raffreddare e dividi nei contenitori.']),
    pasto('Frittata di zucchine e patate', '🍳', 3, 'no', [['uova', 2], ['zucchine', 120], ['patate', 150], ['cipolla', 20], ['pane', 50]],
      ['Taglia verdure e patate a cubetti e cuocile in padella con olio finché sono tenere (10–12 minuti).', 'Sbatti le uova con sale, uniscile alle verdure e cuoci a fuoco basso, coperta, 6–7 minuti per lato.', 'Lascia raffreddare, taglia a spicchi e metti nei contenitori.'],
      'È ottima anche fredda, in ufficio.'),
    pasto('Pasta fredda tonno e pomodori', '🥗', 2, 'no', [['pasta', 80], ['tonno', .5], ['pomodori', 100], ['mozzarella', 40]],
      ['Cuoci la pasta al dente, scolala e raffreddala sotto l\'acqua fredda.', 'Condiscila con tonno sgocciolato, pomodori a cubetti, mozzarella a dadini, olio e sale.', 'Dividi nei contenitori e metti in frigo.'],
      'Si mangia fredda: vale per un paio di giorni al massimo.'),
    pasto('Pollo, riso e piselli', '🍚', 1, 'sì', [['pollo', 150], ['riso', 80], ['piselli', 60], ['cipolla', 20]],
      ['Taglia il pollo a pezzetti e rosolalo in padella con la cipolla finché non è più rosa; mettilo da parte.', 'Cuoci il riso e i piselli in acqua salata, scola e mescola con il pollo.', 'Dividi in porzioni e raffreddale in fretta (entro 1 ora), poi in frigo o in freezer.'],
      'Il riso cotto va raffreddato presto e mangiato entro 1 giorno: per gli altri giorni congela subito le porzioni.'),
    pasto('Parmigiana veloce di melanzane', '🍆', 3, 'sì', [['melanzane', 250], ['passata', 100], ['mozzarella', 60], ['parmigiano', 10], ['pane', 60]],
      ['Accendi il forno a 200 °C. Taglia le melanzane a fette, spennellale d\'olio e cuocile in teglia 15 minuti, girandole a metà.', 'Scalda la passata con sale. In una pirofila alterna strati di sugo, melanzane, mozzarella e parmigiano.', 'Cuoci 20 minuti, lascia raffreddare e taglia in porzioni. Il pane si accompagna al momento.']),
    pasto('Crema di zucchine e patate', '🥒', 3, 'sì', [['zucchine', 200], ['patate', 200], ['cipolla', 30], ['pane', 60]],
      ['Taglia tutto a pezzetti e soffriggi la cipolla.', 'Aggiungi zucchine e patate, copri d\'acqua e cuoci 20 minuti.', 'Frulla fino a una crema, aggiusta di sale e dividi nei contenitori. Il pane si tosta al momento.']),
    pasto('Insalata di ceci e tonno', '🥗', 2, 'no', [['legumi', 125], ['tonno', .5], ['pomodori', 80], ['cipolla', 20], ['pane', 40]],
      ['Sciacqua e scola i ceci.', 'Mescola con tonno, pomodori a cubetti e cipolla a fettine sottili.', 'Dividi nei contenitori e condisci al momento di mangiare, con olio, sale e limone.']),
    pasto('Salsiccia, peperoni e patate', '🌭', 3, 'in parte', [['salsiccia', 100], ['peperoni', 120], ['patate', 150], ['cipolla', 20]],
      ['Taglia patate e peperoni a pezzi e la salsiccia a rondelle.', 'Cuoci tutto in una teglia a 200 °C con olio e sale per 35–40 minuti, girando a metà: la salsiccia deve essere cotta fino al centro.', 'Lascia raffreddare e dividi nei contenitori.']),
    pasto('Insalata di farro, ceci e verdure', '🥗', 3, 'no', [['farro', 70], ['legumi', 80], ['pomodori', 80], ['zucchine', 80], ['mozzarella', 30]],
      ['Cuoci il farro in acqua salata per il tempo scritto sulla confezione (di solito 15–25 minuti), scolalo e raffreddalo.', 'Taglia zucchine e pomodori a cubetti. Se vuoi, scotta le zucchine 3 minuti in padella.', 'Mescola tutto con i ceci e la mozzarella a dadini e dividi nei contenitori. Condisci al momento.'],
      'Il farro mantiene bene la consistenza anche dopo qualche giorno.'),
    pasto('Zuppa di lenticchie', '🥣', 3, 'sì', [['lenticchie', 60], ['carote', 50], ['cipolla', 30], ['patate', 80], ['passata', 50]],
      ['Soffriggi cipolla e carote tagliate a pezzetti per 3 minuti.', 'Aggiungi le lenticchie sciacquate, la patata a cubetti, la passata e acqua a coprire di 3 dita.', 'Cuoci 30–40 minuti, finché le lenticchie sono tenere, aggiungendo acqua se serve. Sala a fine cottura e dividi nei contenitori.'],
      'Le lenticchie secche non hanno bisogno di ammollo.'),
    pasto('Pasta con broccoli e ricotta', '🥦', 3, 'in parte', [['pasta', 80], ['broccoli', 150], ['ricotta', 50]],
      ['Taglia i broccoli a cimette e cuocili 6–8 minuti nella stessa acqua della pasta, poi scolali.', 'Cuoci la pasta al dente. Schiaccia metà dei broccoli con la ricotta e un po\' d\'acqua di cottura fino a una crema.', 'Unisci pasta, crema e broccoli rimasti, condisci con olio e pepe e dividi nei contenitori.']),
    pasto('Merluzzo al forno con patate e zucchine', '🐟', 2, 'in parte', [['pesce', 150], ['patate', 250], ['zucchine', 100], ['pomodori', 50], ['pane', 30]],
      ['Accendi il forno a 200 °C. Taglia patate e zucchine a fette sottili e mettile in teglia con olio e sale; cuoci 15 minuti.', 'Appoggia sopra i filetti con i pomodori a pezzetti, condisci con olio e sale e cuoci 12–15 minuti.', 'Lascia raffreddare e dividi nei contenitori.'],
      'Il pesce cotto si conserva meno: mangialo nei primi 2 giorni.'),
    pasto('Pasta con tonno e zucchine', '🍝', 3, 'no', [['pasta', 80], ['tonno', .5], ['zucchine', 150], ['pomodori', 60]],
      ['Taglia le zucchine a rondelle e cuocile in padella con olio per 8–10 minuti.', 'Aggiungi i pomodori a pezzetti e cuoci altri 3 minuti; a fuoco spento unisci il tonno sgocciolato.', 'Cuoci la pasta al dente, uniscila al condimento e dividi nei contenitori.']),
    pasto('Riso con zucchine e uova', '🍚', 1, 'sì', [['riso', 80], ['zucchine', 150], ['uova', 1], ['parmigiano', 10]],
      ['Cuoci il riso e scolalo. Cuoci le zucchine a rondelle in padella con olio per 8 minuti.', 'Mescola riso e zucchine, aggiungi le uova sode a spicchi (cotte per 9 minuti) e il parmigiano.', 'Raffredda in fretta e dividi in porzioni: mangia entro 1 giorno o congela.'],
      'Per il riso vale la regola: presto in frigo, mangialo entro 1 giorno o congela.'),
    pasto('Pollo al limone con farro e broccoli', '🍋', 3, 'sì', [['pollo', 140], ['farro', 70], ['broccoli', 120]],
      ['Cuoci il farro in acqua salata e scolalo. Cuoci i broccoli a vapore o in acqua per 6 minuti.', 'Taglia il pollo a striscioline e rosolalo in padella con olio, sale e succo di limone, finché non è più rosa.', 'Dividi nei contenitori: farro, broccoli e pollo.']),
    pasto('Frittata di spinaci e ricotta', '🍳', 3, 'no', [['uova', 2], ['spinaci', 150], ['ricotta', 40], ['pane', 60]],
      ['Cuoci gli spinaci in padella con un filo d\'olio finché sono morbidi e senza acqua; lasciali intiepidire.', 'Sbatti le uova con sale, aggiungi spinaci e ricotta a pezzetti.', 'Cuoci in padella antiaderente a fuoco basso, coperta, 6–7 minuti per lato. Taglia a spicchi.']),
    pasto('Gnocchi al pomodoro e spinaci', '🥟', 3, 'in parte', [['gnocchi', 200], ['passata', 100], ['spinaci', 100], ['parmigiano', 10]],
      ['Scalda la passata con olio e sale per 8 minuti e aggiungi gli spinaci, cuocendoli 5 minuti.', 'Cuoci gli gnocchi in acqua salata: sono pronti quando vengono a galla.', 'Condiscili, dividi nei contenitori e lascia raffreddare prima di chiudere.']),
    pasto('Minestrone con pasta e legumi', '🥣', 3, 'sì', [['patate', 100], ['carote', 50], ['zucchine', 80], ['legumi', 80], ['pasta', 40], ['cipolla', 30], ['passata', 40]],
      ['Taglia tutte le verdure a cubetti e soffriggi la cipolla.', 'Aggiungi verdure, passata e acqua a coprire e cuoci 25 minuti.', 'Aggiungi fagioli e pasta e cuoci altri 8–10 minuti. Dividi nei contenitori.']),
    pasto('Straccetti di pollo con peperoni e patate', '🫑', 3, 'in parte', [['pollo', 140], ['peperoni', 120], ['patate', 150], ['cipolla', 20]],
      ['Taglia patate a cubetti e peperoni a listarelle; cuocile in teglia o padella con olio e sale per 25 minuti.', 'Aggiungi il pollo a striscioline e cuoci altri 8–10 minuti, finché non è più rosa.', 'Lascia raffreddare e dividi nei contenitori.']),
    pasto('Burger di ceci al forno con insalata', '🍔', 3, 'sì', [['legumi', 150], ['uova', .5], ['pane', 20], ['parmigiano', 10], ['insalata', 80]],
      ['Accendi il forno a 200 °C. Schiaccia i ceci scolati con una forchetta e mescola con uovo, pane sbriciolato, parmigiano, sale e pepe.', 'Forma i burger e cuocili su carta forno 12–15 minuti per lato, finché sono dorati.', 'Lascia raffreddare e conserva i burger separati dall\'insalata, che si condisce al momento.']),
    pasto('Melanzane e ceci al forno', '🍆', 3, 'sì', [['melanzane', 200], ['legumi', 100], ['passata', 100], ['cipolla', 30], ['farro', 60]],
      ['Accendi il forno a 200 °C. Taglia le melanzane a cubetti e cuocile in teglia con olio e sale per 20 minuti. Intanto cuoci il farro in acqua salata e scolalo.', 'Soffriggi la cipolla, aggiungi passata e ceci scolati e cuoci 8 minuti.', 'Unisci tutto con il farro, cuoci altri 5 minuti e dividi nei contenitori.']),
    pasto('Pasta con funghi e piselli', '🍄', 3, 'in parte', [['pasta', 80], ['funghi', 120], ['piselli', 60], ['ricotta', 30]],
      ['Pulisci i funghi con un panno umido e affettali. Saltali in padella a fuoco vivace con olio per 8 minuti.', 'Aggiungi i piselli e cuoci altri 5 minuti.', 'Cuoci la pasta, uniscila con la ricotta sciolta in un po\' d\'acqua di cottura e dividi nei contenitori.']),
    pasto('Insalata di farro e tonno', '🥗', 2, 'no', [['farro', 70], ['tonno', .5], ['pomodori', 100], ['insalata', 50], ['mozzarella', 30]],
      ['Cuoci il farro, scolalo e raffreddalo.', 'Mescola con tonno sgocciolato, pomodori a cubetti e mozzarella a dadini.', 'Dividi nei contenitori e aggiungi l\'insalata e il condimento al momento di mangiare.']),
    pasto('Polpette di tonno e patate', '🐟', 2, 'sì', [['patate', 150], ['tonno', 1], ['uova', .5], ['pane', 20], ['parmigiano', 10]],
      ['Lessa le patate (20–25 minuti), sbucciale e schiacciale.', 'Mescola con tonno sgocciolato, uovo, pane sbriciolato, parmigiano e pepe e forma le polpette.', 'Cuocile in forno a 200 °C per 20 minuti, girandole a metà, poi lascia raffreddare e dividi nei contenitori.']),
    pasto('Uova al pomodoro e peperoni', '🍳', 2, 'no', [['uova', 2], ['passata', 150], ['peperoni', 100], ['cipolla', 30], ['pane', 40]],
      ['Soffriggi cipolla e peperoni a listarelle per 8 minuti, aggiungi la passata e cuoci altri 8 minuti.', 'Fai delle buchette nel sugo, rompi dentro le uova, copri e cuoci 5 minuti finché l\'albume è rappreso.', 'Lascia raffreddare e dividi nei contenitori; il pane si tosta al momento.'])
  ];
  const MP_CONSIGLI = [
    ['🧊', 'Raffredda prima di chiudere', 'Lascia i contenitori aperti per circa mezz\'ora, poi mettili in frigo entro 2 ore dalla cottura.'],
    ['📅', 'In frigo 3 giorni', 'I pasti cotti si tengono 3 giorni (4 al massimo). Quelli degli ultimi giorni della settimana mettili subito in freezer.'],
    ['❄️', 'Congelare', 'In porzioni singole, con scritto cosa c\'è e la data. Si tengono 2–3 mesi.'],
    ['🌡️', 'Scongelare e riscaldare', 'Scongela in frigo la sera prima, riscalda fino a farlo ben caldo (fumante) e una volta sola. Non ricongelare.'],
    ['🍚', 'Attenzione al riso', 'Il riso cotto va raffreddato in fretta e in frigo, e mangiato entro 1 giorno. Per i giorni dopo, congelalo.'],
    ['🥗', 'Le insalate si condiscono dopo', 'Metti il condimento al momento di mangiare, altrimenti le verdure si ammosciano.'],
    ['🥡', 'Contenitori', 'Quelli di vetro con coperchio ermetico vanno bene per frigo, freezer e microonde. Ne bastano tanti quanti sono i pasti della settimana.'],
    ['💶', 'Come risparmiare di più', 'Cucina nel giorno libero, compra di stagione e nei volantini, congela la carne in offerta e usa i legumi: costano poco e saziano.']
  ];
  const MP_PROT = { rossa: ['🥩', 'Carne rossa'], bianca: ['🍗', 'Carne bianca'], pesce: ['🐟', 'Pesce'], legumi: ['🫘', 'Legumi'], uova: ['🥚', 'Uova'], latt: ['🧀', 'Formaggi'] };
  const MP_GG = ['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom'];
  const MP_GGL = ['lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato', 'domenica'];

  // valori per 1 porzione di ogni ricetta (calcolati una volta)
  MP_PASTI.forEach(p => {
    const t = { k: MP_OLIO[0], P: MP_OLIO[1], C: MP_OLIO[2], G: MP_OLIO[3], F: MP_OLIO[4], V: 0 }; p.prot = new Set();
    for (const [k, q] of p.ing) {
      const i = MP_ING[k], g = i[2] === 'pz' ? q * i[4] : q, f = g / 100;
      t.k += i[5] * f; t.P += i[6] * f; t.C += i[7] * f; t.G += i[8] * f; t.F += i[9] * f;
      if (i[10] === 'v') t.V += g; else if (i[10] === 'sugo') t.V += g * .5;
      if (MP_PROT[i[10]]) p.prot.add(i[10]);
    }
    p.nut = t;
  });

  function mealprep(cfg) {
    const CH = 'calendario-avvento:mealprep2:' + (cfg.id || 'mealprep');
    let d = { giorni: [1, 1, 1, 1, 1, 0, 0], pasti: { p: true, c: false }, slot: {}, bloccati: {}, prezzi: {}, fuori: 9, ho: {}, storico: [], fabbisogno: 2200 };
    try {
      const r = JSON.parse(localStorage.getItem(CH) || 'null');
      if (r) d = { giorni: Array.isArray(r.giorni) && r.giorni.length === 7 ? r.giorni.map(x => x ? 1 : 0) : d.giorni, pasti: r.pasti && (r.pasti.p || r.pasti.c) ? { p: !!r.pasti.p, c: !!r.pasti.c } : d.pasti, slot: r.slot || {}, bloccati: r.bloccati || {}, prezzi: r.prezzi || {}, fuori: Number(r.fuori) || 9, ho: r.ho || {}, storico: Array.isArray(r.storico) ? r.storico : [], fabbisogno: Math.max(1200, Math.min(4000, Number(r.fabbisogno) || 2200)) };
    } catch (e) { /* ignora */ }
    const salva = () => { try { localStorage.setItem(CH, JSON.stringify(d)); } catch (e) { /* ignora */ } };
    const euro = x => x.toFixed(2).replace('.', ',') + ' €';
    const num = (x, dec = 0) => x.toFixed(dec).replace('.', ',');
    const prezzo = k => (d.prezzi[k] != null && d.prezzi[k] !== '' ? Number(d.prezzi[k]) : MP_ING[k][3]) || 0;
    const costoQ = (k, q) => MP_ING[k][2] === 'pz' ? Math.ceil(q - 1e-9) * prezzo(k) : q / 1000 * prezzo(k);
    const costoPorz = p => p.ing.reduce((s, [k, q]) => s + (MP_ING[k][2] === 'pz' ? q * prezzo(k) : q / 1000 * prezzo(k)), 0);

    /* ---------- la settimana: un "posto" per ogni pasto ---------- */
    function posti() {
      const L = []; let primo = -1;
      d.giorni.forEach((on, g) => { if (!on) return; if (primo < 0) primo = g; ['p', 'c'].forEach(t => { if (d.pasti[t]) L.push({ k: g + t, g, t, off: g - primo, n: L.length }); }); });
      return L;
    }
    const ricettaDi = k => { const i = d.slot[k]; return i != null && MP_PASTI[i] ? i : null; };
    function compat(i, s) {                                                   // 'ok' | 'congela' | 'no' (dopo quanti giorni è ancora buono)
      const p = MP_PASTI[i];
      if (s.off < p.giorni) return 'ok';
      return p.cong === 'sì' ? 'congela' : 'no';
    }
    const scelti = () => posti().map(s => ricettaDi(s.k)).filter(i => i != null);

    /* ---------- punteggio di equilibrio (e tutti i numeri del resoconto) ---------- */
    function analisi(lista) {
      const N = lista.length; if (!N) return null;
      const m = { k: 0, P: 0, C: 0, G: 0, F: 0, V: 0 }, prot = {}, conta = {};
      lista.forEach(i => { const p = MP_PASTI[i]; for (const x of Object.keys(m)) m[x] += p.nut[x]; p.prot.forEach(t => { prot[t] = (prot[t] || 0) + 1; }); conta[i] = (conta[i] || 0) + 1; });
      for (const x of Object.keys(m)) m[x] /= N;
      const obiettivo = d.fabbisogno * .30, lo = obiettivo * .75, hi = obiettivo * 1.2, cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
      const pc = { P: 4 * m.P / m.k * 100, C: 4 * m.C / m.k * 100, G: 9 * m.G / m.k * 100 };
      const fuoriB = (v, lo, hi) => v < lo ? lo - v : v > hi ? v - hi : 0;
      const distMacro = fuoriB(pc.P, 12, 22) + fuoriB(pc.C, 45, 60) + fuoriB(pc.G, 20, 35);
      const maxRossa = Math.max(1, Math.ceil(N * .25)), minLegumi = Math.max(1, Math.floor(N * .2)), minPesce = N >= 4 ? 1 : 0, maxRip = Math.max(2, Math.ceil(N / 3));
      const okRossa = (prot.rossa || 0) <= maxRossa, okLegumi = (prot.legumi || 0) >= minLegumi, okPesce = (prot.pesce || 0) >= minPesce, okVar = Math.max(...Object.values(conta)) <= maxRip;
      const parti = {
        kcal: 20 * cl(1 - (m.k < lo ? (lo - m.k) / (.35 * obiettivo) : m.k > hi ? (m.k - hi) / (.4 * obiettivo) : 0)),
        macro: 30 * cl(1 - distMacro / 30), fibre: 15 * cl(m.F / 8), verdura: 15 * cl(m.V / 130),
        fonti: (okRossa ? 5 : 0) + (okLegumi ? 5 : 0) + (okPesce ? 5 : 0) + (okVar ? 5 : 0)
      };
      const tot = Math.round(Object.values(parti).reduce((s, x) => s + x, 0));
      const consigli = [];
      if (m.k < lo) consigli.push(`I pasti sono leggeri (circa ${Math.round(m.k)} kcal): se hai fame, aggiungi pane, frutta o una porzione in più di cereali.`);
      if (m.k > hi) consigli.push(`I pasti sono abbondanti (circa ${Math.round(m.k)} kcal): scegli qualche ricetta più leggera, con più verdure.`);
      if (pc.G > 35) consigli.push('I grassi sono un po\' alti: riduci olio e formaggi, o scegli ricette con legumi e pesce.');
      if (pc.P < 12) consigli.push('Le proteine sono un po\' basse: aggiungi pollo, pesce, uova o legumi.');
      if (pc.C > 60) consigli.push('I carboidrati sono tanti: abbina più verdure e proteine ai piatti di pasta o riso.');
      if (m.F < 8) consigli.push('Le fibre sono poche: scegli più legumi, farro e verdure.');
      if (m.V < 130) consigli.push('Poca verdura: scegli ricette con zucchine, broccoli, spinaci, pomodori o insalata.');
      if (!okRossa) consigli.push(`Troppa carne rossa (${prot.rossa} pasti): alterna con pollo, pesce o legumi.`);
      if (!okLegumi) consigli.push('Mancano i legumi: ceci, fagioli e lenticchie sono economici e ricchi di fibre.');
      if (!okPesce) consigli.push('Manca il pesce: prova il merluzzo al forno o un piatto con il tonno.');
      if (!okVar) consigli.push('Stessa ricetta troppe volte: varia un po\' per non annoiarti.');
      return { N, m, pc, prot, parti, tot, consigli, obiettivo, lo, hi, ok: { rossa: okRossa, legumi: okLegumi, pesce: okPesce, var: okVar }, max: { rossa: maxRossa, legumi: minLegumi, pesce: minPesce } };
    }

    /* ---------- generatore ---------- */
    function genera() {
      const L = posti(), liberi = L.filter(s => !(d.bloccati[s.k] && ricettaDi(s.k) != null));
      if (!liberi.length) return;
      const base = {}; L.forEach(s => { if (d.bloccati[s.k] && ricettaDi(s.k) != null) base[s.k] = d.slot[s.k]; });
      const maxRip = Math.max(2, Math.ceil(L.length / 3));
      let migliore = null, mp = -1;
      for (let t = 0; t < 600; t++) {
        const prova = { ...base }, uso = {}; Object.values(base).forEach(i => { uso[i] = (uso[i] || 0) + 1; }); let valida = true;
        for (const s of mescola(liberi)) {
          const pool = MP_PASTI.map((_, i) => i).filter(i => compat(i, s) !== 'no' && (uso[i] || 0) < maxRip);
          if (!pool.length) { valida = false; break; }
          const i = pool[Math.floor(Math.random() * pool.length)]; prova[s.k] = i; uso[i] = (uso[i] || 0) + 1;
        }
        if (!valida) continue;
        const a = analisi(L.map(s => prova[s.k])); const congela = L.filter(s => compat(prova[s.k], s) === 'congela').length;
        const punti = a.tot - congela * 1.5 + Math.random() * .5;
        if (punti > mp) { mp = punti; migliore = prova; }
      }
      if (!migliore) return;
      liberi.forEach(s => { d.slot[s.k] = migliore[s.k]; }); salva();
    }

    /* ---------- spesa ---------- */
    function totali() {
      const somma = {};
      scelti().forEach(i => MP_PASTI[i].ing.forEach(([k, q]) => { somma[k] = (somma[k] || 0) + q; }));
      let costo = 0, costoTot = 0;
      for (const [k, q] of Object.entries(somma)) { const c = costoQ(k, q); costoTot += c; if (!d.ho[k]) costo += c; }
      return { somma, costo, costoTot };
    }
    const fmtQ = (k, q) => { const pz = MP_ING[k][2] === 'pz', n = Math.ceil(q - 1e-9); return pz ? (k === 'uova' ? `${n} ${n === 1 ? 'uovo' : 'uova'}` : `${n} ${n === 1 ? 'scatoletta' : 'scatolette'}`) : q >= 1000 ? num(q / 1000, 2).replace(/,?0$/, '') + ' kg' : Math.round(q / 10) * 10 + ' g'; };

    /* ---------- interfaccia ---------- */
    const radice = el('div', { class: 'mp' }), barra = el('div', { class: 'estr-tab cs-tab' }), corpo = el('div', { class: 'mp-corpo' });
    let scheda = 'settimana', aperto = null, filtro = 'tutte', cerca = '';
    const btn = (t, f, cls = 'bottone') => { const b = el('button', { class: cls, type: 'button', testo: t }); b.addEventListener('click', f); return b; };
    const TAB = [['settimana', '🗓️ Settimana'], ['resoconto', '📊 Resoconto'], ['spesa', '🛒 Spesa'], ['consigli', '💡 Consigli']];
    function ridisegna() {
      barra.replaceChildren(...TAB.map(([k, t]) => btn(t, () => { scheda = k; ridisegna(); }, 'bottone secondario mp-t' + (scheda === k ? ' acceso' : ''))));
      corpo.replaceChildren(scheda === 'settimana' ? settimana() : scheda === 'resoconto' ? resoconto() : scheda === 'spesa' ? spesa() : consigli());
    }
    const chip = (t, on, f, extra = '') => { const b = el('button', { class: 'cu-chip mp-chip' + extra, type: 'button', 'aria-pressed': on ? 'true' : 'false', testo: t }); b.addEventListener('click', f); return b; };
    const tagProt = p => [...p.prot].map(t => MP_PROT[t][0]).join('');

    /* --- scheda settimana --- */
    function settimana() {
      const w = el('div', {}), L = posti();
      w.append(el('p', { class: 'gioco-info', testo: cfg.suggerimento || 'Scegli quali giorni e quali pasti preparare, poi lascia che ti proponga una settimana equilibrata. Puoi cambiare ogni pasto, anche scegliendolo tu tra tutte le ricette.' }));
      w.append(el('p', { class: 'mp-h', testo: 'Quali giorni?' }), el('div', { class: 'cu-chips', style: 'justify-content:center' }, ...MP_GG.map((g, i) => chip(g, d.giorni[i], () => { d.giorni[i] = d.giorni[i] ? 0 : 1; if (!d.giorni.some(x => x)) d.giorni[i] = 1; salva(); ridisegna(); }))));
      w.append(el('p', { class: 'mp-h', testo: 'Quali pasti?' }), el('div', { class: 'cu-chips', style: 'justify-content:center' },
        chip('☀️ Pranzo', d.pasti.p, () => { d.pasti.p = !d.pasti.p; if (!d.pasti.p && !d.pasti.c) d.pasti.c = true; salva(); ridisegna(); }), chip('🌙 Cena', d.pasti.c, () => { d.pasti.c = !d.pasti.c; if (!d.pasti.p && !d.pasti.c) d.pasti.p = true; salva(); ridisegna(); })));
      const pieni = L.filter(s => ricettaDi(s.k) != null).length;
      w.append(el('p', { class: 'cuori-record', testo: `${L.length} pasti da preparare · ${pieni} scelti` }));
      w.append(el('div', { class: 'cs-riga-az', style: 'justify-content:center' }, btn(pieni ? '🔁 Rigenera (tieni i 📌)' : '✨ Genera la mia settimana', () => { genera(); ridisegna(); }),
        pieni ? btn('🗑️ Svuota', () => { d.slot = {}; d.bloccati = {}; aperto = null; salva(); ridisegna(); }, 'bottone secondario') : null));
      let giornoPrima = -1;
      L.forEach(s => {
        if (s.g !== giornoPrima) { giornoPrima = s.g; w.append(el('h3', { class: 'cu-h3 mp-giorno', testo: MP_GGL[s.g][0].toUpperCase() + MP_GGL[s.g].slice(1) })); }
        w.append(cartaPasto(s));
      });
      const usati = [...new Set(scelti())];
      if (usati.length) {
        w.append(el('h3', { class: 'cu-h3', testo: '👩‍🍳 Cosa cucinare nel giorno di preparazione' }));
        usati.forEach(i => {
          const p = MP_PASTI[i], n = scelti().filter(x => x === i).length, det = el('details', { class: 'mp-pasto scelto' });
          det.append(el('summary', {}, el('span', { class: 'cu-t', testo: `${p.e} ${p.n} — ${n} ${n === 1 ? 'porzione' : 'porzioni'}` }), el('span', { class: 'cu-s', testo: `${euro(costoPorz(p) * n)} in tutto · frigo ${p.giorni} ${p.giorni === 1 ? 'giorno' : 'giorni'}` })));
          det.append(el('p', { class: 'cu-h', testo: `Ingredienti per ${n} ${n === 1 ? 'porzione' : 'porzioni'}` }), el('ul', {}, ...p.ing.map(([k, q]) => el('li', { testo: `${MP_ING[k][0]}: ${MP_ING[k][2] === 'pz' ? fmtQ(k, q * n) : Math.round(q * n) + ' g'}` }))));
          det.append(el('p', { class: 'cu-h', testo: 'Come si prepara' }), el('ol', {}, ...p.p.map(x => el('li', { testo: x }))));
          if (p.c) det.append(el('p', { class: 'cu-cons', testo: '💡 ' + p.c }));
          w.append(det);
        });
      }
      return w;
    }
    function cartaPasto(s) {
      const i = ricettaDi(s.k), p = i != null ? MP_PASTI[i] : null, bloc = !!d.bloccati[s.k] && p;
      const stato = p ? compat(i, s) : null;
      const c = el('div', { class: 'mp-slot' + (p ? ' piena' : '') + (stato === 'no' ? ' avviso' : '') });
      const testa = el('div', { class: 'mp-slot-testa' }, el('span', { class: 'mp-slot-t', testo: s.t === 'p' ? '☀️ Pranzo' : '🌙 Cena' }),
        el('span', { class: 'mp-slot-n', testo: p ? `${p.e} ${p.n}` : 'Ancora da scegliere' }));
      c.append(testa);
      if (p) c.append(el('p', { class: 'cs-n', testo: `${tagProt(p)} ${Math.round(p.nut.k)} kcal · ${euro(costoPorz(p))}${stato === 'congela' ? ' · ❄️ da congelare' : ''}${stato === 'no' ? ' · ⚠️ a quel punto non è più buono: sceglila prima nella settimana o cambia' : ''}` }));
      c.append(el('div', { class: 'mp-slot-az' },
        btn('✎ Scegli', () => { aperto = aperto === s.k ? null : s.k; cerca = ''; filtro = 'tutte'; ridisegna(); }, 'bottone secondario mp-mini'),
        p ? btn('↻ Cambia', () => { const pool = MP_PASTI.map((_, j) => j).filter(j => j !== i && compat(j, s) !== 'no'); if (pool.length) { d.slot[s.k] = pool[Math.floor(Math.random() * pool.length)]; delete d.bloccati[s.k]; salva(); ridisegna(); } }, 'bottone secondario mp-mini') : null,
        p ? btn(bloc ? '📌 Bloccato' : '📍 Blocca', () => { if (d.bloccati[s.k]) delete d.bloccati[s.k]; else d.bloccati[s.k] = true; salva(); ridisegna(); }, 'bottone secondario mp-mini' + (bloc ? ' acceso' : '')) : null,
        p ? btn('✕', () => { delete d.slot[s.k]; delete d.bloccati[s.k]; salva(); ridisegna(); }, 'bottone secondario mp-mini') : null));
      if (aperto === s.k) c.append(selettore(s));
      return c;
    }
    function selettore(s) {
      const box = el('div', { class: 'mp-sel' });
      const FILTRI = [['tutte', 'Tutte'], ['rossa', '🥩 Carne rossa'], ['bianca', '🍗 Pollo'], ['pesce', '🐟 Pesce'], ['legumi', '🫘 Legumi'], ['uova', '🥚 Uova'], ['veg', '🌱 Senza carne né pesce']];
      box.append(el('div', { class: 'cu-chips' }, ...FILTRI.map(([k, t]) => chip(t, filtro === k, () => { filtro = k; ridisegna(); }))));
      const campo = el('input', { class: 'estr-campo', type: 'search', placeholder: 'Cerca (es. pasta, ceci…)', 'aria-label': 'Cerca una ricetta', value: cerca, style: 'width:100%;box-sizing:border-box' });
      campo.addEventListener('input', () => { cerca = campo.value; lista(); });
      box.append(campo);
      const elenco = el('div', { class: 'mp-sel-lista' }); box.append(elenco);
      function lista() {
        const q = cerca.trim().toLowerCase();
        const v = MP_PASTI.map((p, i) => [p, i]).filter(([p]) => (filtro === 'tutte' || (filtro === 'veg' ? !p.prot.has('rossa') && !p.prot.has('bianca') && !p.prot.has('pesce') : p.prot.has(filtro))) && (!q || p.n.toLowerCase().includes(q) || p.ing.some(([k]) => MP_ING[k][0].toLowerCase().includes(q))));
        elenco.replaceChildren(...(v.length ? v.map(([p, i]) => {
          const st = compat(i, s);
          const r = el('button', { class: 'mp-opzione' + (d.slot[s.k] === i ? ' sel' : ''), type: 'button' },
            el('span', { class: 'cu-t', testo: `${p.e} ${p.n}` }), el('span', { class: 'cu-s', testo: `${tagProt(p)} ${Math.round(p.nut.k)} kcal · ${euro(costoPorz(p))} · frigo ${p.giorni} ${p.giorni === 1 ? 'gg' : 'gg'}${st === 'congela' ? ' · ❄️ da congelare' : ''}${st === 'no' ? ' · ⚠️ non regge fin qui' : ''}` }));
          r.addEventListener('click', () => { d.slot[s.k] = i; aperto = null; salva(); ridisegna(); }); return r;
        }) : [el('p', { class: 'gioco-info', testo: 'Nessuna ricetta trovata.' })]));
      }
      lista(); return box;
    }

    /* --- scheda resoconto (dashboard) --- */
    function resoconto() {
      const w = el('div', {}), lista = scelti(), a = analisi(lista), L = posti();
      if (!a) return el('p', { class: 'gioco-info', testo: 'Prima genera la tua settimana: qui troverai il resoconto, con quanto mangi in modo equilibrato, la spesa e il risparmio.' });
      const giudizio = a.tot >= 85 ? ['Ottimo', '#2e7d46'] : a.tot >= 70 ? ['Buono', '#6a9a2e'] : a.tot >= 50 ? ['Discreto', '#d29a1f'] : ['Da migliorare', '#c0392b'];
      const R = 52, circ = 2 * Math.PI * R;
      const anello = el('div', { class: 'mp-anello' });
      anello.innerHTML = `<svg viewBox="0 0 130 130" role="img" aria-label="Equilibrio ${a.tot} su 100"><circle cx="65" cy="65" r="${R}" fill="none" stroke="rgba(0,0,0,.1)" stroke-width="12"/><circle cx="65" cy="65" r="${R}" fill="none" stroke="${giudizio[1]}" stroke-width="12" stroke-linecap="round" stroke-dasharray="${(circ * a.tot / 100).toFixed(1)} ${circ.toFixed(1)}" transform="rotate(-90 65 65)"/><text x="65" y="64" text-anchor="middle" font-size="30" font-weight="800" fill="${giudizio[1]}">${a.tot}</text><text x="65" y="84" text-anchor="middle" font-size="11" fill="#7a6a5a">su 100</text></svg>`;
      w.append(el('div', { class: 'mp-testa' }, anello, el('div', {}, el('p', { class: 'mp-grande', style: `color:${giudizio[1]}`, testo: giudizio[0] }), el('p', { class: 'cs-n', testo: `Equilibrio dei tuoi ${a.N} pasti preparati: ${a.tot >= 85 ? 'complimenti, la settimana è ben bilanciata!' : a.tot >= 70 ? 'ci siamo quasi, con piccoli ritocchi.' : 'si può migliorare, guarda i suggerimenti.'}` }))));

      const piastrella = (valore, etichetta, nota, ok) => el('div', { class: 'mp-tile' + (ok === false ? ' no' : ok ? ' si' : '') }, el('div', { class: 'mp-tile-v', testo: valore }), el('div', { class: 'mp-tile-l', testo: etichetta }), el('div', { class: 'mp-tile-n', testo: nota }));
      const kOk = a.m.k >= a.lo && a.m.k <= a.hi;
      w.append(el('div', { class: 'mp-tiles' },
        piastrella(`${Math.round(a.m.k)}`, 'kcal a pasto', `giusto: ${Math.round(a.lo / 10) * 10}–${Math.round(a.hi / 10) * 10}`, kOk),
        piastrella(`${num(a.m.P)} g`, 'proteine a pasto', `${num(a.pc.P)}% delle kcal`, a.pc.P >= 12 && a.pc.P <= 22),
        piastrella(`${num(a.m.F, 1)} g`, 'fibre a pasto', 'da 8 g in su', a.m.F >= 8),
        piastrella(`${Math.round(a.m.V)} g`, 'verdura a pasto', 'da 130 g in su', a.m.V >= 130)));

      // macronutrienti
      const seg = [['Carboidrati', a.pc.C, '#e0a93a', 45, 60], ['Grassi', a.pc.G, '#d8603a', 20, 35], ['Proteine', a.pc.P, '#3a7bc8', 12, 22]];
      w.append(el('h3', { class: 'cu-h3', testo: '⚖️ Come si dividono le calorie' }), el('div', { class: 'mp-macro' }, ...seg.map(([n, v, c]) => el('div', { class: 'mp-macro-s', style: `width:${v}%;background:${c}`, testo: `${Math.round(v)}%` }))),
        el('ul', { class: 'mp-legenda' }, ...seg.map(([n, v, c, lo, hi]) => el('li', {}, el('span', { class: 'mp-pallino', style: `background:${c}` }), el('span', { testo: `${n}: ${Math.round(v)}% ` }), el('span', { class: v >= lo && v <= hi ? 'mp-ok' : 'mp-no', testo: v >= lo && v <= hi ? `✓ nella norma (${lo}–${hi}%)` : `${v < lo ? '↓ bassi' : '↑ alti'} (norma ${lo}–${hi}%)` })))));

      // fonti proteiche
      w.append(el('h3', { class: 'cu-h3', testo: '🍽️ Cosa mangi in settimana' }), el('div', { class: 'mp-fonti' }, ...Object.entries(MP_PROT).map(([k, [e, n]]) => {
        const c = a.prot[k] || 0; let ok = null, nota = '';
        if (k === 'rossa') { ok = a.ok.rossa; nota = `max ${a.max.rossa}`; } else if (k === 'legumi') { ok = a.ok.legumi; nota = `almeno ${a.max.legumi}`; } else if (k === 'pesce' && a.max.pesce) { ok = a.ok.pesce; nota = `almeno ${a.max.pesce}`; }
        return el('div', { class: 'mp-fonte' + (ok === true ? ' si' : ok === false ? ' no' : '') }, el('span', { class: 'mp-e', testo: e }), el('strong', { testo: String(c) }), el('span', { class: 'mp-tile-n', testo: n + (nota ? ` (${nota})` : '') }));
      })));

      // punteggi
      const PT = [['Calorie', a.parti.kcal, 20], ['Proporzioni', a.parti.macro, 30], ['Fibre', a.parti.fibre, 15], ['Verdura', a.parti.verdura, 15], ['Varietà e fonti', a.parti.fonti, 20]];
      w.append(el('h3', { class: 'cu-h3', testo: '🎯 Il punteggio, voce per voce' }), ...PT.map(([n, v, mx]) => el('div', { class: 'mp-barra' }, el('span', { class: 'mp-barra-n', testo: n }), el('span', { class: 'mp-barra-b' }, el('span', { style: `width:${Math.round(v / mx * 100)}%;background:${v / mx >= .85 ? '#2e7d46' : v / mx >= .6 ? '#d29a1f' : '#c0392b'}` })), el('span', { class: 'mp-barra-v', testo: `${Math.round(v)}/${mx}` }))));
      w.append(el('h3', { class: 'cu-h3', testo: '💡 Cosa migliorare' }), a.consigli.length ? el('ul', { class: 'mp-sugg' }, ...a.consigli.map(x => el('li', { testo: x }))) : el('p', { class: 'mp-ok', testo: '✅ Niente da cambiare: la settimana è bilanciata.' }));
      if (a.consigli.length) w.append(btn('🔁 Prova a migliorarla (tieni i 📌)', () => { genera(); ridisegna(); }, 'bottone secondario'));

      // conservazione
      const guai = L.filter(s => ricettaDi(s.k) != null && compat(ricettaDi(s.k), s) === 'no'), freezer = L.filter(s => ricettaDi(s.k) != null && compat(ricettaDi(s.k), s) === 'congela');
      w.append(el('h3', { class: 'cu-h3', testo: '🥡 Conservazione' }),
        guai.length ? el('ul', { class: 'mp-sugg' }, ...guai.map(s => el('li', { class: 'mp-no', testo: `${MP_GGL[s.g]} ${s.t === 'p' ? 'pranzo' : 'cena'}: ${MP_PASTI[ricettaDi(s.k)].n} non regge fino a quel giorno in frigo.` }))) : el('p', { class: 'mp-ok', testo: '✅ Tutti i pasti sono buoni fino al giorno in cui li mangi.' }),
        freezer.length ? el('p', { class: 'cs-n', testo: `❄️ Da congelare subito: ${freezer.map(s => `${MP_GG[s.g]} ${s.t === 'p' ? 'pranzo' : 'cena'}`).join(', ')}.` }) : null);

      // soldi
      const t = totali(), tot = lista.length, ris = tot * d.fuori - t.costo;
      const fuori = el('input', { class: 'estr-campo mp-num', type: 'number', inputmode: 'decimal', min: '0', step: '0.5', value: String(d.fuori), 'aria-label': 'Quanto costa un pasto fuori' });
      fuori.addEventListener('change', () => { d.fuori = Math.max(0, Number(String(fuori.value).replace(',', '.')) || 0); salva(); ridisegna(); });
      w.append(el('h3', { class: 'cu-h3', testo: '💶 Soldi' }), el('div', { class: 'mp-tiles' },
        piastrella(euro(t.costo), 'spesa della settimana', `${euro(t.costo / tot)} a pasto`, null),
        piastrella(ris >= 0 ? euro(ris) : '— ' + euro(-ris), ris >= 0 ? 'risparmiati' : 'in più', `rispetto a ${euro(d.fuori)} a pasto fuori`, ris >= 0 ? true : false),
        piastrella(euro(ris * 4), 'in un mese', 'a questo ritmo', null)),
        el('label', { class: 'mp-riga' }, el('span', { class: 'mp-lbl', testo: 'Un pasto fuori costa circa (€)' }), fuori));
      w.append(el('div', { class: 'cs-riga-az', style: 'justify-content:center' }, btn('✅ Ho fatto il meal prep!', () => {
        d.storico.push({ d: new Date().toLocaleDateString('it-IT', { day: 'numeric', month: 'numeric' }), p: tot, costo: Math.round(t.costo * 100) / 100, fuori: d.fuori, e: a.tot }); salva(); ridisegna();
      })));
      if (d.storico.length) {
        const tutto = d.storico.reduce((s, x) => s + (x.p * x.fuori - x.costo), 0);
        w.append(el('p', { class: 'mp-grande', testo: `Finora hai risparmiato circa ${euro(tutto)} in ${d.storico.length} ${d.storico.length === 1 ? 'settimana' : 'settimane'}` }),
          el('ul', { class: 'mp-storico' }, ...[...d.storico].reverse().slice(0, 8).map(x => el('li', { testo: `${x.d}: ${x.p} pasti, spesa ${euro(x.costo)}, risparmio ${euro(x.p * x.fuori - x.costo)}${x.e != null ? `, equilibrio ${x.e}/100` : ''}` }))),
          btn('↩️ Togli l\'ultima', () => { d.storico.pop(); salva(); ridisegna(); }, 'bottone secondario'));
      }
      const fab = el('input', { class: 'estr-campo mp-num', type: 'number', inputmode: 'numeric', min: '1200', max: '4000', step: '50', value: String(d.fabbisogno), 'aria-label': 'Calorie al giorno' });
      fab.addEventListener('change', () => { d.fabbisogno = Math.max(1200, Math.min(4000, Number(fab.value) || 2200)); salva(); ridisegna(); });
      w.append(el('details', { class: 'mp-prezzi' }, el('summary', { testo: '⚙️ Impostazioni del resoconto' }), el('p', { class: 'gioco-info', testo: 'Per valutare le calorie di un pasto uso circa il 30% del fabbisogno giornaliero (da 75% a 120% di quel valore va bene). Cambialo se serve (indicativamente 1800–2000 per molte donne, 2200–2600 per molti uomini attivi).' }), el('label', { class: 'mp-riga' }, el('span', { class: 'mp-lbl', testo: 'Calorie al giorno' }), fab)));
      w.append(el('p', { class: 'gioco-info mp-avviso', testo: 'Sono stime indicative, calcolate su valori medi degli alimenti, solo sui pasti preparati (non su tutto quello che mangi nella giornata). Non sono un consiglio medico o dietetico: per esigenze particolari parla con un medico o un dietista.' }));
      return w;
    }

    /* --- scheda spesa --- */
    function spesa() {
      const w = el('div', {}), t = totali(), chiavi = Object.keys(t.somma);
      if (!chiavi.length) return el('p', { class: 'gioco-info', testo: 'Prima genera la tua settimana: qui comparirà la lista della spesa, già divisa per reparto.' });
      w.append(el('p', { class: 'gioco-info', testo: 'Spunta quello che hai già in casa: lo tolgo dal conto. Sale, olio e pepe sono dati per scontati.' }));
      ['Dispensa', 'Frigo', 'Verdura', 'Carne e pesce'].forEach(rep => {
        const ks = chiavi.filter(k => MP_ING[k][1] === rep); if (!ks.length) return;
        w.append(el('h3', { class: 'cu-h3', testo: ({ Dispensa: '🥫 Dispensa', Frigo: '🧀 Frigo', Verdura: '🥦 Verdura', 'Carne e pesce': '🥩 Carne e pesce' })[rep] }));
        ks.forEach(k => {
          const cb = el('input', { type: 'checkbox', 'aria-label': 'Ce l\'ho già: ' + MP_ING[k][0] }); cb.checked = !!d.ho[k];
          cb.addEventListener('change', () => { if (cb.checked) d.ho[k] = true; else delete d.ho[k]; salva(); ridisegna(); });
          w.append(el('label', { class: 'cs-voce mp-voce' + (d.ho[k] ? ' fatta' : '') }, cb, el('span', { class: 'cs-t' }, el('span', { testo: `${MP_ING[k][0]} — ${fmtQ(k, t.somma[k])}` }), el('span', { class: 'cs-n', testo: d.ho[k] ? 'ce l\'hai già' : '≈ ' + euro(costoQ(k, t.somma[k])) }))));
        });
      });
      w.append(el('p', { class: 'mp-totale', testo: `Totale da comprare: circa ${euro(t.costo)}` + (t.costoTot !== t.costo ? `  (${euro(t.costoTot)} se non avessi niente in casa)` : '') }));
      const msg = el('p', { class: 'gioco-info' });
      w.append(el('div', { class: 'cs-riga-az', style: 'justify-content:center' }, btn('📋 Copia la lista', () => {
        const testo = ['Spesa meal prep:', ...chiavi.filter(k => !d.ho[k]).map(k => `- ${MP_ING[k][0]}: ${fmtQ(k, t.somma[k])}`)].join('\n');
        const ok = () => { msg.textContent = 'Lista copiata! Incollala dove vuoi (Note, Promemoria…).'; }, ko = () => { msg.textContent = 'Non riesco a copiarla: selezionala e copiala a mano.'; };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(testo).then(ok, ko);
        else { const x = el('textarea', { style: 'position:fixed;opacity:0' }); x.value = testo; document.body.append(x); x.select(); try { document.execCommand('copy'); ok(); } catch (e) { ko(); } x.remove(); }
      })), msg);
      const det = el('details', { class: 'mp-prezzi' }, el('summary', { testo: '💶 Cambia i prezzi' }), el('p', { class: 'gioco-info', testo: 'Sono stime medie: scrivi i prezzi che trovi nel tuo supermercato (euro al kg, o al pezzo dove indicato).' }));
      Object.entries(MP_ING).forEach(([k, v]) => {
        const inp = el('input', { class: 'estr-campo mp-num', type: 'number', inputmode: 'decimal', min: '0', step: '0.1', value: String(prezzo(k)), 'aria-label': 'Prezzo ' + v[0] });
        inp.addEventListener('change', () => { const x = Number(String(inp.value).replace(',', '.')); if (isFinite(x) && x >= 0) d.prezzi[k] = x; salva(); });
        det.append(el('label', { class: 'mp-riga' }, el('span', { class: 'mp-lbl', testo: `${v[0]} (€/${v[2] === 'pz' ? 'pezzo' : 'kg'})` }), inp));
      });
      det.append(btn('Rimetti i prezzi di base', () => { d.prezzi = {}; salva(); ridisegna(); }, 'bottone secondario'));
      w.append(det);
      return w;
    }

    function consigli() {
      return el('div', {}, el('p', { class: 'gioco-info', testo: 'Indicazioni generali di buon senso per conservare i pasti preparati.' }),
        ...MP_CONSIGLI.map(([e, t, x]) => el('div', { class: 'mp-cons' }, el('span', { class: 'mp-e', testo: e }), el('div', {}, el('strong', { testo: t }), el('p', { testo: x })))));
    }

    radice.append(barra, corpo);
    ridisegna();
    return radice;
  }

  /* ----------------------------------------------------------------- RITRATTO IN ASCII */
  // Una foto (di Max) trasformata in lettere, punti o nella parola MAX; si può cambiare foto e salvare come sfondo dell'iPhone (1170 x 2532).
  function ritratto(cfg) {
    const CH = 'calendario-avvento:ritratto:' + (cfg.id || 'ritratto');
    const NOME = String(cfg.nome || 'Max'), PAROLA = String(cfg.parola || NOME).toUpperCase().replace(/\s+/g, '') || 'MAX';
    const RAMPA = ' .:-=+*#%@', FONT = '"SF Mono", Menlo, Consolas, "Courier New", monospace';
    const COLORI = { oro: ['Oro', '#e8c067'], verde: ['Verde', '#6dff9b'], bianco: ['Bianco', '#f4f1e6'], vero: ['Colori veri', null] };
    const STILI = { lettere: 'Lettere', parola: PAROLA, punti: 'Punti' };
    let o = { stile: 'lettere', colore: 'oro', dett: Math.max(30, Math.min(120, Number(cfg.dett) || 72)), luce: 0, inverti: cfg.inverti !== false, fx: .5, fy: .5, deco: cfg.deco === 'cs' ? 'cs' : 'no', max: true, seme: 7 };
    try { const r = JSON.parse(localStorage.getItem(CH) || 'null'); if (r) o = { stile: STILI[r.stile] ? r.stile : o.stile, colore: COLORI[r.colore] ? r.colore : o.colore, dett: Math.max(30, Math.min(120, Number(r.dett) || o.dett)), luce: Math.max(-50, Math.min(50, Number(r.luce) || 0)), inverti: r.inverti == null ? o.inverti : !!r.inverti, fx: Math.max(0, Math.min(1, r.fx == null ? .5 : Number(r.fx))), fy: Math.max(0, Math.min(1, r.fy == null ? .5 : Number(r.fy))), deco: r.deco === 'cs' ? 'cs' : r.deco === 'no' ? 'no' : o.deco, max: r.max !== false, seme: Math.floor(Number(r.seme)) || 7 }; } catch (e) { /* ignora */ }
    const salva = () => { try { localStorage.setItem(CH, JSON.stringify(o)); } catch (e) { /* ignora */ } };

    const radice = el('div', { class: 'rit' });
    const info = el('p', { class: 'gioco-info', testo: cfg.suggerimento || 'Una foto trasformata in lettere. Cambia stile, colore e dettaglio; tocca la foto per scegliere cosa tenere nello sfondo del telefono, poi salvalo.' });
    const tela = el('canvas', { class: 'rit-tela', 'aria-label': 'La foto trasformata in lettere' }), ctx = tela.getContext('2d');
    const box = el('div', { class: 'rit-box' }, tela);
    const uscita = el('div', { style: 'text-align:center;margin-top:10px' });
    const nota = el('p', { class: 'cs-n rit-nota' });
    const img = new Image(); let pronta = false, vivo = true, ro = null, W = 320, H = 400, dpr = 1, adatta = false;   // adatta = lo sfondo usa tutta la foto (per i ritagli senza sfondo)
    const SW = 1170, SH = 2532, TA = SW / SH;
    const lim = (x, a, b) => Math.max(a, Math.min(b, x));

    function carica(src, base) {
      adatta = !!base && cfg.sfondo === 'adatta'; if (nota) nota.textContent = adatta ? 'Lo sfondo del telefono userà tutto il ritratto, al centro dello schermo.' : 'Il riquadro tratteggiato è la parte che finirà nello sfondo del telefono: tocca la foto per spostarlo.';
      pronta = false; img.onload = () => { pronta = true; disegna(); };
      img.onerror = () => { info.textContent = 'Non riesco a caricare la foto: riprova con un\'altra.'; };
      img.src = src;
    }

    /* ---------- campiona la foto in una griglia di celle e la disegna ---------- */
    function campiona(sx, sy, sw, sh, cols, rows) {
      const c = document.createElement('canvas'); c.width = cols; c.height = rows; const x = c.getContext('2d', { willReadFrequently: true });
      x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(img, sx, sy, sw, sh, 0, 0, cols, rows);
      return x.getImageData(0, 0, cols, rows).data;
    }
    /* ---------- cuori e stelle in ASCII, grandi e piccoli, sparsi sullo sfondo (la disposizione dipende dal "seme") ---------- */
    function decora(c, w, h, cols, rows) {
      let sd = o.seme | 0; const rnd = () => { sd = (sd + 0x6D2B79F5) | 0; let t = Math.imul(sd ^ (sd >>> 15), 1 | sd); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
      const cw = w / cols, ch = h / rows, forme = [], N = Math.round(cols * rows / 300);
      for (let t = 0; t < 1200 && forme.length < N; t++) {
        const R = (2.6 + 11 * Math.pow(rnd(), 2.2)) * cw, X = rnd() * w, Y = rnd() * h, tipo = rnd() < .5 ? 'c' : 's', a = .45 + .5 * rnd(), rot = (rnd() - .5) * .7;
        if (forme.some(f => Math.hypot(f.X - X, f.Y - Y) < (f.R + R) * 1.08)) continue;
        forme.push({ X, Y, R, tipo, a, rot });
      }
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `bold ${ch * .86}px ${FONT}`;
      const fisso = COLORI[o.colore][1];
      for (const f of forme) {
        const pts = []; if (f.tipo === 's') for (let k = 0; k < 10; k++) { const an = -Math.PI / 2 + f.rot + k * Math.PI / 5, rr = k % 2 ? f.R * .45 : f.R * 1.08; pts.push([f.X + Math.cos(an) * rr, f.Y + Math.sin(an) * rr]); }
        const dentro = (x, y) => {
          if (f.tipo === 'c') { const u = (x - f.X) / (f.R * .95), v = -(y - f.Y) / (f.R * .95) + .12, q = u * u + v * v - 1; return q * q * q - u * u * v * v * v <= 0; }
          let ins = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins; } return ins;
        };
        const q0 = Math.max(0, Math.floor((f.X - f.R * 1.4) / cw)), q1 = Math.min(cols - 1, Math.ceil((f.X + f.R * 1.4) / cw)), r0 = Math.max(0, Math.floor((f.Y - f.R * 1.4) / ch)), r1 = Math.min(rows - 1, Math.ceil((f.Y + f.R * 1.4) / ch));
        const gw = q1 - q0 + 1, gh = r1 - r0 + 1; if (gw <= 0 || gh <= 0) continue;
        const m = new Uint8Array(gw * gh), val = (r, q) => (q < 0 || r < 0 || q >= gw || r >= gh) ? 0 : m[r * gw + q];
        for (let r = 0; r < gh; r++) for (let q = 0; q < gw; q++) m[r * gw + q] = dentro((q0 + q + .5) * cw, (r0 + r + .5) * ch) ? 1 : 0;
        const bordo = (r, q) => val(r, q) && !(val(r - 1, q) && val(r + 1, q) && val(r, q - 1) && val(r, q + 1));
        c.globalAlpha = f.a; c.fillStyle = fisso || (f.tipo === 'c' ? '#ff7a9c' : '#ffd36a');
        for (let r = 0; r < gh; r++) for (let q = 0; q < gw; q++) {
          if (!val(r, q)) continue;
          const k = bordo(r, q) ? '#' : (bordo(r - 1, q) || bordo(r + 1, q) || bordo(r, q - 1) || bordo(r, q + 1)) ? '+' : ((q + r) % 2 ? ':' : '.');
          c.fillText(k, (q0 + q + .5) * cw, (r0 + r + .5) * ch);
        }
      }
      c.globalAlpha = 1;
    }
    function pittura(c, w, h, cols, rows, dati, rif, sopra) {                // rif = campione della parte che conta (l'inquadratura): da lì si calcolano i toni; sopra = disegna sopra uno sfondo già pronto
      if (!sopra) { c.fillStyle = '#0b0f0d'; c.fillRect(0, 0, w, h); if (o.deco === 'cs') decora(c, w, h, cols, rows); }
      if (!o.max) return;
      const n = cols * rows, lum = new Float32Array(n), lumo = v => (.299 * v[0] + .587 * v[1] + .114 * v[2]) / 255;
      for (let i = 0; i < n; i++) lum[i] = lumo([dati[i * 4], dati[i * 4 + 1], dati[i * 4 + 2]]);
      const sorg = rif || dati, rlv = []; for (let i = 0; i < sorg.length / 4; i++) if (sorg[i * 4 + 3] >= 128) rlv.push(lumo([sorg[i * 4], sorg[i * 4 + 1], sorg[i * 4 + 2]]));   // i toni si calcolano solo sulle parti visibili (non trasparenti)
      const rl = Float32Array.from(rlv.length ? rlv : [0, 1]), nr = rl.length;
      const ord = Float32Array.from(rl).sort(), lo = ord[Math.floor(nr * .02)], hi = ord[Math.floor(nr * .98)], span = Math.max(.08, hi - lo);
      const rango = v => { let a = 0, b = nr; while (a < b) { const m = (a + b) >> 1; if (ord[m] < v) a = m + 1; else b = m; } return a / nr; };   // "equalizza": usa tutta la gamma dei toni
      const gamma = Math.pow(2, -o.luce / 40);                                 // luce > 0 schiarisce
      const cw = w / cols, ch = h / rows, fs = ch * .86; c.textAlign = 'center'; c.textBaseline = 'middle';
      const fisso = COLORI[o.colore][1];
      const base = new Float32Array(n); for (let i = 0; i < n; i++) base[i] = .3 * rango(lum[i]) + .7 * lim((lum[i] - lo) / span, 0, 1);
      const sfoca = (r, q) => { let s = 0, k = 0; for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) { const y = r + dy, x = q + dx; if (y >= 0 && y < rows && x >= 0 && x < cols) { s += base[y * cols + x]; k++; } } return s / k; };   // media locale: serve a far emergere i dettagli anche nelle zone scure
      for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
        const i = r * cols + q; if (dati[i * 4 + 3] < 128) continue;                 // fuori dal soggetto: niente
        if (o.deco === 'cs') { c.fillStyle = '#0b0f0d'; c.fillRect(q * cw, r * ch, cw + .6, ch + .6); }   // dove c'è Max si cancella la decorazione che sta sotto
        let l = lim(.45 * base[i] + .55 * (.5 + 2.4 * (base[i] - sfoca(r, q))), 0, 1); l = Math.pow(l * l * (3 - 2 * l) * .6 + l * .4, gamma);   // contrasto a "S"
        if (o.inverti) l = 1 - l;
        if (l < .04) continue;
        c.fillStyle = fisso || `rgb(${Math.min(255, dati[i * 4] * 1.25 + 25)},${Math.min(255, dati[i * 4 + 1] * 1.25 + 25)},${Math.min(255, dati[i * 4 + 2] * 1.25 + 25)})`;
        const x = (q + .5) * cw, y = (r + .5) * ch;
        if (o.stile === 'lettere') {
          const k = RAMPA[Math.floor(l * (RAMPA.length - 1) + .5)]; if (k === ' ') continue;
          c.font = `bold ${fs}px ${FONT}`; c.fillText(k, x, y);
        } else if (o.stile === 'parola') {
          c.globalAlpha = .25 + .75 * l; c.font = `bold ${fs * (.55 + .8 * l)}px ${FONT}`; c.fillText(PAROLA[(q + r * 3) % PAROLA.length], x, y); c.globalAlpha = 1;
        } else {
          c.beginPath(); c.arc(x, y, Math.min(cw, ch) * .55 * Math.sqrt(l), 0, 7); c.fill();
        }
      }
      c.globalAlpha = 1;
    }
    function ritaglioSfondo() {                                                // la parte della foto che entra nello sfondo verticale
      const iw = img.naturalWidth, ih = img.naturalHeight; let cw, chh;
      if (iw / ih > TA) { chh = ih; cw = ih * TA; } else { cw = iw; chh = iw / TA; }
      return { x: lim(o.fx * iw - cw / 2, 0, iw - cw), y: lim(o.fy * ih - chh / 2, 0, ih - chh), w: cw, h: chh };
    }
    function disegna() {
      if (!pronta) return;
      const w = Math.max(240, Math.floor(box.clientWidth || 320)); W = w; dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cols = o.dett, cw = W / cols, ch = cw * 2, rows = Math.max(8, Math.round(W * (img.naturalHeight / img.naturalWidth) / ch)); H = Math.round(rows * ch);
      tela.width = Math.round(W * dpr); tela.height = Math.round(H * dpr); tela.style.width = W + 'px'; tela.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const t = ritaglioSfondo();
      pittura(ctx, W, H, cols, rows, campiona(0, 0, img.naturalWidth, img.naturalHeight, cols, rows), adatta ? null : campiona(t.x, t.y, t.w, t.h, 40, 86));
      if (adatta) return;
      // inquadratura dello sfondo: fuori dal riquadro si scurisce
      const kx = W / img.naturalWidth, ky = H / img.naturalHeight, rx = t.x * kx, ry = t.y * ky, rw = t.w * kx, rh = t.h * ky;
      ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(0, 0, W, ry); ctx.fillRect(0, ry + rh, W, H - ry - rh); ctx.fillRect(0, ry, rx, rh); ctx.fillRect(rx + rw, ry, W - rx - rw, rh);
      ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.setLineDash([6, 5]); ctx.lineWidth = 1.5; ctx.strokeRect(rx + .75, ry + .75, rw - 1.5, rh - 1.5); ctx.setLineDash([]);
    }

    /* ---------- salva come sfondo ---------- */
    function salvaSfondo() {
      if (!pronta) return;
      const c = document.createElement('canvas'); c.width = SW; c.height = SH; const x = c.getContext('2d');
      if (adatta) {                                                            // tutto il ritratto, a larghezza piena, un po' sotto il centro (l'orologio sta in alto)
        const cols = lim(Math.round(o.dett * 1.15), 40, 130), cwp = SW / cols, rows = Math.max(8, Math.round(SW * (img.naturalHeight / img.naturalWidth) / (cwp * 2))), alt = rows * cwp * 2;
        x.fillStyle = '#0b0f0d'; x.fillRect(0, 0, SW, SH); if (o.deco === 'cs') decora(x, SW, SH, cols, Math.round(SH / (cwp * 2)));
        if (o.max) { const arte = document.createElement('canvas'); arte.width = SW; arte.height = Math.round(alt); pittura(arte.getContext('2d'), SW, Math.round(alt), cols, rows, campiona(0, 0, img.naturalWidth, img.naturalHeight, cols, rows), null, true); x.drawImage(arte, 0, Math.round((SH - alt) * .56)); }
      } else {
        const t = ritaglioSfondo(), cols = lim(Math.round(o.dett * t.w / img.naturalWidth), 34, 96), cwp = SW / cols, rows = Math.round(SH / (cwp * 2));
        pittura(x, SW, SH, cols, rows, campiona(t.x, t.y, t.w, t.h, cols, rows));
      }
      const g = x.createLinearGradient(0, 0, 0, SH * .24); g.addColorStop(0, 'rgba(0,0,0,.75)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, SW, SH * .24);   // l'orologio si legge meglio
      c.toBlob(async blob => {
        if (!blob) return;
        const file = new File([blob], `${NOME.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-sfondo.png`, { type: 'image/png' });
        try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'Sfondo' }); return; } } catch (err) { if (err && err.name === 'AbortError') return; }
        uscita.replaceChildren(el('img', { src: URL.createObjectURL(blob), alt: 'Sfondo', style: 'max-width:60%;border-radius:10px;border:2px solid var(--oro)' }),
          el('p', { class: 'gioco-info', testo: 'Tieni premuto sull\'immagine e scegli «Aggiungi a Foto», poi imposta come sfondo.' }));
      }, 'image/png');
    }

    /* ---------- comandi ---------- */
    const segm = (titolo, opzioni, valore, cambia) => el('div', { class: 'rit-riga' }, el('span', { class: 'mp-lbl', testo: titolo }),
      el('div', { class: 'cu-chips' }, ...Object.entries(opzioni).map(([k, v]) => { const b = el('button', { class: 'cu-chip', type: 'button', 'aria-pressed': k === valore ? 'true' : 'false', testo: Array.isArray(v) ? v[0] : v }); b.addEventListener('click', () => { cambia(k); salva(); ridisegnaComandi(); disegna(); }); return b; })));
    const cursore = (titolo, min, max, valore, cambia) => { const i = el('input', { type: 'range', min: String(min), max: String(max), value: String(valore), 'aria-label': titolo }); i.addEventListener('input', () => { cambia(Number(i.value)); salva(); disegna(); }); return el('label', { class: 'rit-riga rit-cur' }, el('span', { class: 'mp-lbl', testo: titolo }), i); };
    const comandi = el('div', { class: 'rit-comandi' });
    function ridisegnaComandi() {
      const inv = el('label', { class: 'rit-riga rit-inv' }, el('input', { type: 'checkbox' }), el('span', { class: 'mp-lbl', testo: 'Inverti chiari e scuri' })); inv.querySelector('input').checked = o.inverti;
      inv.querySelector('input').addEventListener('change', e => { o.inverti = e.target.checked; salva(); disegna(); });
      const mostra = el('label', { class: 'rit-riga rit-inv' }, el('input', { type: 'checkbox' }), el('span', { class: 'mp-lbl', testo: `Mostra ${NOME}` })); mostra.querySelector('input').checked = o.max;
      mostra.querySelector('input').addEventListener('change', e => { o.max = e.target.checked; salva(); disegna(); });
      const rimescola = el('button', { class: 'bottone secondario', type: 'button', testo: '🎲 Cambia disposizione' }); rimescola.addEventListener('click', () => { o.seme = Math.floor(Math.random() * 1e6) + 1; salva(); disegna(); });
      comandi.replaceChildren(...[segm('Stile', STILI, o.stile, v => { o.stile = v; }), segm('Colore', COLORI, o.colore, v => { o.colore = v; }),
        segm('Sfondo', { no: 'Liscio', cs: '♥ ★ Cuori e stelle' }, o.deco, v => { o.deco = v; }), o.deco === 'cs' ? el('div', { style: 'text-align:center' }, rimescola) : null,
        cursore('Dettaglio', 30, 120, o.dett, v => { o.dett = v; }), cursore('Luce', -50, 50, o.luce, v => { o.luce = v; }), inv, mostra].filter(Boolean));
    }
    const file = el('input', { type: 'file', accept: 'image/*', hidden: '' });
    file.addEventListener('change', () => { const f = file.files && file.files[0]; if (!f) return; o.fx = .5; o.fy = .5; carica(URL.createObjectURL(f), false); uscita.replaceChildren(); });
    const azioni = el('div', { class: 'cs-riga-az', style: 'justify-content:center' },
      el('button', { class: 'bottone', type: 'button', testo: '📱 Salva come sfondo', onclick: salvaSfondo }),
      el('button', { class: 'bottone secondario', type: 'button', testo: '📷 Usa un\'altra foto', onclick: () => file.click() }),
      el('button', { class: 'bottone secondario', type: 'button', testo: `🐾 Rimetti ${NOME}`, onclick: () => { o.fx = .5; o.fy = .5; carica(cfg.foto || 'media/max.png', true); uscita.replaceChildren(); } }));

    // tocco / trascinamento sulla foto = sceglie il centro dell'inquadratura dello sfondo
    let giu = false;
    const punta = e => { const r = tela.getBoundingClientRect(); o.fx = lim((e.clientX - r.left) / r.width, 0, 1); o.fy = lim((e.clientY - r.top) / r.height, 0, 1); salva(); disegna(); };
    tela.addEventListener('pointerdown', e => { giu = true; try { tela.setPointerCapture(e.pointerId); } catch (er) { /* ignora */ } punta(e); });
    tela.addEventListener('pointermove', e => { if (giu) punta(e); }); tela.addEventListener('pointerup', () => { giu = false; }); tela.addEventListener('pointercancel', () => { giu = false; });

    radice.append(info, box, nota, comandi, azioni, file, uscita);
    ridisegnaComandi(); carica(cfg.foto || 'media/max.png', true);
    if (window.ResizeObserver) { ro = new ResizeObserver(() => { if (vivo) disegna(); }); ro.observe(box); }
    inPulizia(() => { vivo = false; if (ro) ro.disconnect(); });
    return radice;
  }

  /* ----------------------------------------------------------------- GIARDINO ZEN */
  // Sabbia da rastrellare col dito, sassi da spostare, un suono leggero. Niente punteggi, niente da vincere.
  function zen(cfg) {
    const CH = 'calendario-avvento:zen:' + (cfg.id || 'zen');
    let d = { sassi: null, dita: 5, suono: true };
    try { const r = JSON.parse(localStorage.getItem(CH) || 'null'); if (r) d = { sassi: Array.isArray(r.sassi) ? r.sassi.filter(s => s && isFinite(s.x) && isFinite(s.y)).slice(0, 8) : null, dita: [1, 3, 5, 7].includes(r.dita) ? r.dita : 5, suono: r.suono !== false }; } catch (e) { /* ignora */ }
    const salva = () => { try { localStorage.setItem(CH, JSON.stringify(d)); } catch (e) { /* ignora */ } };
    const lim = (x, a, b) => Math.max(a, Math.min(b, x));
    const AR = .66;                                                           // larghezza / altezza del giardino
    if (!d.sassi) d.sassi = [{ x: .30, y: .30, r: .085, f: 1.1 }, { x: .68, y: .52, r: .11, f: 2.4 }, { x: .38, y: .74, r: .065, f: 4.1 }];

    const radice = el('div', { class: 'zn' });
    const info = el('p', { class: 'gioco-info', testo: cfg.suggerimento || 'Trascina il dito sulla sabbia per rastrellarla, piano. Sposta i sassi dove vuoi. Respira.' });
    const sabbia = el('canvas', { class: 'zn-sabbia', 'aria-label': 'Giardino zen: sabbia da rastrellare' }), sc = sabbia.getContext('2d');
    const sassiC = el('canvas', { class: 'zn-sassi' }), pc = sassiC.getContext('2d');
    const box = el('div', { class: 'zn-box' }, sabbia, sassiC);
    const uscita = el('div', { style: 'text-align:center;margin-top:10px' });
    let W = 330, H = 500, dpr = 1, base = null, vivo = true, ro = null;
    const tratti = []; let punti = 0;                                         // tratti = rastrellate: { n, pts: [[x, y] normalizzati] }

    /* ---------- sabbia di fondo (con granelli) ---------- */
    function creaBase(w, h) {
      const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
      const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#dccaa3'); g.addColorStop(1, '#cdb88c'); x.fillStyle = g; x.fillRect(0, 0, w, h);
      let sd = 1234567; const rnd = () => { sd = (sd * 1664525 + 1013904223) | 0; return ((sd >>> 0) / 4294967296); };
      for (let i = 0; i < w * h / 55; i++) { x.fillStyle = rnd() < .5 ? 'rgba(255,248,230,.16)' : 'rgba(110,86,50,.14)'; x.fillRect(rnd() * w, rnd() * h, 1.2 + rnd() * 1.2, 1.2 + rnd() * 1.2); }
      const v = x.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .35, w / 2, h / 2, Math.max(w, h) * .75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(60,40,15,.28)'); x.fillStyle = v; x.fillRect(0, 0, w, h);
      return c;
    }

    /* ---------- il rastrello: righe parallele, scavate (ombra scura + luce chiara) ---------- */
    const passoDita = w => w * .021;
    function disegnaSegmento(c, w, h, a, b, na, nb, n) {                     // da a a b (px) con normali na, nb
      const sp = passoDita(w);
      for (let k = 0; k < n; k++) {
        const off = (k - (n - 1) / 2) * sp, ax = a[0] + na[0] * off, ay = a[1] + na[1] * off, bx = b[0] + nb[0] * off, by = b[1] + nb[1] * off;
        c.lineCap = 'round'; c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.strokeStyle = 'rgba(86,64,32,.55)'; c.lineWidth = sp * .46; c.stroke();
        c.beginPath(); c.moveTo(ax + sp * .2, ay + sp * .2); c.lineTo(bx + sp * .2, by + sp * .2); c.strokeStyle = 'rgba(255,250,236,.55)'; c.lineWidth = sp * .2; c.stroke();
      }
    }
    function giocaTratto(c, w, h, t, da) {                                    // ridisegna i segmenti del tratto da "da" in poi
      let n0 = t.nn || [0, 1];
      for (let i = Math.max(1, da); i < t.pts.length; i++) {
        const a = [t.pts[i - 1][0] * w, t.pts[i - 1][1] * h], b = [t.pts[i][0] * w, t.pts[i][1] * h], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
        let nx = -dy / L, ny = dx / L; const sx = n0[0] * .72 + nx * .28, sy = n0[1] * .72 + ny * .28, M = Math.hypot(sx, sy) || 1, n1 = [sx / M, sy / M];
        disegnaSegmento(c, w, h, a, b, n0, n1, t.n); n0 = n1;
      }
      t.nn = n0;
    }
    function ridisegnaTutto(c, w, h, conBase) {
      if (conBase) c.drawImage(base, 0, 0, w, h);
      for (const t of tratti) { t.nn = null; giocaTratto(c, w, h, t, 1); }
    }

    /* ---------- sassi ---------- */
    function sasso(c, w, h, s) {
      const cx = s.x * w, cy = s.y * h, R = s.r * w, N = 36, forma = [];
      for (let i = 0; i < N; i++) { const a = i / N * 2 * Math.PI, rr = R * (1 + .07 * Math.sin(3 * a + s.f) + .045 * Math.sin(5 * a + s.f * 1.7)); forma.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * .78]); }
      const path = () => { c.beginPath(); forma.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); };
      c.save(); c.shadowColor = 'rgba(60,40,15,.45)'; c.shadowBlur = R * .45; c.shadowOffsetX = R * .14; c.shadowOffsetY = R * .2; path(); c.fillStyle = '#6e6c66'; c.fill(); c.restore();
      const g = c.createRadialGradient(cx - R * .35, cy - R * .4, R * .1, cx, cy, R * 1.1); g.addColorStop(0, '#c4c1b8'); g.addColorStop(.55, '#8c8a83'); g.addColorStop(1, '#4f4e49');
      path(); c.fillStyle = g; c.fill(); c.lineWidth = Math.max(1, R * .03); c.strokeStyle = 'rgba(40,38,34,.5)'; c.stroke();
    }
    function disegnaSassi() { pc.setTransform(dpr, 0, 0, dpr, 0, 0); pc.clearRect(0, 0, W, H); d.sassi.forEach(s => sasso(pc, W, H, s)); }
    const sassoSotto = (px, py) => { for (let i = d.sassi.length - 1; i >= 0; i--) { const s = d.sassi[i], dx = px - s.x * W, dy = (py - s.y * H) / .78; if (Math.hypot(dx, dy) < s.r * W * 1.05) return i; } return -1; };

    /* ---------- misure e ridisegno ---------- */
    function dimensiona() {
      const w = Math.max(240, Math.floor(box.clientWidth || 330)); if (w === W && base) return;
      W = w; H = Math.round(W / AR); dpr = Math.min(window.devicePixelRatio || 1, 2);
      for (const c of [sabbia, sassiC]) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); c.style.width = W + 'px'; c.style.height = H + 'px'; }
      base = creaBase(Math.round(W * dpr), Math.round(H * dpr)); sc.setTransform(1, 0, 0, 1, 0, 0); ridisegnaTutto(sc, sabbia.width, sabbia.height, true); disegnaSassi();
    }

    /* ---------- suono: un fruscio leggero che segue il gesto ---------- */
    let ac = null, filtro = null, volume = null;
    function audio() {
      if (!d.suono) return;
      if (!ac) {
        const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
        ac = new C(); const len = ac.sampleRate * 2, buf = ac.createBuffer(1, len, ac.sampleRate), dd = buf.getChannelData(0); for (let i = 0; i < len; i++) dd[i] = Math.random() * 2 - 1;
        const s = ac.createBufferSource(); s.buffer = buf; s.loop = true; filtro = ac.createBiquadFilter(); filtro.type = 'bandpass'; filtro.frequency.value = 1700; filtro.Q.value = .6;
        volume = ac.createGain(); volume.gain.value = 0; s.connect(filtro); filtro.connect(volume); volume.connect(ac.destination); s.start();
      }
      if (ac.state === 'suspended') ac.resume();
    }
    const suonaVel = v => { if (!ac || !volume) return; const t = ac.currentTime; volume.gain.setTargetAtTime(d.suono ? Math.min(.14, v * .11) : 0, t, .05); filtro.frequency.setTargetAtTime(1200 + Math.min(1600, v * 900), t, .08); };
    inPulizia(() => { vivo = false; if (ro) ro.disconnect(); try { if (ac) ac.close(); } catch (e) { /* ignora */ } });

    /* ---------- gesti ---------- */
    let modo = null, corrente = null, ultimo = null, sx = 0, sy = 0, sl = 0, tUlt = 0;
    const pos = e => { const r = sabbia.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
    box.addEventListener('pointerdown', e => {
      const [x, y] = pos(e); try { box.setPointerCapture(e.pointerId); } catch (er) { /* ignora */ }
      const i = sassoSotto(x, y);
      if (i >= 0) { modo = 'sasso'; sx = i; sl = x - d.sassi[i].x * W; sy = y - d.sassi[i].y * H; d.sassi.push(d.sassi.splice(i, 1)[0]); sx = d.sassi.length - 1; disegnaSassi(); return; }
      modo = 'rastrello'; audio(); corrente = { n: d.dita, pts: [[x / W, y / H]], nn: null }; tratti.push(corrente); ultimo = [x, y]; tUlt = performance.now();
    });
    box.addEventListener('pointermove', e => {
      if (!modo) return; const [x, y] = pos(e);
      if (modo === 'sasso') { const s = d.sassi[sx]; s.x = lim((x - sl) / W, .05, .95); s.y = lim((y - sy) / H, .04, .96); disegnaSassi(); return; }
      const dist = Math.hypot(x - ultimo[0], y - ultimo[1]); if (dist < 3) return;
      const t = performance.now(), v = dist / Math.max(8, t - tUlt); tUlt = t; suonaVel(v);
      corrente.pts.push([x / W, y / H]); sc.setTransform(dpr, 0, 0, dpr, 0, 0); giocaTratto(sc, W, H, corrente, corrente.pts.length - 1); ultimo = [x, y]; punti++;
    });
    const fine = () => {
      if (modo === 'sasso') salva(); else if (modo === 'rastrello') { suonaVel(0); if (corrente && corrente.pts.length < 2) tratti.pop(); if (punti > 9000) { while (tratti.length > 8 && punti > 6000) punti -= tratti.shift().pts.length; sc.setTransform(1, 0, 0, 1, 0, 0); ridisegnaTutto(sc, sabbia.width, sabbia.height, true); } }
      modo = null; corrente = null;
    };
    box.addEventListener('pointerup', fine); box.addEventListener('pointercancel', fine);

    /* ---------- comandi ---------- */
    const btn = (t, f, cls = 'bottone secondario') => { const b = el('button', { class: cls, type: 'button', testo: t }); b.addEventListener('click', f); return b; };
    const dita = el('div', { class: 'cu-chips', style: 'justify-content:center' });
    function disegnaDita() { dita.replaceChildren(...[[1, '1 punta'], [3, 'Sottile'], [5, 'Medio'], [7, 'Largo']].map(([n, t]) => { const b = el('button', { class: 'cu-chip', type: 'button', 'aria-pressed': d.dita === n ? 'true' : 'false', testo: t }); b.addEventListener('click', () => { d.dita = n; salva(); disegnaDita(); }); return b; })); }
    function onde() {
      d.sassi.forEach(s => [1.45, 1.85, 2.25].forEach(k => {
        const pts = []; for (let i = 0; i <= 72; i++) { const a = i / 72 * 2 * Math.PI; pts.push([s.x + Math.cos(a) * s.r * k, s.y + Math.sin(a) * s.r * k * .78 * (W / H)]); }
        const t = { n: 1, pts, nn: null }; tratti.push(t); sc.setTransform(dpr, 0, 0, dpr, 0, 0); giocaTratto(sc, W, H, t, 1); punti += pts.length;
      }));
    }
    const bSuono = btn(d.suono ? '🔊 Suono' : '🔇 Suono', () => { d.suono = !d.suono; bSuono.textContent = d.suono ? '🔊 Suono' : '🔇 Suono'; if (d.suono) audio(); else suonaVel(0); salva(); });
    const azioni = el('div', { class: 'cs-riga-az', style: 'justify-content:center' },
      btn('🧹 Liscia la sabbia', () => { tratti.length = 0; punti = 0; sc.setTransform(1, 0, 0, 1, 0, 0); sc.drawImage(base, 0, 0, sabbia.width, sabbia.height); }),
      btn('〰️ Onde intorno ai sassi', onde),
      btn('🪨 Aggiungi un sasso', () => { if (d.sassi.length >= 7) return; d.sassi.push({ x: .2 + Math.random() * .6, y: .15 + Math.random() * .7, r: .05 + Math.random() * .06, f: Math.random() * 6 }); salva(); disegnaSassi(); }),
      btn('Togli un sasso', () => { if (d.sassi.length > 1) { d.sassi.pop(); salva(); disegnaSassi(); } }), bSuono);

    /* ---------- salva come sfondo: il giardino in un vassoio di legno, nello schermo dell'iPhone ---------- */
    function salvaSfondo() {
      const SW = 1170, SH = 2532, c = document.createElement('canvas'); c.width = SW; c.height = SH; const x = c.getContext('2d');
      const g = x.createLinearGradient(0, 0, SW, SH); g.addColorStop(0, '#2b2018'); g.addColorStop(1, '#130e0a'); x.fillStyle = g; x.fillRect(0, 0, SW, SH);
      const tw = SW * .88, th = tw / AR, tx = (SW - tw) / 2, ty = (SH - th) / 2 + SH * .03, cor = 40;
      const rr = (px, py, pw, ph, r) => { x.beginPath(); x.moveTo(px + r, py); x.arcTo(px + pw, py, px + pw, py + ph, r); x.arcTo(px + pw, py + ph, px, py + ph, r); x.arcTo(px, py + ph, px, py, r); x.arcTo(px, py, px + pw, py, r); x.closePath(); };
      x.save(); x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 50; x.shadowOffsetY = 20; rr(tx - 26, ty - 26, tw + 52, th + 52, cor + 20); x.fillStyle = '#5a3f27'; x.fill(); x.restore();
      rr(tx - 26, ty - 26, tw + 52, th + 52, cor + 20); const lg = x.createLinearGradient(tx, ty, tx + tw, ty + th); lg.addColorStop(0, '#7a5736'); lg.addColorStop(1, '#4a3320'); x.fillStyle = lg; x.fill();
      x.save(); rr(tx, ty, tw, th, cor); x.clip();
      const bw = Math.round(tw), bh = Math.round(th), sub = document.createElement('canvas'); sub.width = bw; sub.height = bh; const s2 = sub.getContext('2d');
      s2.drawImage(creaBase(bw, bh), 0, 0); for (const t of tratti) { const cp = { n: t.n, pts: t.pts, nn: null }; giocaTratto(s2, bw, bh, cp, 1); } d.sassi.forEach(s => sasso(s2, bw, bh, s));
      x.drawImage(sub, tx, ty); const ins = x.createLinearGradient(0, ty, 0, ty + 60); ins.addColorStop(0, 'rgba(0,0,0,.35)'); ins.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = ins; x.fillRect(tx, ty, tw, 60); x.restore();
      const g2 = x.createLinearGradient(0, 0, 0, SH * .2); g2.addColorStop(0, 'rgba(0,0,0,.55)'); g2.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g2; x.fillRect(0, 0, SW, SH * .2);
      c.toBlob(async blob => {
        if (!blob) return; const file = new File([blob], 'giardino-zen.png', { type: 'image/png' });
        try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'Giardino zen' }); return; } } catch (err) { if (err && err.name === 'AbortError') return; }
        uscita.replaceChildren(el('img', { src: URL.createObjectURL(blob), alt: 'Il tuo giardino zen', style: 'max-width:60%;border-radius:10px;border:2px solid var(--oro)' }), el('p', { class: 'gioco-info', testo: 'Tieni premuto sull\'immagine e scegli «Aggiungi a Foto», poi imposta come sfondo.' }));
      }, 'image/png');
    }

    radice.append(info, box, el('p', { class: 'cs-n zn-nota', testo: 'Rastrellare lentamente, respirando piano, aiuta a staccare.' }), el('p', { class: 'mp-h', testo: 'Rastrello' }), dita, azioni, el('div', { class: 'cs-riga-az', style: 'justify-content:center' }, btn('📱 Salva come sfondo', salvaSfondo, 'bottone')), uscita);
    disegnaDita(); dimensiona();
    if (window.ResizeObserver) { ro = new ResizeObserver(() => { if (vivo) dimensiona(); }); ro.observe(box); }
    return radice;
  }

  /* ----------------------------------------------------------------- BOUQUET IN ASCII */
  // Una cartolina animata fatta di caratteri: un mazzo di fiori che ondeggia piano, con petali che cadono e piccoli luccichii.
  function bouquet(cfg) {
    const CH = 'calendario-avvento:bouquet:' + (cfg.id || 'bouquet');
    const PALETTE = { colori: 'Colori', oro: 'Oro', rosa: 'Rosa' };
    let o = { tavolozza: 'colori', seme: 3 };
    try { const r = JSON.parse(localStorage.getItem(CH) || 'null'); if (r) o = { tavolozza: PALETTE[r.tavolozza] ? r.tavolozza : 'colori', seme: Math.floor(Number(r.seme)) || 3 }; } catch (e) { /* ignora */ }
    const salva = () => { try { localStorage.setItem(CH, JSON.stringify(o)); } catch (e) { /* ignora */ } };
    const lim = (x, a, b) => Math.max(a, Math.min(b, x));
    const FONT = '"SF Mono", Menlo, Consolas, "Courier New", monospace', BG = '#0d1210';
    const radice = el('div', { class: 'bq' });
    const info = el('p', { class: 'gioco-info', testo: cfg.suggerimento || 'Un mazzo di fiori fatto di lettere. Toccalo per far cadere dei petali.' });
    const tela = el('canvas', { class: 'bq-tela', 'aria-label': 'Un mazzo di fiori animato, fatto di caratteri' }), ctx = tela.getContext('2d');
    const box = el('div', { class: 'bq-box' }, tela);
    const uscita = el('div', { style: 'text-align:center;margin-top:10px' });
    const AR = .68; let W = 330, H = 485, dpr = 1, raf = 0, vivo = true, ro = null, t0 = performance.now(), ultimo = 0, t = 0, petali = [], lampi = [];

    /* ---------- composizione (coordinate normalizzate 0..1; R in frazioni della larghezza) ---------- */
    const MIX = { colori: ['#ff5d73', '#ff9bb3', '#ffe27a', '#f4f1e6', '#b79bff', '#ff8a4d'], oro: ['#e8c067', '#f3d58a', '#d9a94a'], rosa: ['#ff7a9c', '#ffb3c7', '#ff5d85', '#ffd1dc'] };
    function composizione() {
      let sd = o.seme | 0; const rnd = () => { sd = (sd + 0x6D2B79F5) | 0; let x = Math.imul(sd ^ (sd >>> 15), 1 | sd); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
      const pal = MIX[o.tavolozza], tipi = ['rosa', 'margherita', 'giglio', 'rosa', 'margherita'];
      const posti = [[.30, .33, .095], [.50, .24, .10], [.70, .33, .095], [.38, .43, .115], [.62, .43, .115], [.50, .49, .12], [.22, .46, .06], [.78, .46, .06], [.45, .36, .065]];
      return posti.map(([u, v, R], i) => ({ u, v, R: R * 1.12, tipo: i >= 6 ? 'bocciolo' : tipi[Math.floor(rnd() * tipi.length)], col: pal[Math.floor(rnd() * pal.length)], fase: rnd() * 6.28 }));
    }
    let fiori = composizione();
    const filler = []; { let sd = 99; const rn = () => { sd = (sd * 1664525 + 1013904223) | 0; return (sd >>> 0) / 4294967296; }; for (let i = 0; i < 46; i++) { const a = rn() * Math.PI * 2, r = .30 + rn() * .12; filler.push({ u: .5 + Math.cos(a) * r, v: .40 + Math.sin(a) * r * .72, f: rn() * 6 }); } }

    /* ---------- disegno su griglia di caratteri ---------- */
    const mix = (h, k) => { const n = parseInt(h.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255, f = c => Math.round(c + (255 - c) * k); return `rgb(${f(r)},${f(g)},${f(b)})`; };
    function scena(c, w, h, cols, rows, tt, soloFermo) {
      const cw = w / cols, ch = h / rows; c.fillStyle = BG; c.fillRect(0, 0, w, h);
      const car = new Array(cols * rows).fill(null);
      const put = (q, r, k, col, a = 1) => { q = Math.round(q); r = Math.round(r); if (q >= 0 && q < cols && r >= 0 && r < rows) car[r * cols + q] = [k, col, a]; };
      const sw = soloFermo ? 0 : 1, G = [cols * .5, rows * .70];
      // carta del mazzo
      for (let r = Math.round(G[1]); r < rows - 1; r++) {
        const m = (r - G[1]) * .62 + 1, ex = (r - G[1]) / (rows - G[1]);
        for (let q = Math.floor(G[0] - m); q <= Math.ceil(G[0] + m); q++) { const dentro = Math.abs(q - G[0]) <= m; if (!dentro) continue; const bordo = Math.abs(Math.abs(q - G[0]) - m) < 1; put(q, r, bordo ? (q < G[0] ? '/' : '\\') : ((q + r) % 2 ? ':' : '.'), ex > .5 ? '#c9a36b' : '#d8b57c', bordo ? 1 : .85); }
      }
      const rb = Math.round(G[1]) + 3; for (let q = Math.round(G[0]) - 4; q <= Math.round(G[0]) + 4; q++) put(q, rb, '=', '#e0475b'); put(G[0] - 1, rb - 1, '(', '#e0475b'); put(G[0] + 1, rb - 1, ')', '#e0475b'); put(G[0], rb, '@', '#ff7a8c'); put(G[0] - 2, rb + 1, '/', '#e0475b'); put(G[0] + 2, rb + 1, '\\', '#e0475b');
      // gambi e foglie
      const pos = fiori.map(f => ({ ...f, x: f.u * cols + Math.sin(tt * .7 + f.fase) * 1.1 * sw, y: f.v * rows + Math.cos(tt * .5 + f.fase) * .35 * sw }));
      pos.forEach((f, i) => {
        const x0 = f.x, y0 = f.y + f.R * cols * .45, x1 = G[0] + (f.u - .5) * 3, y1 = G[1], n = Math.max(2, Math.round(Math.abs(y1 - y0)));
        for (let s = 0; s <= n; s++) { const k = s / n, x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k, pend = (x1 - x0) / ((y1 - y0) || 1) / 2, k2 = Math.abs(pend) < .25 ? '|' : pend > 0 ? '\\' : '/'; put(x, y, k2, '#3fae5a', .95); if (s === Math.floor(n * .45) && i % 2 === 0) put(x + (x1 > x0 ? 1 : -1), y, x1 > x0 ? ')' : '(', '#58c873'); if (s === Math.floor(n * .65) && i % 2) put(x + (x1 > x0 ? -1 : 1), y, x1 > x0 ? '(' : ')', '#58c873'); }
      });
      // fiorellini di riempimento
      filler.forEach((p, i) => { const x = p.u * cols + Math.sin(tt * .9 + p.f) * .6 * sw, y = p.v * rows; put(x, y, i % 3 ? 'o' : '.', i % 2 ? '#f4f1e6' : '#cfd8ff', .8); });
      // le teste dei fiori
      pos.forEach(f => {
        const R = f.R * cols * (1 + .03 * Math.sin(tt * 1.3 + f.fase) * sw), cx = f.x, cy = f.y, rot = (f.tipo === 'margherita' ? tt * .18 : f.tipo === 'rosa' ? tt * .22 : 0) * sw + f.fase;
        const c1 = f.col, c2 = mix(f.col, .45), oro = '#ffcf4a';
        for (let r = Math.floor(cy - R * .6); r <= Math.ceil(cy + R * .6); r++) for (let q = Math.floor(cx - R * 1.1); q <= Math.ceil(cx + R * 1.1); q++) {
          const dx = q + .5 - cx, dy = (r + .5 - cy) * 2, rr = Math.hypot(dx, dy), a = Math.atan2(dy, dx) + rot; if (rr > R * 1.05) continue;
          if (f.tipo === 'margherita') { const b = R * (.55 + .45 * Math.pow(Math.abs(Math.cos(4.5 * a)), .7)); if (rr < R * .27) put(q, r, '@', oro); else if (rr <= b) put(q, r, rr / b > .72 ? 'o' : '0', rr / b > .72 ? c2 : c1); }
          else if (f.tipo === 'rosa') { const b = R * (.92 + .08 * Math.sin(5 * a)); if (rr <= b) { const s = (Math.log(rr / R + .1) * 3.1 + a / (2 * Math.PI) * 2.2) % 1, u = s < 0 ? s + 1 : s; put(q, r, u < .25 ? '@' : u < .5 ? '%' : u < .75 ? '*' : '+', u < .5 ? c1 : c2); } }
          else if (f.tipo === 'giglio') { const b = R * (.28 + .72 * Math.pow(Math.abs(Math.cos(2.5 * a)), 1.5)); if (rr < R * .17) put(q, r, '*', oro); else if (rr <= b) put(q, r, rr / b > .8 ? '+' : rr / b > .45 ? '#' : '%', rr / b > .8 ? c2 : c1); }
          else { if (rr <= R * .9) put(q, r, rr < R * .4 ? 'O' : 'o', rr < R * .4 ? c1 : c2); }
        }
      });
      // petali che cadono e luccichii
      if (!soloFermo) { petali.forEach(p => put(p.x * cols, p.y * rows, p.k, p.c, .9)); lampi.forEach(l => { const a = Math.max(0, Math.sin((tt - l.t0) * 3)); if (a > .05) put(l.u * cols, l.v * rows, a > .6 ? '+' : '.', '#fff6d8', a); }); }
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `bold ${ch * .86}px ${FONT}`;
      const tinta = { colori: null, oro: ['#e8c067', '#f3d58a'], rosa: ['#ff7a9c', '#ffb3c7'] }[o.tavolozza];
      for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) { const v = car[r * cols + q]; if (!v) continue; let col = v[1]; if (tinta && col.startsWith('#3f') || tinta && col === '#58c873') col = tinta[0]; c.globalAlpha = v[2]; c.fillStyle = col; c.fillText(v[0], (q + .5) * cw, (r + .5) * ch); }
      c.globalAlpha = 1;
      if (cfg.dedica) { c.font = `italic ${Math.round(ch * 1.7)}px Georgia, serif`; c.fillStyle = '#fff6d8'; c.shadowColor = 'rgba(0,0,0,.7)'; c.shadowBlur = 6; c.fillText(String(cfg.dedica), w / 2, h * .94); c.shadowBlur = 0; }
    }

    /* ---------- animazione ---------- */
    function misure() {
      const w = Math.max(240, Math.floor(box.clientWidth || 330)); W = w; H = Math.round(W / AR); dpr = Math.min(window.devicePixelRatio || 1, 2);
      tela.width = Math.round(W * dpr); tela.height = Math.round(H * dpr); tela.style.width = W + 'px'; tela.style.height = H + 'px';
    }
    const COLS = () => Math.round(lim(W / 6, 48, 72)), ROWS = () => Math.round(H / (W / COLS() * 2));
    function fotogramma(now) {
      if (!vivo) return; raf = requestAnimationFrame(fotogramma);
      if (now - ultimo < 50) return; const dt = Math.min(.1, (now - ultimo) / 1000); ultimo = now; t = (now - t0) / 1000;
      if (Math.random() < .03 && petali.length < 16) { const f = fiori[Math.floor(Math.random() * 6)]; petali.push({ x: f.u + (Math.random() - .5) * f.R, y: f.v, vy: .05 + Math.random() * .05, vx: (Math.random() - .5) * .04, ph: Math.random() * 6, k: Math.random() < .5 ? '~' : ',', c: mix(f.col, .15) }); }
      petali.forEach(p => { p.y += p.vy * dt * 2.2; p.x += (p.vx + Math.sin(t * 1.5 + p.ph) * .03) * dt * 2.2; }); petali = petali.filter(p => p.y < .96);
      if (Math.random() < .08 && lampi.length < 9) lampi.push({ u: .2 + Math.random() * .6, v: .12 + Math.random() * .5, t0: t }); lampi = lampi.filter(l => t - l.t0 < 1.05);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); scena(ctx, W, H, COLS(), ROWS(), t, false);
    }
    box.addEventListener('pointerdown', () => { for (let i = 0; i < 9; i++) { const f = fiori[Math.floor(Math.random() * 6)]; petali.push({ x: f.u + (Math.random() - .5) * f.R * 1.4, y: f.v + .02, vy: .08 + Math.random() * .08, vx: (Math.random() - .5) * .08, ph: Math.random() * 6, k: Math.random() < .5 ? '~' : ',', c: mix(f.col, .2) }); } });

    /* ---------- comandi ---------- */
    const btn = (tx, f, cls = 'bottone secondario') => { const b = el('button', { class: cls, type: 'button', testo: tx }); b.addEventListener('click', f); return b; };
    const tavolozza = el('div', { class: 'cu-chips', style: 'justify-content:center' });
    function disegnaTavolozza() { tavolozza.replaceChildren(...Object.entries(PALETTE).map(([k, v]) => { const b = el('button', { class: 'cu-chip', type: 'button', 'aria-pressed': o.tavolozza === k ? 'true' : 'false', testo: v }); b.addEventListener('click', () => { o.tavolozza = k; fiori = composizione(); salva(); disegnaTavolozza(); }); return b; })); }
    function salvaSfondo() {
      const SW = 1170, SH = 2532, cols = 58, rows = Math.round(SH / (SW / cols * 2)), c = document.createElement('canvas'); c.width = SW; c.height = SH;
      const vecchi = fiori; scena(c.getContext('2d'), SW, SH, cols, rows, t, false);
      const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, SH * .2); g.addColorStop(0, 'rgba(0,0,0,.7)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, SW, SH * .2); fiori = vecchi;
      c.toBlob(async blob => {
        if (!blob) return; const file = new File([blob], 'bouquet-sfondo.png', { type: 'image/png' });
        try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'Bouquet' }); return; } } catch (err) { if (err && err.name === 'AbortError') return; }
        uscita.replaceChildren(el('img', { src: URL.createObjectURL(blob), alt: 'Il bouquet', style: 'max-width:60%;border-radius:10px;border:2px solid var(--oro)' }), el('p', { class: 'gioco-info', testo: 'Tieni premuto sull\'immagine e scegli «Aggiungi a Foto», poi imposta come sfondo.' }));
      }, 'image/png');
    }
    radice.append(info, box, el('p', { class: 'mp-h', testo: 'Colori' }), tavolozza,
      el('div', { class: 'cs-riga-az', style: 'justify-content:center' }, btn('🎲 Cambia i fiori', () => { o.seme = Math.floor(Math.random() * 1e6) + 1; fiori = composizione(); salva(); }), btn('📱 Salva come sfondo', salvaSfondo, 'bottone')), uscita);
    disegnaTavolozza(); misure();
    if (window.ResizeObserver) { ro = new ResizeObserver(() => { if (vivo) misure(); }); ro.observe(box); }
    raf = requestAnimationFrame(fotogramma);
    inPulizia(() => { vivo = false; cancelAnimationFrame(raf); if (ro) ro.disconnect(); });
    return radice;
  }

  /* ----------------------------------------------------------------- CAMINO */
  // Camino acceso in ASCII art colorata su fondo nero: il fuoco è una vera simulazione (fiamme che ondeggiano),
  // ogni tanto "scoppietta" lanciando scintille. Tieni premuto per ravvivarlo. Il bottone attiva il crepitio (audio).
  function camino(cfg) {
    const COLS = 45, ROWS = 44, CX = 22;
    const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, "Courier New", monospace';
    let seme = 4242;
    const rnd = () => { seme |= 0; seme = seme + 0x6D2B79F5 | 0; let t = Math.imul(seme ^ seme >>> 15, 1 | seme); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const scegli = a => a[Math.floor(rnd() * a.length)];
    const scura = (c, k) => c.map(v => Math.min(255, Math.round(v * k)));
    const mixa = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
    const rgb = c => `rgb(${c[0]},${c[1]},${c[2]})`;
    const lim = (v, a, b) => Math.max(a, Math.min(b, v));

    /* ---------- scena statica ---------- */
    const celle = new Map();
    const put = (r, c, ch, col) => { if (r < 0 || r >= ROWS || c < 0 || c >= COLS || ch === ' ') return; celle.set(r * COLS + c, { r, c, ch, col }); };
    // muro di mattoni
    for (let r = 0; r <= 34; r++) for (let c = 0; c < COLS; c++) put(r, c, (c + (r % 2) * 2) % 4 === 0 ? '|' : '_', scura([118, 76, 62], .55 + rnd() * .5));
    // mensola (rr. 6-7)
    for (let c = CX - 20; c <= CX + 20; c++) { put(6, c, '=', scura([170, 114, 62], .85 + rnd() * .3)); put(7, c, scegli(['#', '%', '#']), scura([122, 80, 42], .85 + rnd() * .3)); }
    // architrave e montanti di pietra
    for (let c = CX - 15; c <= CX + 15; c++) { put(8, c, '=', scura([122, 120, 130], .9 + rnd() * .2)); put(9, c, scegli(['#', '%', '@', '#']), scura([100, 98, 108], .8 + rnd() * .35)); }
    for (let r = 10; r <= 31; r++) for (const c of [CX - 14, CX - 13, CX + 13, CX + 14]) put(r, c, Math.abs(c - CX) === 13 ? scegli(['|', '#']) : scegli(['#', '%', '@']), scura([104, 102, 112], .75 + rnd() * .4));
    // interno del focolare: mattoni refrattari scuri
    for (let r = 10; r <= 31; r++) for (let c = CX - 12; c <= CX + 12; c++) put(r, c, (c + (r % 2) * 2) % 4 === 0 ? '|' : '_', scura([90, 50, 38], .5 + rnd() * .35));
    // focolare in pietra e pavimento
    for (let c = CX - 18; c <= CX + 18; c++) { put(32, c, '_', scura([160, 156, 166], .85 + rnd() * .25)); put(33, c, (c - CX) % 6 === 0 ? '|' : '#', scura([108, 105, 115], .8 + rnd() * .3)); }
    for (let r = 34; r < ROWS; r++) for (let c = 0; c < COLS; c++) put(r, c, (c * 7 + r * 5) % 23 === 0 ? '|' : r % 2 ? '-' : '=', scura([98, 62, 36], .6 + rnd() * .5));
    // tappeto
    for (let r = 36; r <= 42; r++) for (let c = CX - 14; c <= CX + 14; c++) {
      const bordo = r === 36 || r === 42 || c === CX - 14 || c === CX + 14, k = (r + c) % 4;
      put(r, c, bordo ? '~' : k === 0 ? '+' : k === 2 ? 'x' : '#', bordo ? [235, 190, 90] : k === 0 ? [240, 200, 100] : scura([176, 36, 48], .8 + rnd() * .3));
    }
    // ghirlanda sulla mensola (con luci dinamiche)
    const LUCI = [[255, 226, 110], [255, 90, 90], [100, 225, 255], [255, 120, 225], [255, 255, 255]];
    const luci = [];
    for (let c = CX - 16; c <= CX + 16; c++) {
      const r = 4 + Math.round(1.3 * Math.abs(Math.sin((c - (CX - 16)) / 32 * Math.PI * 3)));
      if ((c - CX) % 4 === 0) luci.push({ r, c, ch: '*', col: scegli(LUCI), ph: rnd() * 6.283 });
      else put(r, c, (c - CX) % 5 === 2 ? 'o' : scegli(['"', '^', '&', '*']), (c - CX) % 5 === 2 ? [225, 40, 55] : scura([34, 128, 54], .65 + rnd() * .5));
    }
    // candele sulla mensola
    const candele = [];
    for (const c of [CX - 19, CX + 19]) { put(4, c, '|', [240, 230, 200]); put(5, c, '|', [225, 212, 180]); candele.push({ r: 3, c, ph: rnd() * 6.283 }); }
    // calze appese
    const calza = (c0, corpo, bordo) => ['|##| ', '|@@| ', '|@@| ', '\\@@@_', ' \\@@)'].forEach((riga, i) => [...riga].forEach((ch, j) => put(8 + i, c0 + j, ch, i === 0 ? bordo : corpo)));
    calza(CX - 21, [210, 40, 55], [245, 245, 245]);
    calza(CX + 17, [40, 150, 80], [255, 215, 100]);

    /* ---------- tronchi (dinamici: si scaldano col fuoco) ---------- */
    const tronchi = [];
    const tronco = (r, w) => {
      const c0 = CX - (w - 1) / 2;
      for (let j = 0; j < w; j++) {
        const sopra = j === 0 || j === w - 1 ? ' ' : j === 1 || j === w - 2 ? '.' : '=';
        if (sopra !== ' ') tronchi.push({ r, c: c0 + j, ch: sopra, testa: false });
        const testa = j < 3 || j >= w - 3, ch = j === 0 || j === w - 3 ? '(' : j === 1 || j === w - 2 ? '@' : j === 2 || j === w - 1 ? ')' : scegli(['#', '%', ':']);
        tronchi.push({ r: r + 1, c: c0 + j, ch, testa });
      }
    };
    tronco(28, 19); tronco(30, 25);

    /* ---------- fuoco: simulazione del calore ---------- */
    const FW = 23, FH = 18, FC0 = CX - 11, FR0 = 12;
    const calore = new Float32Array(FW * FH);
    const COL_F = h => h < .25 ? mixa([95, 8, 4], [190, 35, 8], h / .25) : h < .5 ? mixa([190, 35, 8], [255, 115, 12], (h - .25) / .25) : h < .75 ? mixa([255, 115, 12], [255, 205, 55], (h - .5) / .25) : mixa([255, 205, 55], [255, 248, 210], (h - .75) / .25);
    const CH_F = ['.', ',', ':', ';', '*', 'x', '%', '#', '@', '@'];

    /* ---------- disegno ---------- */
    const cv = el('canvas', { class: 'camino-canvas' });
    const ctx = cv.getContext('2d');
    const box = el('div', { class: 'camino-box' }, cv);
    let dpr = 1, Wc = 0, Hc = 0, cw = 0, chh = 0, fs = 0, statA = null, statB = null;
    let g = 0, tiene = false, vivo = true, raf = 0, ultimo = 0, tt = 0, ro = null, tFuoco = 0, pop = 0, proxPop = 1.2;
    const scintille = [];
    const px = c => (c + .5) * cw, py = r => (r + .5) * chh;
    const luce = (r, c) => Math.exp(-(Math.pow(c - CX, 2) + Math.pow((r - 25) * 1.87, 2)) / (17 * 17));   // quanto è illuminata una cella dal fuoco

    function preparaStatico(acceso) {
      const c = document.createElement('canvas'); c.width = Math.round(Wc * dpr); c.height = Math.round(Hc * dpr);
      const x = c.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0);
      x.font = `bold ${fs}px ${MONO}`; x.textAlign = 'center'; x.textBaseline = 'middle';
      for (const o of celle.values()) {
        let col;
        if (acceso) { const f = luce(o.r, o.c); col = [Math.min(255, o.col[0] * (.4 + 2.1 * f) + 70 * f), Math.min(255, o.col[1] * (.3 + 1.3 * f) + 26 * f), Math.min(255, o.col[2] * (.2 + .7 * f))]; }
        else col = scura(o.col, .3);
        x.fillStyle = rgb(col); x.fillText(o.ch, px(o.c), py(o.r));
      }
      return c;
    }
    function layout() {
      const W = box.clientWidth; if (!W) return false;
      dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      const pr = document.createElement('canvas').getContext('2d'); pr.font = `100px ${MONO}`;
      const rapporto = (pr.measureText('M').width / 100) || .6;
      cw = W / COLS; fs = cw / rapporto; chh = fs * 1.12; Wc = W; Hc = Math.round(chh * ROWS);
      cv.width = Math.round(Wc * dpr); cv.height = Math.round(Hc * dpr); cv.style.height = Hc + 'px';
      statA = preparaStatico(false); statB = preparaStatico(true);
      return true;
    }
    function scrivi(ch, x, y, col, alpha, scala, bagliore) {
      ctx.globalAlpha = alpha; ctx.fillStyle = rgb(col);
      ctx.font = `bold ${(fs * scala).toFixed(1)}px ${MONO}`;
      if (bagliore) { ctx.shadowColor = rgb(col); ctx.shadowBlur = bagliore * dpr; }
      ctx.fillText(ch, x, y);
      if (bagliore) ctx.shadowBlur = 0;
    }

    /* ---------- audio (si attiva col bottone: sul telefono serve un tocco) ---------- */
    let ac = null, suono = false, rumore = null, mast = null, rombo = null;
    function avviaAudio() {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
      if (!ac) {
        ac = new AC(); mast = ac.createGain(); mast.gain.value = .9; mast.connect(ac.destination);
        const n = ac.sampleRate * 2, buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
        for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
        rumore = buf;
        const s = ac.createBufferSource(); s.buffer = rumore; s.loop = true;
        const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 520;
        rombo = ac.createGain(); rombo.gain.value = 0;
        s.connect(lp); lp.connect(rombo); rombo.connect(mast); s.start();
      }
      ac.resume(); return true;
    }
    function tic(forza, grosso) {
      if (!suono || !ac) return;
      const dur = grosso ? .05 + Math.random() * .08 : .008 + Math.random() * .03, t0 = ac.currentTime;
      const s = ac.createBufferSource(); s.buffer = rumore;
      const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1100 + Math.random() * 4800; f.Q.value = 1.2 + Math.random() * 2;
      const gn = ac.createGain();
      gn.gain.setValueAtTime(0, t0); gn.gain.linearRampToValueAtTime(forza, t0 + .002); gn.gain.exponentialRampToValueAtTime(.001, t0 + dur);
      s.connect(f); f.connect(gn); gn.connect(mast); s.start(t0, Math.random() * 1.5, dur + .02);
    }

    /* ---------- fuoco e scintille ---------- */
    function passoFuoco() {
      const c = (FW - 1) / 2;
      for (let x = 0; x < FW; x++) {
        const d = (x - c) / c;
        calore[(FH - 1) * FW + x] = lim((.82 + .18 * g) * (1 - .42 * d * d) * (.78 + .44 * Math.random()) + pop * .25, 0, 1);
      }
      for (let y = 0; y < FH - 1; y++) for (let x = 0; x < FW; x++) {
        const xl = Math.max(0, x - 1), xr = Math.min(FW - 1, x + 1), y2 = Math.min(FH - 1, y + 2);
        const v = (calore[(y + 1) * FW + xl] + calore[(y + 1) * FW + x] + calore[(y + 1) * FW + xr] + calore[y2 * FW + x]) / 4;
        const d = (x - c) / c, raffredda = (.112 - .035 * g) * (1 + 1.6 * d * d) * (.55 + .9 * Math.random());
        calore[y * FW + x] = Math.max(0, v * (1 - raffredda) - .004);
      }
    }
    function scoppio() {
      pop = 1;
      const n = Math.round(5 + 6 * g + Math.random() * 4), cx = px(FC0 + FW / 2 + (Math.random() - .5) * 10), cy = py(FR0 + FH - 5 - Math.random() * 4);
      for (let i = 0; i < n; i++) scintille.push({ x: cx + (Math.random() - .5) * 20, y: cy, vx: (Math.random() - .5) * 70, vy: -(40 + Math.random() * 120) * (1 + .5 * g), vita: .7 + Math.random() * .9, max: 1.6, ch: scegli(['*', '.', '*', '`', '+']), ph: Math.random() * 6.283 });
      // un colpo di calore dove "scoppia"
      const fx = Math.floor((cx / cw) - FC0), fy = Math.floor(cy / chh) - FR0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const yy = fy + dy, xx = fx + dx; if (yy >= 0 && yy < FH && xx >= 0 && xx < FW) calore[yy * FW + xx] = 1; }
      tic(.28 + Math.random() * .2, true); if (Math.random() < .6) setTimeout(() => tic(.12 + Math.random() * .12, true), 40 + Math.random() * 90);
    }

    function frame(now) {
      if (!vivo) return;
      const dt = Math.min(.05, Math.max(0, (now - ultimo) / 1000)); ultimo = now; tt += dt;
      g += ((tiene ? 1 : 0) - g) * (1 - Math.exp(-dt * (tiene ? 3 : 1.6)));
      pop *= Math.exp(-dt * 6);
      tFuoco += dt; while (tFuoco > 1 / 24) { tFuoco -= 1 / 24; passoFuoco(); }
      proxPop -= dt; if (proxPop <= 0) { scoppio(); proxPop = (.9 + Math.random() * 2.3) * (1 - .8 * g) + .1; }
      if (suono && ac) {
        if (Math.random() < (9 + 32 * g) * dt) tic(.03 + Math.random() * .07, false);
        rombo.gain.setTargetAtTime(.05 + .1 * g + .04 * pop, ac.currentTime, .12);
      }
      const f = lim(.5 + .25 * Math.sin(tt * 7.3) + .17 * Math.sin(tt * 12.9 + 1.3) + .1 * Math.sin(tt * 3.1), 0, 1);   // sfarfallio della luce

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, Wc, Hc);
      ctx.globalAlpha = 1; ctx.drawImage(statA, 0, 0, Wc, Hc);
      ctx.globalAlpha = lim(.28 + .4 * f + .3 * g + .3 * pop, 0, 1); ctx.drawImage(statB, 0, 0, Wc, Hc);
      ctx.globalAlpha = 1;
      const alone = ctx.createRadialGradient(px(CX), py(25), 0, px(CX), py(25), Wc * .85);
      alone.addColorStop(0, `rgba(255,120,30,${.12 + .14 * f + .18 * g + .2 * pop})`); alone.addColorStop(1, 'rgba(255,120,30,0)');
      ctx.fillStyle = alone; ctx.fillRect(0, 0, Wc, Hc);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';

      // fiamme
      for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) {
        const h = calore[y * FW + x]; if (h < .07) continue;
        scrivi(CH_F[Math.min(9, Math.floor(h * 10))], px(FC0 + x), py(FR0 + y), COL_F(h), 1, 1.04, h > .7 ? 8 : 0);
      }
      // tronchi: si scaldano col fuoco
      const caldo = lim(.25 + .35 * g + .3 * f + .3 * pop, 0, 1);
      for (const t of tronchi) {
        const col = t.testa ? mixa([205, 150, 90], [255, 150, 40], caldo) : mixa([112, 70, 36], [210, 95, 20], caldo * .55);
        scrivi(t.ch, px(t.c), py(t.r), col, 1, 1, t.testa ? 6 * caldo : 0);
      }
      // scintille (restano dentro il focolare)
      ctx.save(); ctx.beginPath(); ctx.rect(px(CX - 12) - cw / 2, py(10) - chh / 2, 25 * cw, 22 * chh); ctx.clip();
      for (let i = scintille.length - 1; i >= 0; i--) {
        const s = scintille[i]; s.vita -= dt; if (s.vita <= 0) { scintille.splice(i, 1); continue; }
        s.x += (s.vx + Math.sin(tt * 5 + s.ph) * 14) * dt; s.y += s.vy * dt; s.vy *= Math.exp(-dt * .7);
        const k = s.vita / s.max; scrivi(s.ch, s.x, s.y, mixa([255, 90, 20], [255, 230, 120], lim(k, 0, 1)), lim(k * 1.4, 0, 1), .85, 8);
      }
      ctx.restore();
      // candele e luci della ghirlanda
      for (const c of candele) scrivi(Math.random() < .5 ? '(' : ')', px(c.c), py(c.r), mixa([255, 150, 40], [255, 235, 140], Math.random()), .95, 1.1, 12);
      for (const l of luci) scrivi(l.ch, px(l.c), py(l.r), l.col, .45 + .4 * Math.sin(tt * 2.3 + l.ph) * Math.sin(tt * 2.3 + l.ph) + .15 * pop, 1, 6);
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    }

    /* ---------- tocco e bottone audio ---------- */
    const premi = e => { e.preventDefault(); tiene = true; try { cv.setPointerCapture(e.pointerId); } catch (err) { /* ignora */ } };
    const lascia = () => { tiene = false; };
    cv.addEventListener('pointerdown', premi); cv.addEventListener('pointerup', lascia); cv.addEventListener('pointercancel', lascia);
    cv.addEventListener('contextmenu', e => e.preventDefault());
    const bottone = el('button', { class: 'bottone secondario', type: 'button', testo: '🔊 Attiva il crepitio' });
    bottone.addEventListener('click', () => {
      if (!suono) { if (!avviaAudio()) { bottone.textContent = 'Audio non disponibile'; return; } suono = true; bottone.textContent = '🔇 Spegni il crepitio'; tic(.3, true); }
      else { suono = false; if (rombo) rombo.gain.setTargetAtTime(0, ac.currentTime, .05); bottone.textContent = '🔊 Attiva il crepitio'; }
    });
    inPulizia(() => { vivo = false; cancelAnimationFrame(raf); if (ro) ro.disconnect(); if (ac) { try { ac.close(); } catch (e) { /* ignora */ } } });

    for (let i = 0; i < FW * FH; i++) calore[i] = 0;
    for (let k = 0; k < 40; k++) passoFuoco();                  // parte già acceso
    function avvia() {
      if (!vivo) return;
      if (!layout()) { requestAnimationFrame(avvia); return; }
      if (window.ResizeObserver) { ro = new ResizeObserver(() => { if (box.clientWidth && Math.abs(box.clientWidth - Wc) > 1) layout(); }); ro.observe(box); }
      ultimo = performance.now(); raf = requestAnimationFrame(frame);
    }
    requestAnimationFrame(avvia);

    return el('div', {}, box, el('p', { class: 'gioco-info', testo: cfg.suggerimento || 'Tieni premuto per ravvivare il fuoco 🔥' }),
      el('div', { style: 'text-align:center' }, bottone), cfg.scritta ? el('p', { class: 'albero-scritta', testo: cfg.scritta }) : null);
  }

  return { el, mescola, festa, inPulizia, pulisci, riduciMovimento, giochi: { memory, gratta, fiocchi, tris, cuori, orda, albero, ascii, camino, estrazione, posti, tavolata, gattini, quizlui, lettera, regalo, casanuova, buoni2048, relax, biscotto, lanterne, cucina, mealprep, ritratto, zen, bouquet } };
})();
