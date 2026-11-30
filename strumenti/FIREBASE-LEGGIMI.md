# Salvataggio nel cloud con Firebase (una volta sola, ~10 minuti)

Serve per fare in modo che i dati che lui crea nell'app (ricette, lista della casa, lanterne, buoni riscattati…)
restino anche se cambia telefono o cancella i dati del browser. GitHub non può farlo: ospita solo i file del sito.
Senza questi passaggi l'app funziona lo stesso, ma i dati restano solo sul suo telefono.

Il piano gratuito di Firebase ("Spark") basta e avanza: non serve la carta di credito.

## 1. Crea il progetto
1. Vai su https://console.firebase.google.com e accedi col tuo account Google.
2. **Aggiungi progetto** → un nome qualsiasi (es. `calendario-avvento`) → puoi disattivare Google Analytics → **Crea**.

## 2. Attiva l'accesso con email e password
1. Menu a sinistra: **Build → Authentication → Inizia**.
2. Scheda **Metodo di accesso** → **Email/password** → attiva (solo la prima levetta) → **Salva**.

## 3. Crea il database
1. **Build → Firestore Database → Crea database**.
2. Località: `eur3 (europe-west)` va bene. Modalità: **produzione**.
3. Scheda **Regole**: cancella tutto e incolla il contenuto del file `firestore.rules` (nella cartella principale del calendario) → **Pubblica**.
   Queste regole fanno sì che ognuno possa leggere e scrivere solo i propri dati.

## 4. Prendi la configurazione
1. **Impostazioni progetto** (ingranaggio) → **Le tue app** → icona web `</>` → un nome → **Registra app** (non serve Firebase Hosting).
2. Compare un blocco `firebaseConfig = { apiKey: "...", authDomain: "...", projectId: "...", ... }`.
3. Copia quei valori dentro `contenuti.js`, in `IMPOSTAZIONI.firebase`:
   ```js
   firebase: { apiKey: "...", authDomain: "...", projectId: "...", appId: "..." },
   ```
   (Questi valori NON sono segreti: sono fatti per stare nel sito. La sicurezza la danno le regole del punto 3.)

## 5. Domini autorizzati
**Authentication → Impostazioni → Domini autorizzati** → aggiungi quello del sito, es. `tuonome.github.io`
(`localhost` c'è già, per le prove).

## 6. L'account di lui (automatico: lui non deve fare niente)
Nella configurazione del punto 4 aggiungi due righe, con una email qualunque (non serve che esista) e una password lunga a caso:
```js
firebase: { apiKey: "...", authDomain: "...", projectId: "...", appId: "...",
            utente: "lui@qualcosa-di-inventato.it", password: "una-password-lunga-e-casuale" },
```
Al primo avvio l'app crea da sola quell'account e da quel momento entra in automatico: lui non vede nessun "accedi" e i dati si salvano da soli.
Su un telefono nuovo entra con lo stesso account e ritrova tutto.
La password resta scritta nel codice del sito (che è pubblico): per questo non vanno messi dati sensibili.
(Se invece preferisci un accesso normale, lascia fuori `utente` e `password`: lui vedrà un pannello ☁️ con "Accedi / Crea un account".)

## Cose da sapere
- Il bottone ☁️ (in alto a sinistra) compare solo dopo il cancello "Chi sei?" e solo se la configurazione è stata inserita. Mostra ☁️✓ quando è tutto salvato.
- Se è offline, i salvataggi aspettano e partono appena torna la connessione.
- Se cancella i dati del sito, riaprendo l'app ritrova tutto da solo (con l'accesso normale: basta rifare "Accedi").
- I dati vivono nel tuo progetto Firebase: li vedi in **Firestore Database** (cartella `utenti`). Se un giorno vuoi chiudere
  tutto, basta eliminare il progetto (l'app continua a funzionare sul suo telefono, senza cloud).
