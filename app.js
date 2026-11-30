/* ==========================================================================
   Logica del calendario: griglia, sblocco per data, salvataggio, schede.
   I contenuti stanno in contenuti.js; i giochi in giochi.js.
   ========================================================================== */
(() => {
  'use strict';
  const { el, mescola, festa } = AV;
  const S = IMPOSTAZIONI;
  try { if (localStorage.getItem('calendario-avvento:admin') === '1') S.sbloccaTutto = true; } catch (e) { /* ignora */ }   // modalità prova (vedi cancello.js)

  /* ---------- Data di oggi (con modalità prova: ?data=2026-12-10) ---------- */
  const params = new URLSearchParams(location.search);
  const dataProva = /^\d{4}-\d{2}-\d{2}$/.test(params.get('data') || '') ? params.get('data') : null;

  function oggi() {
    if (dataProva) { const [y, m, g] = dataProva.split('-').map(Number); return { y, m, g }; }
    const n = new Date();
    return { y: n.getFullYear(), m: n.getMonth() + 1, g: n.getDate() };
  }

  /** Una casella è aperta alla data (1-24 dicembre dell'anno impostato) e per sempre dopo */
  function sbloccata(giorno, t = oggi()) {
    if (S.sbloccaTutto) return true;     // solo per le prove (vedi contenuti.js)
    if (t.y > S.anno) return true;
    return t.y === S.anno && t.m === 12 && t.g >= giorno;
  }

  /* ---------- Stato salvato (caselle aperte) ---------- */
  // La chiave ha un prefisso univoco perché su GitHub Pages l'indirizzo è condiviso con altri siti.
  const CHIAVE = `calendario-avvento:${S.anno}:aperte${dataProva || S.sbloccaTutto ? ':prova' : ''}`;
  if (params.has('reset')) { try { localStorage.removeItem(CHIAVE); } catch (e) { /* ignora */ } }

  function leggiAperte() {
    try { return new Set(JSON.parse(localStorage.getItem(CHIAVE) || '[]')); } catch (e) { return new Set(); }
  }
  function salvaAperte() {
    try { localStorage.setItem(CHIAVE, JSON.stringify([...aperte])); } catch (e) { /* modalità privata: resta in memoria */ }
  }
  const aperte = leggiAperte();

  /* ---------- Elementi della pagina ---------- */
  const $ = id => document.getElementById(id);
  const griglia = $('griglia'), stato = $('stato'), finale = $('finale');
  const scheda = $('scheda'), corpo = $('scheda-corpo');
  const BADGE = { messaggio: '💌', foto: '📷', disegno: '🎨', video: '🎬', file: '📎', indovinello: '🧩',
                  quiz: '❓', buono: '🎟️', link: '🔗', gioco: '🎮' };

  /* ---------- Titolo e firma ---------- */
  const titolo = S.nome ? `${S.titolo} di ${S.nome}` : S.titolo;
  $('titolo').textContent = titolo;
  document.title = titolo;
  if (S.da) $('firma').textContent = `Fatto con ❤️ da ${S.da}`;

  /* ---------- Ordine delle caselle (casuale ma sempre uguale) ---------- */
  function generatore(seme) { // mulberry32
    let a = seme >>> 0;
    return () => { a += 0x6D2B79F5; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  const ordinati = [...GIORNI].sort((a, b) => a.giorno - b.giorno);
  const elenco = S.ordineCasuale ? mescola(ordinati, generatore(S.semeOrdine)) : ordinati;

  /* ---------- Griglia ---------- */
  const bottoni = new Map();
  for (const g of elenco) {
    const b = el('button', { type: 'button', class: 'casella' },
      el('span', { class: 'numero', testo: String(g.giorno) }), el('span', { class: 'badge' }));
    b.addEventListener('click', () => clicCasella(g, b));
    bottoni.set(g.giorno, b);
    griglia.append(b);
  }

  /* ---------- Vista "albero": i giorni sono palline appese ---------- */
  const SVG = 'http://www.w3.org/2000/svg';
  function svg(tag, attrs = {}, ...figli) {
    const e = document.createElementNS(SVG, tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    for (const f of figli.flat()) if (f != null) e.append(f);
    return e;
  }
  // Posizioni (x, y) delle 24 palline dentro la sagoma dell'albero (viewBox 360 x 495)
  const POSIZIONI = [
    [180, 88],
    [158, 135], [202, 135],
    [125, 178], [180, 178], [235, 178],
    [158, 225], [202, 225],
    [124, 270], [180, 270], [236, 270],
    [96, 296], [152, 296], [208, 296], [264, 296],
    [124, 345], [180, 345], [236, 345],
    [90, 392], [150, 392], [210, 392], [270, 392],
    [120, 418], [240, 418]
  ];
  const COLORI = [['#c0262f', '#fff6e0'], ['#e8c067', '#5a3d0a'], ['#cfd6e6', '#2a3550'], ['#2f7ea8', '#ffffff'], ['#d4577a', '#ffffff']];

  function stella(cx, cy, R, r) {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const a = Math.PI / 5 * i - Math.PI / 2, d = i % 2 ? r : R;
      p.push(`${(cx + d * Math.cos(a)).toFixed(1)},${(cy + d * Math.sin(a)).toFixed(1)}`);
    }
    return p.join(' ');
  }

  const palline = new Map();
  const albero = $('albero');
  (function costruisciAlbero() {
    const root = svg('svg', { viewBox: '0 0 360 495', role: 'group', 'aria-label': 'Albero di Natale con le caselle come palline' },
      svg('rect', { x: 160, y: 440, width: 40, height: 45, rx: 3, fill: '#6b4423' }),
      svg('polygon', { points: '180,210 330,440 30,440', fill: '#14503b' }),
      svg('polygon', { points: '180,120 295,300 65,300', fill: '#1a6049' }),
      svg('polygon', { points: '180,50 265,180 95,180', fill: '#20725a' }),
      svg('polygon', { points: stella(180, 42, 20, 8.5), fill: '#e8c067', stroke: '#b98c2e', 'stroke-width': 1.5, 'stroke-linejoin': 'round' }));
    elenco.slice(0, POSIZIONI.length).forEach((g, i) => {
      const [x, y] = POSIZIONI[i], [colore, testoCol] = COLORI[i % COLORI.length];
      const dentro = svg('g', { class: 'pallina-in' },
        svg('circle', { class: 'alone', r: 21, fill: 'none', stroke: '#fff3b0', 'stroke-width': 3 }),
        svg('rect', { x: -4, y: -24, width: 8, height: 7, rx: 1.5, fill: '#e8c067' }),
        svg('circle', { class: 'corpo', r: 17, stroke: 'rgba(0,0,0,.25)', 'stroke-width': 1.5 }),
        svg('ellipse', { cx: -6, cy: -8, rx: 5, ry: 3, fill: 'rgba(255,255,255,.45)', transform: 'rotate(-35 -6 -8)' }),
        svg('text', { class: 'num', y: 6, 'text-anchor': 'middle' }),
        svg('text', { class: 'badge-p', x: 13, y: 19, 'text-anchor': 'middle' }));
      dentro.querySelector('.num').textContent = String(g.giorno);
      const grp = svg('g', { class: 'pallina', transform: `translate(${x} ${y})`, tabindex: 0, role: 'button', style: `--f:${colore};--t:${testoCol}` }, dentro);
      grp.addEventListener('click', () => clicCasella(g, dentro));
      grp.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); clicCasella(g, dentro); } });
      palline.set(g.giorno, grp);
      root.append(grp);
    });
    albero.append(root);
  })();

  /* ---------- Interruttore di vista ---------- */
  const CHIAVE_VISTA = 'calendario-avvento:vista';
  function impostaVista(v, salva) {
    const albero_ = v === 'albero';
    griglia.hidden = albero_; albero.hidden = !albero_;
    $('vista-caselle').setAttribute('aria-pressed', String(!albero_));
    $('vista-albero').setAttribute('aria-pressed', String(albero_));
    if (salva) { try { localStorage.setItem(CHIAVE_VISTA, v); } catch (e) { /* ignora */ } }
  }
  $('vista-caselle').addEventListener('click', () => impostaVista('caselle', true));
  $('vista-albero').addEventListener('click', () => impostaVista('albero', true));
  let vistaSalvata = null;
  try { vistaSalvata = localStorage.getItem(CHIAVE_VISTA); } catch (e) { /* ignora */ }
  impostaVista(vistaSalvata || S.vistaIniziale || 'caselle', false);

  /* ---------- Casella 0: messaggio introduttivo ---------- */
  const introBtn = $('intro');
  $('intro-testo').textContent = INTRO.etichetta || 'Leggi prima qui';
  introBtn.addEventListener('click', () => apriIntro());
  function apriIntro() {
    const prima = !aperte.has(0);
    aperte.add(0); salvaAperte(); aggiorna();
    apriScheda(INTRO, true);
    if (prima) festa();
  }

  function aggiorna() {
    const t = oggi();
    for (const g of GIORNI) {
      const libera = sbloccata(g.giorno, t), aperta = aperte.has(g.giorno) && libera;
      const oggiQui = libera && !aperta && t.y === S.anno && t.m === 12 && t.g === g.giorno;
      const badge = !libera ? '🔒' : aperta ? (BADGE[tipoPrincipale(g)] || '🎁') : '';
      const etichetta = `Casella ${g.giorno}, ${!libera ? 'bloccata' : aperta ? 'già aperta' : 'da aprire'}`;
      for (const [elemento, sel] of [[bottoni.get(g.giorno), '.badge'], [palline.get(g.giorno), '.badge-p']]) {
        if (!elemento) continue;
        elemento.classList.toggle('bloccata', !libera);
        elemento.classList.toggle('aperta', aperta);
        elemento.classList.toggle('oggi', oggiQui);
        elemento.querySelector(sel).textContent = badge;
        elemento.setAttribute('aria-label', etichetta);
      }
    }
    introBtn.classList.toggle('aperta', aperte.has(0));
    aggiornaStato(t);
  }

  function tipoPrincipale(g) { return g.tipo || (g.blocchi && g.blocchi[0] && g.blocchi[0].tipo); }

  function aggiornaStato(t) {
    const giorniAlVia = S.sbloccaTutto ? 0 : Math.round((Date.UTC(S.anno, 11, 1) - Date.UTC(t.y, t.m - 1, t.g)) / 864e5);
    let testo;
    if (giorniAlVia > 1) testo = `Mancano ${giorniAlVia} giorni al 1° dicembre 🎄`;
    else if (giorniAlVia === 1) testo = 'Domani si parte! 🎄';
    else {
      const daAprire = GIORNI.filter(g => sbloccata(g.giorno, t) && !aperte.has(g.giorno)).length;
      const inCorso = t.y === S.anno && t.m === 12 && t.g <= 24;
      const apertaTutta = GIORNI.every(g => aperte.has(g.giorno));
      if (apertaTutta) testo = 'Le hai aperte tutte! 🎄';
      else if (daAprire === 0) testo = 'Per oggi hai aperto tutto ✨ Torna domani!';
      else testo = (inCorso ? `Oggi è il ${t.g} dicembre · ` : '') + `${daAprire} ${daAprire === 1 ? 'casella da aprire' : 'caselle da aprire'}`;
    }
    if (S.sbloccaTutto) testo += '  🧪 PROVA: tutto sbloccato';
    else if (dataProva) testo += `  🧪 prova: ${dataProva}`;
    stato.textContent = testo;
    finale.hidden = !(GIORNI.every(g => aperte.has(g.giorno)) && S.messaggioFinale);
    finale.textContent = S.messaggioFinale || '';
  }

  /* ---------- Click su una casella ---------- */
  function clicCasella(g, b) {
    if (!sbloccata(g.giorno)) {
      b.classList.remove('scossa'); void b.offsetWidth; b.classList.add('scossa');
      toast(`🔒 Questa casella si apre il ${g.giorno} dicembre`);
      return;
    }
    const prima = !aperte.has(g.giorno);
    aperte.add(g.giorno); salvaAperte(); aggiorna();
    apriScheda(g);
    if (prima) festa();
  }

  /* ---------- Toast ---------- */
  let tToast;
  function toast(msg) {
    const t = $('toast'); t.textContent = msg; t.classList.add('visibile');
    clearTimeout(tToast); tToast = setTimeout(() => t.classList.remove('visibile'), 2600);
  }

  /* ---------- Scheda con il contenuto ---------- */
  function apriScheda(g, intro = false) {
    $('scheda-data').textContent = intro ? 'Prima di cominciare' : `${g.giorno} dicembre ${S.anno}`;
    $('scheda-titolo').textContent = g.titolo || (intro ? 'Come funziona' : `Casella ${g.giorno}`);
    const blocchi = g.blocchi || [g];
    corpo.replaceChildren(...blocchi.map(renderBlocco));
    if (!intro && g.presentazione) corpo.prepend(AV.el('p', { class: 'presentazione', testo: g.presentazione }));
    const voce = !intro && typeof RUBRICA !== 'undefined' && RUBRICA.voci && String(RUBRICA.voci[g.giorno - 1] || '').trim();
    if (voce) corpo.append(AV.el('aside', { class: 'rubrica' },
      AV.el('p', { class: 'rubrica-tit', testo: `💗 ${RUBRICA.titolo || 'Cose che amo di te'} · ${g.giorno}/24` }), AV.el('p', { class: 'rubrica-testo', testo: voce })));
    scheda.hidden = false;
    document.body.classList.add('scheda-aperta');
    scheda.querySelector('.scheda-pannello').scrollTop = 0;
    $('scheda-chiudi').focus({ preventScroll: true });
  }
  function chiudiScheda() {
    schermoSchedaEsci();
    AV.pulisci();
    scheda.hidden = true;
    corpo.replaceChildren();
    document.body.classList.remove('scheda-aperta');
    aggiorna();
  }
  /* ---------- Schermo intero (della scheda e dell'app) ----------
     Dove il telefono/computer lo permette si usa lo schermo intero vero; su iPhone (Safari non lo offre per le pagine) si usa
     una versione "a tutto campo": la scheda copre tutto lo schermo e il calendario nasconde titolo e scritte inutili. */
  const FS = {
    vero: !!(document.fullscreenEnabled || document.webkitFullscreenEnabled),
    el: () => document.fullscreenElement || document.webkitFullscreenElement || null,
    entra: e => { const f = e.requestFullscreen || e.webkitRequestFullscreen; return f ? f.call(e) : Promise.reject(); },
    esci: () => { const f = document.exitFullscreen || document.webkitExitFullscreen; return f ? f.call(document) : Promise.resolve(); }
  };
  const bScheda = $('scheda-intero'), bApp = $('app-intero');
  function segna() {
    const s = scheda.classList.contains('piena'), a = document.body.classList.contains('app-piena');
    bScheda.setAttribute('aria-pressed', String(s)); bScheda.textContent = s ? '⤡' : '⛶'; bScheda.title = s ? 'Esci dallo schermo intero' : 'Schermo intero';
    bApp.setAttribute('aria-pressed', String(a)); bApp.textContent = a ? '⤡' : '⛶'; bApp.title = a ? 'Esci dallo schermo intero' : 'Schermo intero';
  }
  function alterna(elemento, bersaglio, classe) {
    const attivo = bersaglio.classList.contains(classe);
    bersaglio.classList.toggle(classe, !attivo);
    if (!attivo && FS.vero) FS.entra(elemento).catch(() => { /* resta la versione a tutto campo */ });
    else if (attivo && FS.el()) FS.esci().catch(() => {});
    segna();
  }
  function schermoSchedaEsci() { if (scheda.classList.contains('piena')) { scheda.classList.remove('piena'); if (FS.el() === scheda) FS.esci().catch(() => {}); segna(); } }
  bScheda.addEventListener('click', () => alterna(scheda, scheda, 'piena'));
  bApp.addEventListener('click', () => alterna(document.documentElement, document.body, 'app-piena'));
  for (const ev of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(ev, () => {   // uscita con Esc o gesto di sistema
    if (!FS.el()) { scheda.classList.remove('piena'); document.body.classList.remove('app-piena'); segna(); }
  });

  $('scheda-chiudi').addEventListener('click', chiudiScheda);
  scheda.querySelector('[data-chiudi]').addEventListener('click', chiudiScheda);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !scheda.hidden) chiudiScheda(); });

  /* ---------- Rendering dei blocchi ---------- */
  function segnaposto(icona, testo) {
    return el('div', { class: 'segnaposto' }, el('span', { class: 'grande', testo: icona }), testo);
  }
  const didascalia = t => t ? el('p', { class: 'didascalia', testo: t }) : null;

  function immagine(b, icona, nome) {
    if (b.svg) {
      const d = el('div', { class: 'media' }); d.innerHTML = b.svg;
      return el('div', {}, d, didascalia(b.didascalia));
    }
    if (!b.src) return segnaposto(icona, `Qui andrà ${nome}`);
    const img = el('img', { class: 'media', src: b.src, alt: b.didascalia || '', draggable: 'false' });
    const box = el('div', {}, img, didascalia(b.didascalia));
    img.addEventListener('error', () => img.replaceWith(segnaposto('⚠️', `Non trovo il file\n${b.src}`)));
    return box;
  }

  function renderBlocco(b) {
    if (!b.tipo) return segnaposto('✏️', 'Questa casella è ancora vuota.\nLa riempiamo insieme!');
    switch (b.tipo) {
      case 'messaggio':
        return el('div', {}, el('p', { class: 'testo', testo: b.testo || '' }), b.firma ? el('p', { class: 'firma', testo: '— ' + b.firma }) : null);

      case 'foto': return immagine(b, '🖼️', 'una foto');
      case 'disegno': return immagine(b, '🎨', 'un disegno');

      case 'video': {
        if (b.youtube) {
          return el('div', {}, el('iframe', {
            class: 'media video-yt', allowfullscreen: '', loading: 'lazy', title: b.didascalia || 'Video',
            allow: 'fullscreen; picture-in-picture', referrerpolicy: 'strict-origin-when-cross-origin',
            src: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(b.youtube)}?playsinline=1&rel=0`
          }), didascalia(b.didascalia));
        }
        if (!b.src) return el('div', {}, segnaposto('🎬', 'Qui andrà un video'), didascalia(b.didascalia));
        const v = el('video', { class: 'media', src: b.src, controls: '', playsinline: '', preload: 'metadata' });
        v.addEventListener('error', () => v.replaceWith(segnaposto('⚠️', `Non trovo il video\n${b.src}`)));
        return el('div', {}, v, didascalia(b.didascalia));
      }

      case 'file':
        if (!b.src) return segnaposto('📎', 'Qui andrà un file');
        return el('div', { class: 'centrato' },
          el('p', { class: 'testo', style: 'font-weight:700', testo: b.nome || 'Un file per te' }),
          b.descrizione ? el('p', { class: 'testo', testo: b.descrizione }) : null,
          el('p', {}, el('a', { class: 'bottone', href: b.src, target: '_blank', rel: 'noopener', download: '', testo: '📎 Apri il file' })));

      case 'link':
        return el('div', { class: 'centrato' },
          b.testo ? el('p', { class: 'testo', testo: b.testo }) : null,
          el('p', {}, el('a', { class: 'bottone', href: b.url || '#', target: '_blank', rel: 'noopener', testo: b.etichetta || 'Apri' })));

      case 'buono':
        return el('div', { class: 'buono' },
          el('div', { class: 'etichetta', testo: 'Buono regalo' }),
          el('div', { class: 'valore', testo: b.testo || '' }),
          b.nota ? el('p', { class: 'nota', testo: b.nota }) : null);

      case 'indovinello': return renderIndovinello(b);
      case 'quiz': return renderQuiz(b);

      case 'gioco': {
        const f = AV.giochi[b.gioco];
        return f ? f(b) : segnaposto('🎮', `Gioco sconosciuto: "${b.gioco}"\nScegli tra memory, gratta, fiocchi, tris, cuori, orda.`);
      }
      default:
        return segnaposto('❔', `Tipo di casella non riconosciuto: "${b.tipo}"`);
    }
  }

  function renderIndovinello(b) {
    const risposta = el('div', { class: 'risposta-box', testo: b.risposta || '' }); risposta.hidden = true;
    const sugg = b.suggerimento ? el('div', { class: 'risposta-box', testo: '💡 ' + b.suggerimento }) : null;
    if (sugg) sugg.hidden = true;
    const bottoneSugg = sugg ? el('button', { class: 'bottone secondario', type: 'button', testo: '💡 Suggerimento',
      onclick: () => { sugg.hidden = false; bottoneSugg.hidden = true; } }) : null;
    const bottoneRisp = el('button', { class: 'bottone', type: 'button', testo: 'Mostra la risposta',
      onclick: () => { risposta.hidden = false; bottoneRisp.hidden = true; if (bottoneSugg) bottoneSugg.hidden = true; if (sugg) sugg.hidden = true; } });
    return el('div', {},
      el('p', { class: 'testo', testo: b.domanda || '' }),
      el('div', { class: 'centrato', style: 'margin-top:16px;display:flex;gap:10px;justify-content:center;flex-wrap:wrap' }, bottoneSugg, bottoneRisp),
      sugg ? el('div', { style: 'margin-top:14px' }, sugg) : null,
      el('div', { style: 'margin-top:14px' }, risposta));
  }

  function renderQuiz(b) {
    const esito = el('p', { class: 'esito' });
    const opzioni = (b.opzioni || []).map((testo, i) => {
      const o = el('button', { class: 'opzione', type: 'button', testo });
      o.addEventListener('click', () => {
        if (i === b.corretta) {
          o.classList.add('giusta');
          opzioni.forEach(x => x.disabled = true);
          esito.textContent = '🎉 Esatto! ' + (b.commento || '');
          festa();
        } else {
          o.classList.add('sbagliata'); o.disabled = true;
          esito.textContent = 'Ops, riprova! 🤔';
        }
      });
      return o;
    });
    return el('div', {}, el('p', { class: 'testo', style: 'font-weight:600', testo: b.domanda || '' }),
      el('div', { class: 'opzioni', style: 'margin-top:14px' }, opzioni), esito);
  }

  /* ---------- Consiglio "Aggiungi alla Home" (solo iPhone/iPad, solo in Safari) ---------- */
  (function aiutoHome() {
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const installata = navigator.standalone === true || (window.matchMedia && matchMedia('(display-mode: standalone)').matches);
    let nascosto = false;
    try { nascosto = localStorage.getItem('calendario-avvento:aiuto-home') === '1'; } catch (e) { /* ignora */ }
    if (!ios || installata || nascosto) return;
    $('aiuto-home').hidden = false;
    $('aiuto-chiudi').addEventListener('click', () => {
      $('aiuto-home').hidden = true;
      try { localStorage.setItem('calendario-avvento:aiuto-home', '1'); } catch (e) { /* ignora */ }
    });
  })();

  /* ---------- Neve che cade (leggera, si ferma se la pagina è in background) ---------- */
  (function neve() {
    if (AV.riduciMovimento) return;
    const cv = $('neve'), ctx = cv.getContext('2d');
    let W, H, dpr, fiocchi = [], attiva = true;
    function misura() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = innerWidth; H = innerHeight;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(60, W / 8));
      fiocchi = Array.from({ length: n }, () => ({
        x: Math.random() * W, y: Math.random() * H, r: Math.random() * 2.2 + .8,
        v: Math.random() * .8 + .3, f: Math.random() * 6
      }));
    }
    function passo() {
      if (!attiva) return;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(255,255,255,.75)';
      for (const f of fiocchi) {
        f.y += f.v; f.f += .01; f.x += Math.sin(f.f) * .4;
        if (f.y > H + 4) { f.y = -4; f.x = Math.random() * W; }
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 7); ctx.fill();
      }
      requestAnimationFrame(passo);
    }
    misura();
    addEventListener('resize', misura);
    document.addEventListener('visibilitychange', () => {
      attiva = !document.hidden;
      if (attiva) requestAnimationFrame(passo);
    });
    requestAnimationFrame(passo);
  })();

  /* ---------- Avvio ---------- */
  aggiorna();
  // Al primo avvio mostra da solo il messaggio introduttivo (solo se è stato scritto)
  if (S.introAlPrimoAvvio && !aperte.has(0) && (INTRO.tipo || INTRO.blocchi)) setTimeout(apriIntro, 500);
  // Se l'app resta aperta oltre la mezzanotte, ricalcola le caselle sbloccate al ritorno in primo piano
  document.addEventListener('visibilitychange', () => { if (!document.hidden) aggiorna(); });

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js').catch(() => { /* l'app funziona anche senza offline */ });
  }
})();
