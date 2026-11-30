/* ==========================================================================
   Cancello d'ingresso: una domanda ("Chi sei?") a cui solo lui sa rispondere.
   Si imposta da contenuti.js, in IMPOSTAZIONI.accesso (vedi lì come cambiare la risposta).
   ATTENZIONE: è un cancello "di cortesia": tiene fuori chi capita sul sito per caso,
   ma non è una vera cassaforte (chi sa leggere il codice della pagina può comunque guardare).
   ========================================================================== */
(() => {
  'use strict';
  const radice = document.documentElement;
  const A = typeof IMPOSTAZIONI !== 'undefined' ? IMPOSTAZIONI.accesso : null;
  const K = 'calendario-avvento:accesso';
  const cancello = document.getElementById('cancello');

  const KA = 'calendario-avvento:admin';                                              // modalità prova (tutto sbloccato, cloud spento)
  try { if (/[?&]admin=off/.test(location.search)) localStorage.removeItem(KA); } catch (e) { /* ignora */ }

  // niente cancello (accesso non impostato) oppure non verificabile: si entra direttamente
  if (!A || !A.hash || !(window.crypto && crypto.subtle)) { radice.classList.add('socio'); return; }

  let salvato = null; try { salvato = localStorage.getItem(K); } catch (e) { /* ignora */ }
  if (salvato === A.hash) { radice.classList.add('socio'); return; }                 // ha già risposto bene su questo telefono
  radice.classList.remove('socio');                                                  // (se la risposta è stata cambiata: si richiede)

  const norma = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
  async function impronta(testo) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('avvento:' + norma(testo)));
    return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
  }

  cancello.querySelector('#cancello-domanda').textContent = A.domanda || 'Chi sei?';
  const aiuto = cancello.querySelector('#cancello-aiuto'); aiuto.textContent = A.aiuto || 'Per aprire il calendario dimmi chi sei.';
  const campo = cancello.querySelector('#cancello-campo'), msg = cancello.querySelector('#cancello-msg'), form = cancello.querySelector('form');

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const h = await impronta(campo.value), admin = !!A.admin && h === A.admin;
    if (h === A.hash || admin) {
      try { localStorage.setItem(K, A.hash); if (admin) localStorage.setItem(KA, '1'); else localStorage.removeItem(KA); } catch (er) { /* ignora */ }
      msg.textContent = '';
      cancello.classList.add('apre');
      setTimeout(() => { if (admin) location.reload(); else radice.classList.add('socio'); }, 450);   // in modalità prova si ricarica: l'app parte con tutto sbloccato
    } else {
      msg.textContent = A.errore || 'Mmm… non credo di conoscerti. Riprova!';
      cancello.classList.remove('scossa'); void cancello.offsetWidth; cancello.classList.add('scossa');
      campo.select();
    }
  });
  setTimeout(() => { try { campo.focus({ preventScroll: true }); } catch (e) { /* ignora */ } }, 300);
})();
