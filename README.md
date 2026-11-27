# 🎄 Calendario dell'Avvento digitale

Web app statica (PWA) in HTML/CSS/JS, senza build: 24 caselle che si sbloccano dal 1° al 24 dicembre, con messaggi, foto, disegni, video, file, indovinelli, quiz, buoni e mini-giochi. Si usa da Safari e si aggiunge alla schermata Home di iPhone come un'app; funziona anche offline.

## Cosa c'è nella cartella

| File | A cosa serve |
|---|---|
| `contenuti.js` | **L'unico file da modificare**: nome, anno, e i 24 contenuti (istruzioni nei commenti in cima) |
| `media/` | Foto, disegni, video e file da mostrare (vedi `media/LEGGIMI.txt`) |
| `index.html`, `style.css`, `app.js`, `giochi.js` | Pagina, stile, logica, mini-giochi |
| `sw.js`, `manifest.webmanifest`, `icons/` | Parte "app": offline, installazione, icone |
| `avvento-promemoria.ics` | Facoltativo: 24 eventi alle 8:00 per le notifiche del Calendario |
| `strumenti/` | Script per rigenerare icone e file `.ics` |

## Provarlo in locale

Dalla cartella del progetto:

```powershell
python -m http.server 8765
```

poi apri <http://localhost:8765/> (il service worker funziona solo via `http://localhost` o `https`, non aprendo il file con doppio clic).

**Modalità prova**: finché in `contenuti.js` c'è `sbloccaTutto: true` tutte le caselle sono aperte subito (e in alto compare «PROVA: tutto sbloccato»). **Prima di regalarlo e pubblicare metti `sbloccaTutto: false`.**

In alternativa, aggiungi alla fine dell'indirizzo:

- `?data=2026-12-10` simula quella data (le caselle aperte in prova si salvano a parte, non sporcano quelle vere)
- `?data=2026-12-24&reset=1` simula il 24 e azzera le caselle aperte di prova
- `?reset=1` (senza data) azzera le caselle aperte **vere**: non usarlo sul telefono di lui 😉

## Casella 0 e vista ad albero

- **Casella 0**: bottone dorato in alto, sempre aperto, con il messaggio che spiega come funziona il calendario. Si scrive in `contenuti.js` nella sezione `INTRO` (stesso formato delle altre caselle). Con `introAlPrimoAvvio: true` si apre da sola la prima volta, ma solo quando è stata scritta.
- **Due viste**: l'interruttore «Caselle / Albero» sotto il titolo cambia la visualizzazione (nell'albero i giorni sono palline appese). Lo stato è lo stesso; la scelta viene ricordata. Quella di partenza si imposta con `vistaIniziale`.

## Tipi di contenuto

`messaggio`, `foto`, `disegno`, `video` (file o YouTube), `file`, `indovinello`, `quiz`, `buono`, `link`, `gioco` (`memory`, `gratta`, `fiocchi`, `tris`), più `blocchi` per mettere più cose in una casella. Le istruzioni e i campi di ogni tipo sono nel commento in cima a `contenuti.js`. Le 24 caselle partono vuote e si riempiono insieme una alla volta.

## Pubblicare su GitHub Pages (da fare solo dopo il tuo OK)

1. **Crea il repository** su <https://github.com/new>, ad esempio `calendario-avvento`, vuoto (senza README/licenza). Con l'account gratuito, GitHub Pages richiede che sia **pubblico**: chiunque conosca l'indirizzo può vedere il sito e i file in `media/`. Usa un nome non banale e non mettere materiale davvero privato.
2. **Collega e carica** (dalla cartella del progetto):
   ```powershell
   git remote add origin https://github.com/TUO-UTENTE/calendario-avvento.git
   git push -u origin main
   ```
3. Su GitHub: **Settings → Pages → Build and deployment → Source: "Deploy from a branch" → Branch: `main` / `/ (root)` → Save**.
4. Dopo 1–2 minuti il sito è su `https://TUO-UTENTE.github.io/calendario-avvento/`. Aprilo dal tuo iPhone/Mac e controlla che si carichi.
5. **Sull'iPhone di lui** (con Safari, non Chrome): apri l'indirizzo → tasto **Condividi** → **Aggiungi alla schermata Home** → Aggiungi. Va fatto aprendo l'app una volta con internet; poi funziona anche offline. L'app installata ha uno spazio dati separato da Safari, quindi le caselle si aprono "davvero" solo da lì.
6. **Notifiche (facoltativo)**: rigenera il file con l'indirizzo vero, ricarica e fallo aprire a lui:
   ```powershell
   powershell -File strumenti\genera-ics.ps1 -Url "https://TUO-UTENTE.github.io/calendario-avvento/"
   git add avvento-promemoria.ics ; git commit -m "Promemoria con link" ; git push
   ```
   Apri `https://TUO-UTENTE.github.io/calendario-avvento/avvento-promemoria.ics` su iPhone → "Aggiungi tutti" al Calendario. (Si può anche mandare il file per messaggio/mail.) Ogni evento suona alle 8:00; per cambiare l'ora usa `-Ora 090000`.

### Modificare i contenuti dopo la pubblicazione

Cambia `contenuti.js` / aggiungi file in `media/`, poi `git add -A ; git commit -m "..." ; git push`. Il service worker prova sempre prima la rete, quindi le novità arrivano alla prossima apertura con internet (dopo 1–10 minuti dal push).

## Limiti da sapere

- Il blocco per data usa la data del telefono: chi cambia la data nelle Impostazioni può aprire in anticipo. Per una sorpresa tra innamorati basta, ma non è una vera protezione (i contenuti sono comunque nel sito).
- I **video** non vengono salvati per l'offline (Safari lo rende fragile): servono connessione. Meglio brevi e leggeri, oppure YouTube "non in elenco".
- Le foto dell'iPhone vanno ridimensionate (max ~1600 px) per caricarsi in fretta.
