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
  // Sopravvivenza a orde in stile "survivors": ti muovi col dito, spari da solo, raccogli exp,
  // a ogni livello scegli un potenziamento. Armi al massimo + il bonus giusto = evoluzione (combo!).
  function orda(cfg) {
    const GIOC = cfg.giocatore || '🎅', PROIE = cfg.proiettile || '❄️', BOSS = cfg.boss || '🐲';
    const NEM = Array.isArray(cfg.nemici) && cfg.nemici.length >= 4 ? cfg.nemici : ['👻', '🦇', '🧌', '👹'];
    const obiettivo = cfg.obiettivoSecondi || 0;               // facoltativo: dopo quanti secondi mostrare il "premio"
    const reg = registro('calendario-avvento:record:' + (cfg.idRecord || 'orda'));
    let record = reg.leggi();
    const H = 480;

    const ARMI = {
      palla: { nome: 'Palle di neve', icona: PROIE, desc: 'Spara da sola al nemico più vicino' },
      orbita: { nome: 'Stelle orbitanti', icona: '⭐', desc: 'Girano attorno a te e colpiscono chi si avvicina' },
      nova: { nome: "Onda d'amore", icona: '💞', desc: 'Un\'onda che respinge e colpisce tutti intorno' }
    };
    const BONUS = {
      potenza: { nome: 'Potenza', icona: '💪', desc: '+20% danno' },
      cadenza: { nome: 'Cadenza', icona: '⚡', desc: '+15% velocità di fuoco' },
      scarpe: { nome: 'Scarpe veloci', icona: '👟', desc: '+10% velocità' },
      calamita: { nome: 'Calamita', icona: '🧲', desc: 'Raccogli l\'exp da più lontano' },
      cuore: { nome: 'Cuore forte', icona: '❤️', desc: '+20 vita massima e curi 20' }
    };
    const EVOLUZIONI = [
      { id: 'palla', bonus: 'potenza', nome: 'Tormenta', icona: '🌨️', desc: 'Raffiche di neve in tutte le direzioni' },
      { id: 'orbita', bonus: 'cadenza', nome: 'Costellazione', icona: '🌟', desc: 'Più stelle, più larghe e più veloci' },
      { id: 'nova', bonus: 'cuore', nome: 'Supernova d\'amore', icona: '💥', desc: 'Onda enorme che in più ti cura' }
    ];
    const LIV_MAX = 5;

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
        const x = c.getContext('2d');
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
        t: 0, uccisioni: 0, liv: 1, xp: 0, xpNext: 4, pausa: false, over: false, orb: 0,
        p: { x: 0, y: 0, hp: 100, max: 100, inv: 0 },
        bonus: { potenza: 0, cadenza: 0, scarpe: 0, calamita: 0, cuore: 0 },
        armi: { palla: { liv: 1, t: 0, evo: false } },
        nem: [], proj: [], gemme: [], cuori: [], eff: [], stelle: [],
        spawnT: 1, prossimoBoss: 90, premioDato: false
      };
    }
    const danno = b => b * (1 + .2 * S.bonus.potenza);
    const cadenza = () => 1 + .15 * S.bonus.cadenza;
    const velocita = () => 150 * (1 + .1 * S.bonus.scarpe);
    const raggioCalamita = () => 55 + 35 * S.bonus.calamita;

    /* ---------- nemici ---------- */
    function tipoPerTempo() {
      const t = S.t, r = Math.random();
      if (t > 100 && r < .12) return 3;
      if (t > 50 && r < .3) return 2;
      if (t > 25 && r < .55) return 1;
      return 0;
    }
    function creaNemico(tipo, boss) {
      const t = S.t, scala = 1 + t / 120;
      const def = boss ? { e: BOSS, px: 72, hp: 110 * (1 + Math.floor(t / 90) * .8), v: 40, d: 22, xp: 25 }
        : [{ e: NEM[0], px: 30, hp: 3, v: 50, d: 6, xp: 1 },
           { e: NEM[1], px: 28, hp: 2, v: 88, d: 5, xp: 1 },
           { e: NEM[2], px: 40, hp: 14, v: 40, d: 11, xp: 3 },
           { e: NEM[3], px: 46, hp: 32, v: 46, d: 15, xp: 6 }][tipo];
      const ang = Math.random() * Math.PI * 2, dist = Math.hypot(W, H) / 2 + 30;
      S.nem.push({ ...def, hp: boss ? def.hp : def.hp * scala, x: S.p.x + Math.cos(ang) * dist, y: S.p.y + Math.sin(ang) * dist,
        r: def.px * .4, kx: 0, ky: 0, orbT: -1, flash: 0, morto: false });
    }
    function colpisci(e, d, kx, ky) {
      e.hp -= d; e.kx += kx; e.ky += ky; e.flash = .09;
      if (e.hp <= 0 && !e.morto) {
        e.morto = true; S.uccisioni++;
        S.gemme.push({ x: e.x, y: e.y, v: e.xp });
        if (Math.random() < .03) S.cuori.push({ x: e.x, y: e.y });
      }
    }
    function piuVicino(maxDist) {
      let best = null, bd = maxDist * maxDist;
      for (const e of S.nem) { if (e.morto) continue; const d = (e.x - S.p.x) ** 2 + (e.y - S.p.y) ** 2; if (d < bd) { bd = d; best = e; } }
      return best;
    }

    /* ---------- armi ---------- */
    function sparo(ang, d, rimbalzi) {
      S.proj.push({ x: S.p.x, y: S.p.y, vx: Math.cos(ang) * 340, vy: Math.sin(ang) * 340, d, pierce: rimbalzi, vita: 1.5, hit: new Set() });
    }
    function armaPalla(dt) {
      const w = S.armi.palla; if (!w) return;
      w.t -= dt; if (w.t > 0) return;
      const base = Math.max(.28, .62 - .07 * (w.liv - 1));
      if (w.evo) {
        w.t = base * 1.1 / cadenza();
        const n = 12, off = Math.random() * 6.283;
        for (let i = 0; i < n; i++) sparo(off + i * 6.283 / n, danno(4 + w.liv * .8), 3);
        return;
      }
      const bers = piuVicino(430);
      if (!bers) { w.t = .1; return; }
      w.t = base / cadenza();
      const n = 1 + Math.floor((w.liv - 1) / 2);              // liv 1-2: 1 palla, 3-4: 2, 5: 3
      const a0 = Math.atan2(bers.y - S.p.y, bers.x - S.p.x);
      for (let i = 0; i < n; i++) sparo(a0 + (i - (n - 1) / 2) * .16, danno(3.2 + .8 * w.liv), w.liv >= 3 ? 1 : 0);
    }
    function armaOrbita(dt) {
      const w = S.armi.orbita; if (!w) return;
      const n = w.evo ? Math.round((w.liv + 1) * 1.5) : w.liv + 1;
      const R = w.evo ? 88 : 50 + w.liv * 3;
      S.orb += (w.evo ? 3.4 : 2.2) * cadenza() * dt;
      S.stelle = [];
      for (let i = 0; i < n; i++) {
        const a = S.orb + i * 6.283 / n, cx = Math.cos(a), cy = Math.sin(a);
        const x = S.p.x + cx * R, y = S.p.y + cy * R;
        S.stelle.push({ x, y });
        for (const e of S.nem) {
          if (e.morto || S.t - e.orbT < .45) continue;
          if (Math.hypot(e.x - x, e.y - y) < e.r + 13) { e.orbT = S.t; colpisci(e, danno(w.evo ? 4 : 1.5 + .5 * w.liv), cx * 130, cy * 130); }
        }
      }
    }
    function armaNova(dt) {
      const w = S.armi.nova; if (!w) return;
      w.t -= dt; if (w.t > 0) return;
      const R = w.evo ? 190 : 65 + 15 * w.liv;
      w.t = (w.evo ? 2 : 3.4 - .3 * w.liv) / cadenza();
      const d = danno(w.evo ? 8 : 3 + w.liv);
      let colpiti = 0;
      for (const e of S.nem) {
        if (e.morto) continue;
        const dx = e.x - S.p.x, dy = e.y - S.p.y, dist = Math.hypot(dx, dy) || 1;
        if (dist < R + e.r) { colpisci(e, d, dx / dist * 240, dy / dist * 240); colpiti++; }
      }
      S.eff.push({ x: S.p.x, y: S.p.y, max: R, t: 0, vita: .4 });
      if (w.evo && colpiti) S.p.hp = Math.min(S.p.max, S.p.hp + Math.min(6, colpiti));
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
      const p = S.p;
      S.t += dt; p.inv = Math.max(0, p.inv - dt);
      const [mx, my] = direzione();
      p.x += mx * velocita() * dt; p.y += my * velocita() * dt;

      S.spawnT -= dt;
      if (S.spawnT <= 0 && S.nem.length < 150) {
        const n = 1 + Math.floor(Math.random() * (1 + S.t / 90));
        for (let i = 0; i < n; i++) creaNemico(tipoPerTempo(), false);
        S.spawnT = Math.max(.14, 1.1 - S.t * .005);
      }
      if (S.t >= S.prossimoBoss) { creaNemico(0, true); S.prossimoBoss += 90; }

      armaPalla(dt); armaOrbita(dt); armaNova(dt);

      for (const q of S.proj) {
        q.x += q.vx * dt; q.y += q.vy * dt; q.vita -= dt;
        for (const e of S.nem) {
          if (e.morto || q.hit.has(e) || Math.hypot(e.x - q.x, e.y - q.y) > e.r + 7) continue;
          q.hit.add(e); colpisci(e, q.d, q.vx * .08, q.vy * .08);
          if (q.pierce-- <= 0) { q.vita = 0; break; }
        }
      }
      for (const e of S.nem) {
        const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1;
        e.kx *= Math.max(0, 1 - 6 * dt); e.ky *= Math.max(0, 1 - 6 * dt);
        e.x += dx / d * e.v * dt + e.kx * dt; e.y += dy / d * e.v * dt + e.ky * dt;
        e.flash = Math.max(0, e.flash - dt);
        if (!e.morto && d < e.r + 12 && p.inv <= 0) {
          p.hp -= e.d; p.inv = .6;
          if (navigator.vibrate) navigator.vibrate(30);
        }
      }
      S.nem = S.nem.filter(e => !e.morto && Math.hypot(e.x - p.x, e.y - p.y) < 900);
      S.proj = S.proj.filter(q => q.vita > 0);

      const cal = raggioCalamita();
      for (const g of S.gemme) {
        const dx = p.x - g.x, dy = p.y - g.y, d = Math.hypot(dx, dy) || 1;
        if (d < cal) { g.x += dx / d * 320 * dt; g.y += dy / d * 320 * dt; }
        if (d < 16) { S.xp += g.v; g.preso = true; }
      }
      S.gemme = S.gemme.filter(g => !g.preso);
      for (const c of S.cuori) if (Math.hypot(p.x - c.x, p.y - c.y) < 22) { p.hp = Math.min(p.max, p.hp + 20); c.preso = true; }
      S.cuori = S.cuori.filter(c => !c.preso);
      for (const f of S.eff) f.t += dt;
      S.eff = S.eff.filter(f => f.t < f.vita);

      if (obiettivo && !S.premioDato && S.t >= obiettivo) {
        S.premioDato = true; festa();
        if (cfg.premio) avviso(cfg.premio);
      }
      if (p.hp <= 0) { fine(); return; }
      if (S.xp >= S.xpNext) {
        S.xp -= S.xpNext; S.liv++; S.xpNext = Math.round(5 + S.liv * 4.5);
        mostraScelte();
      }
    }

    /* ---------- disegno ---------- */
    function disegna() {
      const ctx = cv.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const cx = S.p.x - W / 2, cy = S.p.y - H / 2;
      ctx.fillStyle = '#10283a'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(255,255,255,.13)';
      const gs = 64;
      for (let x = -((cx % gs) + gs) % gs; x < W + gs; x += gs)
        for (let y = -((cy % gs) + gs) % gs; y < H + gs; y += gs) { ctx.beginPath(); ctx.arc(x, y, 2, 0, 7); ctx.fill(); }

      for (const g of S.gemme) { // exp: piccoli diamanti
        const x = g.x - cx, y = g.y - cy, s = g.v >= 6 ? 8 : g.v >= 3 ? 6.5 : 5;
        ctx.fillStyle = g.v >= 6 ? '#ff9ad5' : g.v >= 3 ? '#ffd166' : '#6ee7ff';
        ctx.beginPath(); ctx.moveTo(x, y - s); ctx.lineTo(x + s * .75, y); ctx.lineTo(x, y + s); ctx.lineTo(x - s * .75, y); ctx.fill();
      }
      for (const c of S.cuori) disegnaSpr(ctx, '❤️', 20, c.x - cx, c.y - cy);
      for (const f of S.eff) {
        const k = f.t / f.vita;
        ctx.strokeStyle = `rgba(255,120,190,${1 - k})`; ctx.lineWidth = 6 * (1 - k) + 1;
        ctx.beginPath(); ctx.arc(f.x - cx, f.y - cy, f.max * k, 0, 7); ctx.stroke();
      }
      for (const e of S.nem) {
        const x = e.x - cx, y = e.y - cy;
        if (x < -80 || x > W + 80 || y < -80 || y > H + 80) continue;
        disegnaSpr(ctx, e.e, e.px, x, y);
        if (e.flash > 0) { ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.beginPath(); ctx.arc(x, y, e.r + 3, 0, 7); ctx.fill(); }
        if (e.boss) { ctx.fillStyle = '#400'; ctx.fillRect(x - 24, y - e.px * .6 - 8, 48, 5); ctx.fillStyle = '#f33'; ctx.fillRect(x - 24, y - e.px * .6 - 8, 48 * Math.max(0, e.hp / (110 * (1 + Math.floor(S.t / 90) * .8))), 5); }
      }
      for (const s of S.stelle) disegnaSpr(ctx, S.armi.orbita && S.armi.orbita.evo ? '🌟' : '⭐', 22, s.x - cx, s.y - cy);
      for (const q of S.proj) disegnaSpr(ctx, S.armi.palla && S.armi.palla.evo ? '🌨️' : PROIE, 16, q.x - cx, q.y - cy);

      // giocatore (lampeggia quando viene colpito)
      if (S.p.inv <= 0 || Math.floor(S.t * 20) % 2) disegnaSpr(ctx, GIOC, 34, W / 2, H / 2);
      ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(W / 2 - 20, H / 2 + 24, 40, 5);
      ctx.fillStyle = S.p.hp / S.p.max > .3 ? '#5be37d' : '#ff5555'; ctx.fillRect(W / 2 - 20, H / 2 + 24, 40 * Math.max(0, S.p.hp / S.p.max), 5);

      // barra exp e testi
      ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(0, 0, W, 16);
      ctx.fillStyle = '#6ee7ff'; ctx.fillRect(0, 0, W * Math.min(1, S.xp / S.xpNext), 16);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 12px -apple-system, sans-serif'; ctx.textBaseline = 'middle';
      ctx.textAlign = 'left'; ctx.fillText(`Liv ${S.liv}`, 6, 8);
      ctx.textAlign = 'center'; ctx.fillText(tempoTesto(S.t), W / 2, 8);
      ctx.textAlign = 'right'; ctx.fillText(`💀 ${S.uccisioni}`, W - 6, 8);
      // potenziamenti posseduti
      ctx.textAlign = 'left'; ctx.font = 'bold 11px -apple-system, sans-serif';
      let bx = 6; const by = H - 14;
      const posseduti = [
        ...Object.entries(S.armi).map(([k, w]) => [w.evo ? EVOLUZIONI.find(e => e.id === k).icona : ARMI[k].icona, w.liv]),
        ...Object.entries(S.bonus).filter(([, v]) => v > 0).map(([k, v]) => [BONUS[k].icona, v])];
      for (const [ic, lv] of posseduti) {
        disegnaSpr(ctx, ic, 14, bx + 8, by); ctx.fillStyle = '#fff'; ctx.fillText(String(lv), bx + 17, by + 1); bx += 36;
      }
      // joystick
      if (stick.att) {
        ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(stick.ox, stick.oy, 45, 0, 7); ctx.stroke();
        const dx = stick.x - stick.ox, dy = stick.y - stick.oy, d = Math.hypot(dx, dy), k = d > 45 ? 45 / d : 1;
        ctx.fillStyle = 'rgba(255,255,255,.4)';
        ctx.beginPath(); ctx.arc(stick.ox + dx * k, stick.oy + dy * k, 18, 0, 7); ctx.fill();
      }
    }
    const tempoTesto = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

    /* ---------- schermate: scelta potenziamenti, inizio, fine ---------- */
    function avviso(testo) {
      const b = el('div', { class: 'cuori-avviso', testo }); box.append(b); setTimeout(() => b.remove(), 3500);
    }
    function mostraRecord() {
      righeRecord.textContent = `🏆 Record: ⏱ ${tempoTesto(record.migliore.tempo)} · 💀 ${record.migliore.uccisioni}      Oggi: ⏱ ${tempoTesto(record.oggi.tempo)} · 💀 ${record.oggi.uccisioni}`;
    }

    function opzioniLivello() {
      const opz = [];
      // 1) evoluzioni disponibili (combo arma al massimo + bonus giusto)
      for (const ev of EVOLUZIONI) {
        const w = S.armi[ev.id];
        if (w && w.liv >= LIV_MAX && !w.evo && S.bonus[ev.bonus] >= 1) {
          opz.push({ oro: true, icona: ev.icona, titolo: `EVOLUZIONE: ${ev.nome}`, testo: `${ev.desc}\n🔗 ${ARMI[ev.id].nome} Lv${LIV_MAX} + ${BONUS[ev.bonus].nome}`, applica: () => { w.evo = true; } });
        }
      }
      // 2) potenziamenti normali
      const normali = [];
      const nArmi = Object.keys(S.armi).length;
      for (const [k, def] of Object.entries(ARMI)) {
        const w = S.armi[k];
        const ev = EVOLUZIONI.find(e => e.id === k);
        if (w && w.liv < LIV_MAX) normali.push({ icona: def.icona, titolo: `${def.nome} Lv ${w.liv} → ${w.liv + 1}`, testo: w.liv + 1 === LIV_MAX ? `Livello massimo!\n🔗 Evolve con: ${BONUS[ev.bonus].nome}` : def.desc, applica: () => { w.liv++; } });
        else if (!w && nArmi < 3) normali.push({ icona: def.icona, titolo: `Nuova arma: ${def.nome}`, testo: def.desc, applica: () => { S.armi[k] = { liv: 1, t: 0, evo: false }; } });
      }
      for (const [k, def] of Object.entries(BONUS)) {
        const v = S.bonus[k];
        if (v >= LIV_MAX) continue;
        const ev = EVOLUZIONI.find(e => e.bonus === k);
        normali.push({ icona: def.icona, titolo: `${def.nome} Lv ${v} → ${v + 1}`, testo: `${def.desc}${ev ? `\n🔗 Combo: ${ev.nome} (con ${ARMI[ev.id].nome} Lv${LIV_MAX})` : ''}`,
          applica: () => { S.bonus[k]++; if (k === 'cuore') { S.p.max += 20; S.p.hp = Math.min(S.p.max, S.p.hp + 20); } } });
      }
      mescola(normali).forEach(o => { if (opz.length < 3) opz.push(o); });
      if (!opz.length) opz.push({ icona: '🍪', titolo: 'Biscotti caldi', testo: 'Recuperi 40 di vita', applica: () => { S.p.hp = Math.min(S.p.max, S.p.hp + 40); } });
      return opz.slice(0, 3);
    }

    function mostraScelte() {
      S.pausa = true; stick.att = false;
      const carte = opzioniLivello().map(o => {
        const b = el('button', { type: 'button', class: 'orda-carta' + (o.oro ? ' oro' : ''), disabled: '' },
          el('span', { class: 'ic', testo: o.icona }),
          el('span', { class: 'tx' }, el('strong', { testo: o.titolo }), el('small', { testo: o.testo })));
        b.addEventListener('click', () => { o.applica(); overlay.replaceChildren(); overlay.hidden = true; S.pausa = false; ultimo = performance.now(); });
        return b;
      });
      overlay.replaceChildren(el('p', { class: 'orda-tit', testo: `⬆️ Livello ${S.liv}! Scegli un potenziamento` }), ...carte);
      overlay.hidden = false;
      setTimeout(() => carte.forEach(c => c.removeAttribute('disabled')), 700); // evita tocchi accidentali mentre si muoveva il dito
    }

    function righe(testi) { return testi.map(t => el('p', { testo: t, style: 'margin:0' })); }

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
      overlay.replaceChildren(
        ...righe(['Sei stato sopraffatto! 😵', `Sei sopravvissuto ${tempoTesto(S.t)} · Livello ${S.liv} · 💀 ${S.uccisioni}`, (nt || nu) ? '🏆 Nuovo record!' : '']),
        el('button', { class: 'bottone', type: 'button', testo: 'Riprova', onclick: inizia }));
      overlay.hidden = false;
      if (nt || nu) festa();
    }

    function inizia() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = cv.clientWidth || 320;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      cache.clear();
      S = nuovoStato(); stick.att = false;
      overlay.replaceChildren(); overlay.hidden = true;
      attivo = true; ultimo = performance.now();
      cancelAnimationFrame(raf); raf = requestAnimationFrame(ciclo);
    }

    function ciclo(t) {
      if (!attivo) return;
      const dt = Math.min(.05, (t - ultimo) / 1000); ultimo = t;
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
      ...righe(['Sopravvivi all\'orda! 🎄', 'Trascina il dito per muoverti: spari da solo.', 'Raccogli i diamanti per salire di livello e scegli i potenziamenti: armi al massimo + il bonus giusto = evoluzione!']),
      el('button', { class: 'bottone', type: 'button', testo: 'Inizia', onclick: inizia }));
    return el('div', {}, info, righeRecord, box);
  }

  return { el, mescola, festa, inPulizia, pulisci, riduciMovimento, giochi: { memory, gratta, fiocchi, tris, cuori, orda } };
})();
