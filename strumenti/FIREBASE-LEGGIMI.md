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

## 6. L'account di lui
Due modi, a scelta:
- **Lo crea lui** dall'app: tocca il bottone ☁️ in alto a sinistra → "Crea un account" con la sua email e una password.
- **Lo crei tu** in **Authentication → Utenti → Aggiungi utente** e gli dai email e password; lui fa solo "Accedi".

Dopo l'accesso, ogni modifica viene salvata anche online. Su un telefono nuovo basta fare "Accedi" e i dati tornano.

## Cose da sapere
- Il bottone ☁️ compare solo dopo il cancello "Chi sei?" e solo se la configurazione è stata inserita.
- Se è offline, i salvataggi aspettano e partono appena torna la connessione.
- Se cancella i dati del sito, basta rifare "Accedi" per ritrovare tutto.
- I dati vivono nel tuo progetto Firebase: li vedi in **Firestore Database** (cartella `utenti`). Se un giorno vuoi chiudere
  tutto, basta eliminare il progetto (l'app continua a funzionare sul suo telefono, senza cloud).
