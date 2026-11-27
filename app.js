/* ==========================================================================
   Logica del calendario: griglia, sblocco per data, salvataggio, schede.
   I contenuti stanno in contenuti.js; i giochi in giochi.js.
   ========================================================================== */
(() => {
  'use strict';
  const { el, mescola, festa } = AV;
  const S = IMPOSTAZIONI;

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

  function aggiorna() {
    const t = oggi();
    for (const g of GIORNI) {
      const b = bottoni.get(g.giorno);
      const libera = sbloccata(g.giorno, t), aperta = aperte.has(g.giorno) && libera;
      b.classList.toggle('bloccata', !libera);
      b.classList.toggle('aperta', aperta);
      b.classList.toggle('oggi', libera && !aperta && t.y === S.anno && t.m === 12 && t.g === g.giorno);
      b.querySelector('.badge').textContent = !libera ? '🔒' : aperta ? (BADGE[tipoPrincipale(g)] || '🎁') : '';
      b.setAttribute('aria-label', `Casella ${g.giorno}, ${!libera ? 'bloccata' : aperta ? 'già aperta' : 'da aprire'}`);
    }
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
  function apriScheda(g) {
    $('scheda-data').textContent = `${g.giorno} dicembre ${S.anno}`;
    $('scheda-titolo').textContent = g.titolo || `Casella ${g.giorno}`;
    const blocchi = g.blocchi || [g];
    corpo.replaceChildren(...blocchi.map(renderBlocco));
    scheda.hidden = false;
    document.body.classList.add('scheda-aperta');
    scheda.querySelector('.scheda-pannello').scrollTop = 0;
    $('scheda-chiudi').focus({ preventScroll: true });
  }
  function chiudiScheda() {
    AV.pulisci();
    scheda.hidden = true;
    corpo.replaceChildren();
    document.body.classList.remove('scheda-aperta');
    aggiorna();
  }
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
        return f ? f(b) : segnaposto('🎮', `Gioco sconosciuto: "${b.gioco}"\nScegli tra memory, gratta, fiocchi, tris.`);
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
  // Se l'app resta aperta oltre la mezzanotte, ricalcola le caselle sbloccate al ritorno in primo piano
  document.addEventListener('visibilitychange', () => { if (!document.hidden) aggiorna(); });

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js').catch(() => { /* l'app funziona anche senza offline */ });
  }
})();
