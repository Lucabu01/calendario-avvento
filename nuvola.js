/* ==========================================================================
   Salvataggio nel cloud (facoltativo): i dati che lui crea nell'app (spunte, ricette, lanterne, buoni
   riscattati…) stanno nel telefono; con questo file vengono copiati anche su Firebase (Firestore),
   così non si perdono se cambia telefono o cancella i dati del browser.
   Si attiva solo se in contenuti.js, IMPOSTAZIONI.firebase contiene la configurazione del progetto
   (vedi strumenti/FIREBASE-LEGGIMI.md). Senza configurazione non succede nulla: l'app funziona come prima.
   Funzionamento: il telefono resta la "memoria principale"; ogni modifica viene inviata al cloud, e
   al primo accesso (su un telefono nuovo) i dati del cloud vengono ripristinati. Per ogni voce vince
   l'ultima modifica.
   ========================================================================== */
(() => {
  'use strict';
  const conf = typeof IMPOSTAZIONI !== 'undefined' ? IMPOSTAZIONI.firebase : null;
  if (!conf || !conf.apiKey || !conf.projectId) return;

  const P = 'calendario-avvento:', TK = P + '_t', FB = '10.12.2';
  try { if (localStorage.getItem(P + 'admin') === '1') return; } catch (e) { /* ignora */ }          // modalità prova: niente cloud (i test non vanno nei dati veri)
  const esclusa = k => !k.startsWith(P) || k === TK || k === P + 'accesso' || k === P + 'admin';
  const setOrig = Storage.prototype.setItem, remOrig = Storage.prototype.removeItem;
  const leggiT = () => { try { return JSON.parse(localStorage.getItem(TK) || '{}') || {}; } catch (e) { return {}; } };
  const scriviT = t => { try { setOrig.call(localStorage, TK, JSON.stringify(t)); } catch (e) { /* ignora */ } };

  // ACCESSO AUTOMATICO (consigliato): se in IMPOSTAZIONI.firebase ci sono 'utente' e 'password', l'app entra da sola con quell'account
  // (e lo crea al primo avvio): lui non vede nessun accesso. La password sta nel codice del sito, quindi i dati non vanno considerati segreti.
  // SENZA ACCESSO (il più semplice): se in IMPOSTAZIONI.firebase c'è 'spazio' (una parola qualunque, es. "avvento-2026"), non serve nessun account: i dati
  // stanno in un'area fissa del database che le regole (firestore-senza-accesso.rules) lasciano aperta. Chiunque conosca la configurazione potrebbe leggerla
  // o sovrascriverla: va bene solo perché i dati non sono sensibili.
  const aperto = !!conf.spazio;
  const auto = conf.utente && conf.password ? { e: String(conf.utente), p: String(conf.password) } : null; let provato = false;
  let adattatore = null, utente = null, coda = new Set(), applicando = false, timer = 0, retry = 0, stato = 'fuori', ultimo = 0, messaggio = '';

  /* ---------- registra ogni modifica locale ---------- */
  Storage.prototype.setItem = function (k, v) {
    setOrig.call(this, k, v);
    if (this === localStorage && !applicando && !esclusa(String(k))) segna(String(k));
  };
  Storage.prototype.removeItem = function (k) {
    remOrig.call(this, k);
    if (this === localStorage && !applicando && !esclusa(String(k))) segna(String(k));
  };
  function segna(k) { const t = leggiT(); t[k] = Date.now(); scriviT(t); coda.add(k); programma(1500); }
  function programma(ms) { clearTimeout(timer); timer = setTimeout(svuotaCoda, ms); }

  async function svuotaCoda() {
    if (!adattatore || !utente || !coda.size) return;
    if (navigator.onLine === false) { programma(15000); return; }
    impostaStato('lavoro'); const t = leggiT();
    try {
      for (const k of [...coda]) { await adattatore.scrivi(utente.uid, k, localStorage.getItem(k), t[k] || Date.now()); coda.delete(k); }
      ultimo = Date.now(); messaggio = ''; impostaStato('ok');
    } catch (e) { messaggio = 'Non riesco a salvare nel cloud (riproverò).'; impostaStato('errore'); clearTimeout(retry); retry = setTimeout(svuotaCoda, 30000); }
  }

  /* ---------- sincronizzazione completa (all'accesso) ---------- */
  async function sincronizza(primo) {
    impostaStato('lavoro');
    try {
      const remote = await adattatore.leggiTutto(utente.uid), t = leggiT(), viste = new Set(); let cambiati = 0;
      applicando = true;
      for (const r of remote) {
        if (esclusa(r.k)) continue; viste.add(r.k);
        const lt = t[r.k] || 0;
        if (r.t > lt) { if (r.v == null) remOrig.call(localStorage, r.k); else setOrig.call(localStorage, r.k, r.v); t[r.k] = r.t; cambiati++; }
        else if (r.t < lt) coda.add(r.k);
      }
      applicando = false;
      for (let i = 0; i < localStorage.length; i++) {                                // voci che solo il telefono ha
        const k = localStorage.key(i); if (esclusa(k) || viste.has(k)) continue;
        if (!t[k]) t[k] = Date.now(); coda.add(k);
      }
      scriviT(t); await svuotaCoda(); if (!coda.size) { ultimo = Date.now(); impostaStato('ok'); }
      if (cambiati) {
        let giaFatto = false; try { giaFatto = sessionStorage.getItem('nuvola-ricaricato') === '1'; } catch (e) { /* ignora */ }
        if (primo && !giaFatto) { try { sessionStorage.setItem('nuvola-ricaricato', '1'); } catch (e) { /* ignora */ } location.reload(); return; }
        messaggio = `Ripristinati ${cambiati} dati dal cloud: riapri la scheda per vederli.`; aggiornaPannello();
      }
    } catch (e) { applicando = false; messaggio = 'Non riesco a collegarmi al cloud. Controlla la connessione.'; impostaStato('errore'); }
  }

  /* ---------- interfaccia: bottone ☁️ e pannello ---------- */
  const tasto = document.createElement('button'); tasto.type = 'button'; tasto.id = 'nuvola-btn'; tasto.className = 'nuvola-btn'; tasto.setAttribute('aria-label', 'Salvataggio nel cloud'); tasto.title = 'Salvataggio nel cloud';
  const pannello = document.createElement('div'); pannello.className = 'nuvola'; pannello.hidden = true; pannello.setAttribute('role', 'dialog'); pannello.setAttribute('aria-modal', 'true');
  document.body.append(tasto, pannello);
  tasto.addEventListener('click', () => { pannello.hidden = false; aggiornaPannello(); });
  pannello.addEventListener('click', e => { if (e.target === pannello || e.target.closest('[data-chiudi-nuvola]')) pannello.hidden = true; });

  function impostaStato(s) {
    stato = s; tasto.dataset.stato = s;
    tasto.textContent = s === 'ok' ? '☁️✓' : s === 'lavoro' ? '☁️…' : s === 'errore' ? '☁️⚠️' : '☁️';
    tasto.title = s === 'ok' ? 'Dati salvati nel cloud' : s === 'lavoro' ? 'Sto salvando…' : s === 'errore' ? 'Problema di salvataggio' : 'Salva i tuoi dati nel cloud';
    if (!pannello.hidden) aggiornaPannello();
  }
  const el = (tag, cls, testo) => { const e = document.createElement(tag); if (cls) e.className = cls; if (testo != null) e.textContent = testo; return e; };
  const errore = c => ({
    'auth/invalid-credential': 'Email o password non corrette.', 'auth/wrong-password': 'Email o password non corrette.', 'auth/user-not-found': 'Email o password non corrette.',
    'auth/invalid-email': 'L\'email non sembra valida.', 'auth/email-already-in-use': 'Esiste già un account con questa email: usa "Accedi".',
    'auth/weak-password': 'La password è troppo corta (almeno 6 caratteri).', 'auth/network-request-failed': 'Nessuna connessione: riprova.', 'auth/too-many-requests': 'Troppi tentativi: aspetta un po\'.'
  })[c && c.code] || 'Qualcosa è andato storto. Riprova.';

  function aggiornaPannello() {
    const box = el('div', 'nuvola-box'); const chiudi = el('button', 'nuvola-x', '✕'); chiudi.type = 'button'; chiudi.setAttribute('aria-label', 'Chiudi'); chiudi.dataset.chiudiNuvola = '1';
    box.append(chiudi, el('h2', 'nuvola-t', '☁️ Salva i tuoi dati'));
    if (!adattatore) { box.append(el('p', null, 'Sto preparando il collegamento… (serve internet)')); }
    else if (!utente && auto) {
      box.append(el('p', null, 'Le cose che crei qui (spunte, ricette, lanterne, buoni riscattati…) vengono salvate anche online, così non si perdono se cambi telefono.'), el('p', stato === 'errore' ? 'nuvola-msg' : 'nuvola-stato', stato === 'errore' ? (messaggio || 'Non riesco a collegarmi.') : '⏳ Mi sto collegando…'));
      const r = el('button', 'nuvola-b', 'Riprova'); r.type = 'button'; r.addEventListener('click', () => { provato = true; accediAuto(); }); box.append(r);
    } else if (!utente) {
      box.append(el('p', null, 'Le cose che crei qui (spunte, ricette, lanterne, buoni riscattati…) restano sul telefono. Accedi per salvarle anche online: se cambi telefono o cancelli i dati, le ritrovi.'));
      const email = el('input', 'nuvola-campo'); email.type = 'email'; email.placeholder = 'La tua email'; email.autocomplete = 'email'; email.autocapitalize = 'none'; email.setAttribute('aria-label', 'Email');
      const pw = el('input', 'nuvola-campo'); pw.type = 'password'; pw.placeholder = 'Password (almeno 6 caratteri)'; pw.autocomplete = 'current-password'; pw.setAttribute('aria-label', 'Password');
      const msg = el('p', 'nuvola-msg', messaggio);
      const vai = async fn => { msg.textContent = 'Un attimo…'; try { await fn(email.value.trim(), pw.value); messaggio = ''; } catch (e) { msg.textContent = errore(e); } };
      const a = el('button', 'nuvola-b', 'Accedi'), c = el('button', 'nuvola-b nuvola-b2', 'Crea un account'); a.type = c.type = 'button';
      a.addEventListener('click', () => vai((x, y) => adattatore.accedi(x, y))); c.addEventListener('click', () => vai((x, y) => adattatore.crea(x, y)));
      box.append(email, pw, msg, a, c, el('p', 'nuvola-nota', 'La password la gestisce Firebase: nel calendario non viene salvata.'));
    } else {
      box.append(auto || aperto ? el('p', null, 'Il salvataggio online è attivo.') : el('p', null, `Collegato come ${utente.email || 'utente'}.`),
        el('p', 'nuvola-stato', stato === 'ok' ? `✅ Tutto salvato${ultimo ? ' alle ' + new Date(ultimo).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' }) : ''}.` : stato === 'lavoro' ? '⏳ Sto salvando…' : stato === 'errore' ? '⚠️ ' + (messaggio || 'Problema di salvataggio.') : ''));
      if (messaggio && stato !== 'errore') box.append(el('p', 'nuvola-msg', messaggio));
      const s = el('button', 'nuvola-b', 'Salva e controlla ora'), x = el('button', 'nuvola-b nuvola-b2', 'Esci'); s.type = x.type = 'button';
      s.addEventListener('click', () => sincronizza(false)); x.addEventListener('click', () => adattatore.esci());
      box.append(s); if (!auto && !aperto) box.append(x, el('p', 'nuvola-nota', 'Uscendo, i dati restano sul telefono: non vengono cancellati.'));
    }
    pannello.replaceChildren(box);
  }

  /* ---------- Firebase ---------- */
  async function creaAdattatoreFirebase() {
    const [app, auth, fs] = await Promise.all([import(`https://www.gstatic.com/firebasejs/${FB}/firebase-app.js`), aperto ? null : import(`https://www.gstatic.com/firebasejs/${FB}/firebase-auth.js`), import(`https://www.gstatic.com/firebasejs/${FB}/firebase-firestore.js`)]);
    const a = app.initializeApp(conf), au = aperto ? null : auth.getAuth(a), db = fs.getFirestore(a), nulla = async () => {};
    return {
      osserva: cb => aperto ? cb({ uid: String(conf.spazio), email: null }) : auth.onAuthStateChanged(au, u => cb(u ? { uid: u.uid, email: u.email } : null)),
      accedi: aperto ? nulla : (e, p) => auth.signInWithEmailAndPassword(au, e, p), crea: aperto ? nulla : (e, p) => auth.createUserWithEmailAndPassword(au, e, p), esci: aperto ? nulla : () => auth.signOut(au),
      leggiTutto: async uid => (await fs.getDocs(fs.collection(db, 'utenti', uid, 'chiavi'))).docs.map(d => ({ k: decodeURIComponent(d.id), v: d.data().v == null ? null : d.data().v, t: d.data().t || 0 })),
      scrivi: (uid, k, v, t) => fs.setDoc(fs.doc(db, 'utenti', uid, 'chiavi', encodeURIComponent(k)), { v: v == null ? null : v, t })
    };
  }
  async function accediAuto() {
    if (!adattatore || !auto) return; messaggio = ''; impostaStato('lavoro');
    try { await adattatore.accedi(auto.e, auto.p); }
    catch (e) {
      if (e && (e.code === 'auth/invalid-credential' || e.code === 'auth/user-not-found')) {
        try { await adattatore.crea(auto.e, auto.p); }                                  // primo avvio: l'account non esiste ancora
        catch (e2) { messaggio = e2 && e2.code === 'auth/email-already-in-use' ? 'Esiste già un account del cloud ma la password non corrisponde.' : errore(e2); impostaStato('errore'); }
      } else { messaggio = errore(e); impostaStato('errore'); }
    }
  }
  function usa(a) {
    adattatore = a; let primo = true;
    a.osserva(u => {
      const eraDentro = !!utente; utente = u;
      if (!u) { coda.clear(); impostaStato('fuori'); if (auto && !provato) { provato = true; accediAuto(); } return; }
      impostaStato('lavoro'); sincronizza(primo && !eraDentro); primo = false;
    });
    aggiornaPannello();
  }
  window.addEventListener('online', () => { if (coda.size) programma(500); if (auto && adattatore && !utente) accediAuto(); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && coda.size) svuotaCoda(); });

  window.Nuvola = { _usaAdattatore: usa };                                   // (solo per le prove: permette di provare con un cloud finto)
  impostaStato('fuori');
  if (!conf.prova) creaAdattatoreFirebase().then(usa).catch(() => { messaggio = 'Il cloud non è raggiungibile adesso.'; impostaStato('errore'); });
})();
