/* ==========================================================================
   CONTENUTI DEL CALENDARIO  —  questo è l'unico file che devi modificare!
   ==========================================================================

   Come funziona
   -------------
   - IMPOSTAZIONI: nome, anno, titolo, ecc.
   - GIORNI: 24 elementi, uno per casella. Cambia i testi e i file a piacere.
   - Le foto/video/file/disegni vanno messi nella cartella "media/" e qui
     richiamati con il nome del file, es.  src: "media/giorno05.jpg"

   TIPI DI CASELLA  (campo "tipo")
   -------------------------------
   "messaggio"   → testo: "...", firma: "..." (facoltativa)
   "foto"        → src: "media/foto.jpg", didascalia: "..."
   "disegno"     → src: "media/disegno.png"  (oppure svg: "<svg>...</svg>"), didascalia
   "video"       → src: "media/video.mp4"  (oppure youtube: "ID_DEL_VIDEO"), didascalia
   "file"        → src: "media/qualcosa.pdf", nome: "Titolo del file", descrizione: "..."
   "indovinello" → domanda: "...", risposta: "...", suggerimento: "..." (facoltativo)
   "quiz"        → domanda: "...", opzioni: ["A","B","C"], corretta: 1 (parte da 0!),
                   commento: "..." (mostrato alla risposta giusta)
   "buono"       → testo: "Buono per una cena a lume di candela", nota: "..." (facoltativa)
   "link"        → url: "https://...", etichetta: "Apri la playlist", testo: "..."
   Ogni casella può avere anche presentazione: "un piccolo paragrafo" (compare in alto, prima del gioco o del contenuto, in corsivo).
   "gioco"       → gioco: "memory" | "gratta" | "fiocchi" | "tris" | "cuori" | "orda" | "albero" | "camino"  (vedi sotto)

   GIOCHI  (tipo: "gioco")
   -----------------------
   gioco: "memory"   → coppie: ["🎄","🎁","⭐","🦌","🍪","🔔"]   (emoji, 4-8 coppie)
                       oppure immagini: ["media/a.jpg","media/b.jpg","media/c.jpg"]
                       premio: "testo mostrato quando vince"
   gioco: "gratta"   → testo: "messaggio nascosto sotto la patina", premio: "..."
   gioco: "fiocchi"  → secondi: 20, obiettivo: 15  (prendi i fiocchi di neve!), premio: "..."
   gioco: "tris"     → premio: "..."  (tris contro il computer)
   gioco: "cuori"    → vite: 3, obiettivo: 20, premio: "..."   (obiettivo e premio sono facoltativi)
                       Sfida a sopravvivenza: tieni il dito sullo schermo e trascinalo sui cuori e baci
                       che volano in tutte le direzioni, evitando i 💔 (alcuni ti inseguono!).
                       Più passa il tempo, più tutto accelera. Se stacchi il dito perdi.
                       Si salvano il record (cuori e secondi) e il migliore di oggi.
                       Quando prendi "obiettivo" cuori compare il "premio" e si continua a giocare.
                       Facoltativi: buoni: ["💖","💋"], cattivi: ["💔"]
   gioco: "albero"   → albero 3D in ASCII art colorata su fondo nero (modello in media/albero3d.bin, ricavato da un file STL con
                       strumenti/stl-a-punti.py). Fermo è spento; tenendo premuto si accende (lucine colorate sulla superficie, stella)
                       e gira; trascinando lo si gira a mano. Il bottone "Salva come sfondo" crea l'immagine per lo schermo dell'iPhone.
                       Se manca il modello usa la foto media/albero.jpg in ASCII, se manca anche quella un albero disegnato.
                       Facoltativi: scritta: "...", suggerimento: "...", angolo: .45 (da che lato lo si vede da fermo),
                       livePhoto: "media/live/albero-live" (coppia .jpg + .mov per il bottoncino Live Photo; se manca il bottone non compare),
                       neve: true (parte già con la neve; altrimenti c'è il bottone "Aggiungi la neve"), numeroFiocchi: 110.
                       La neve compare e scende solo mentre si tocca l'albero, come le luci: da fermo l'immagine resta pulita.
   gioco: "ascii"    → come "albero" ma con una foto qualsiasi:  foto: "media/xxx.jpg"  (+ gli stessi facoltativi)
                       Facoltativi: scritta: "testo sotto l'albero", suggerimento: "testo del suggerimento"
   gioco: "camino"   → camino acceso in ASCII art: il fuoco scoppietta; tieni premuto per ravvivarlo; bottone per il crepitio (audio).
                       Facoltativi: scritta: "...", suggerimento: "..."
   gioco: "estrazione" → lista di cose da fare insieme: "Tira a sorte" ne estrae una a caso (con animazione); quelle fatte si segnano e non
                       vengono più estratte. Voci: voci: [{ icona: "🏠", testo: "Casetta di pan di zenzero", nota: "(facoltativa)" }, ...]
                       Facoltativo: invito: "Cosa facciamo?" (testo prima di tirare a sorte). Chi usa il calendario può aggiungere altre idee alla lista.
                       pagina (facoltativa, per le voci che servono): { tempo, per, ingredienti: [["farina","500 g"],...], passi: [["ciotola","..."],...], consiglio }
                       disegnetti disponibili: farina burro zucchero miele uovo zenzero cannella chiodi anice limone arancia vino succo cera stoppino
                       barattolo profumo colore termometro pallina pennello tavolozza spugna nastro pennarello cartoncino forbici colla busta penna carta
                       caramelle codette cucchiaino ciotola mattarello formine forno sac casetta biscotto pentola tazza versare candela decorata biglietto
                       collage orologio frigo stella pezzi rametto argilla cartavetrata grattugia panna lattina frusta contenitore freezer gelato
                       maglietta elastico guanti flacone spirale sacchetto lavanda martello nastroadesivo ferro
   gioco: "posti"    → lista interattiva di posti (es. dove cenare a Pisa) con FILTRI. Mentre si scelgono il contatore dei posti che corrispondono si
                       aggiorna subito, e "Scegli a caso tra questi N" ne estrae uno tra quelli. Filtri: stato (da provare / provati / preferiti),
                       tipo di cucina, prezzo, budget a testa, zona, atmosfera, tipo di serata, pratico, particolarità ✨, aperto quando (giorni,
                       pranzo/cena, fino a tardi), ultima volta che ci siete stati e voto. Fra i valori di prezzo/tipo/zona/budget basta uno
                       (pizza O pesce); atmosfera, serata, pratico, particolarità, giorni e pasti devono esserci tutti (romantico E all'aperto).
                       Si segna "provato" (con data, quante volte, voto a cuori e nota), si apre la mappa; dal telefono si aggiungono altri posti.
                       Posti fissi (tutto facoltativo tranne nome; le opzioni dei filtri compaiono da sole dai valori che scrivi):
                         { nome: "...", indirizzo: "Via ..., 12" (rende precisa la ricerca sulla mappa), tipo: ["Pizza"] (anche più di uno: ["Pizza","Pesce"]), zona: "Centro", prezzo: "€€", budget: 25 (euro a testa: se manca il prezzo lo ricava),
                           atmosfera: ["romantico","all'aperto"], serata: ["veloce","aperitivo"], pratico: ["serve prenotare","comodo a piedi"],
                           particolare: ["eventi","musica dal vivo"],   // cose speciali: serate a tema, eventi, ecc.
                           chiuso: ["lunedì"], pasti: ["pranzo","cena"] (se manca: solo cena), tardi: true (cucina aperta fino a tardi), orari: "dom–sab 12–15 19–23" (testo mostrato nella scheda),
                           nota: "...", link: "https://..." (senza link si apre Apple Maps cercando "nome + città") }
                       LE SCELTE DEI FILTRI SONO FISSE e si decidono qui (non si possono aggiungere dal telefono): categorie (tipo di cucina), zone,
                       e opzioni: { atmosfera: [...], serata: [...], pratico: [...], particolare: [...] }. Nei posti si usano solo valori di queste liste.
                       Facoltativi: citta: "Pisa", invito: "Dove ceniamo...?", vuoto: "testo quando la lista è vuota"
   gioco: "tavolata" → Suika Game con le FOTO di 10 palline (2 animali + 8 persone) al posto della frutta. Si trascina il dito e si lascia andare: due palline
                       uguali che si toccano si fondono in quella dopo (dalla prima alla decima). Una pallina non ancora scoperta si vede come "?"; la prima volta che prende parte a una fusione
                       (o nasce da una fusione) si rivela e si siede a un posto della tavolata di Natale (in alto); con tutti e 10 a tavola c'è la festa. I posti occupati restano salvati
                       sul telefono. Se la pila supera la linea tratteggiata per troppo tempo la partita finisce (si riprova, i posti restano).
                       fratelli: [ { nome: "Marco", foto: "media/fratelli/ospite-1.jpg" }, ... ]  (10 voci, in ORDINE DI FUSIONE: il primo è la pallina più
                       piccola, l'ottavo la più grande). "foto" è facoltativa: se manca si usa media/fratelli/ospite-N.jpg (N = 1..10) e, se anche
                       quello non c'è, un segnaposto natalizio. Foto QUADRATE (il viso al centro), ~200x200 px e leggere. Facoltativi: nome,
                       soprannome (scritto piccolo sotto il nome), emoji (segnaposto), suggerimento: "testo sotto la tavolata", id (se ci fossero due tavolate)
   gioco: "gattini"  → Tetris con i GATTI: ogni tessera è un gattino che prende una forma strana (testa con orecchie e baffi, corpo, coda).
                       Si completano le righe (i gatti fanno "Miao!"), la velocità aumenta ogni 10 righe. Comandi: tasti freccia/spazio, bottoni
                       sotto, oppure sul campo: trascina per spostare, tocca per girare, scatta in giù per far cadere. Il record resta sul telefono.
                       Facoltativo: suggerimento: "testo sopra il gioco"
   gioco: "quizlui"  → Quiz su di lui: nella casella c'è una piccola piattaforma. LUI scrive le domande sui propri gusti con le risposte giuste
                       ("Modifica il quiz": a scelta con 2-4 risposte e il pallino sulla giusta, oppure a risposta libera con una sola risposta);
                       poi TU fai il quiz ("Fai il quiz", domande mescolate) e vedi quanti ne ricordi. Tutto resta sul telefono; "Copia il quiz" /
                       "Incolla un quiz" portano il quiz su un altro telefono. Facoltativi: intro: "testo", suggerimenti: ["domande suggerite..."],
                       verdetti: [[100,"..."],[70,"..."],[40,"..."],[0,"..."]] (percentuale minima → frase)
   gioco: "lettera"  → una LETTERA da aprire: busta con sigillo (che batte) → si tocca → la patta si apre, la lettera esce e il testo compare riga
                       per riga, scritto in un carattere da lettering (i corsivi calligrafici di iPhone/Mac: Snell Roundhand e Bradley Hand).
                       { destinatario: "Amore mio,", testo: "primo paragrafo

secondo paragrafo (una riga vuota = nuovo paragrafo)",
                         firma: "Luca" }  Facoltativi: sigillo: "❤️" (emoji sul sigillo), invito: "Tocca il sigillo…". Finché il testo è vuoto
                       dice "ancora da scrivere". Si può richiudere la busta e riaprirla.
   gioco: "regalo"   → una SCATOLA volutamente difficile da aprire, in 6 prove stile Cooking Mama: sciogliere il fiocco (tira di lato), tagliare il nastro
                       adesivo (forbici da sinistra a destra), grattare via la carta, girare la chiave del lucchetto (cerchi col dito), staccare il
                       sigillo (tira la linguetta), far saltare il coperchio (tocca velocissimo). Ogni prova si può SBAGLIARE (tirare troppo in fretta, uscire dal nastro,
                       andare fuori tempo, girare al contrario…): si perde un cuore ❤️ e la prova riparte; con tre errori la scatola ricomincia da capo. Dentro: un BUONO che si può "usare" una volta (resta
                       salvato). buono: { titolo: "Scegli il film", testo: "senza lamentele da parte mia", nota: "...", firma: "Luca" } (tutto facoltativo).
                       Dopo l'apertura la scatola resta aperta; c'è un tasto per rifarla per divertimento.
   gioco: "zen"       → GIARDINO ZEN. Sabbia da rastrellare col dito (rastrello a 1, 3, 5 o 7 punte, con righe scavate), sassi da spostare, "onde" concentriche
                       intorno ai sassi, un fruscio leggero che segue il gesto (si può spegnere). Si può salvare come sfondo del telefono (il giardino in un vassoio
                       di legno). Di quello che si disegna restano solo i sassi e le impostazioni. Facoltativo: suggerimento: "testo sopra il giardino"
   gioco: "bouquet"   → BOUQUET IN ASCII. Una cartolina animata: un mazzo di fiori fatto di caratteri (rose, margherite, gigli, boccioli, gipsofila) che ondeggia piano, con
                       petali che cadono e piccoli luccichii; toccandolo cadono altri petali. Tavolozza (colori / oro / rosa), "Cambia i fiori" per un'altra composizione e
                       "Salva come sfondo" (immagine 1170 x 2532 del momento). Facoltativo: dedica: "Per te ❤" (scritta in basso sulla cartolina), suggerimento: "testo sopra"
   gioco: "ritratto"  → RITRATTO IN ASCII. Una foto (di base media/max.png, Max ritagliato dallo sfondo: il PNG ha la parte intorno trasparente, che nel ritratto resta vuota) trasformata in lettere, nella parola MAX o in puntini, in oro,
                       verde, bianco o a colori veri; si regolano dettaglio e luce e si può invertire. Si può scegliere un'altra foto dal telefono (non viene
                       salvata) o rimettere Max. Il riquadro tratteggiato sulla foto è la parte che finisce nello SFONDO dell'iPhone (1170 x 2532, con
                       la parte alta più scura per leggere l'orologio): si sposta toccando la foto, poi "Salva come sfondo" (foglio di condivisione di iOS).
                       Sfondo "Cuori e stelle": cuori e stelle fatti di caratteri, grandi e piccoli, sparsi dietro a Max (tasto «Cambia disposizione» per rimescolarli; si può anche togliere Max e
                       tenere solo cuori e stelle). Facoltativo: id (per tenere separate le impostazioni se il gioco compare in due caselle), nome: "Max" (chi è nella foto: appare nei tasti), deco: "cs" (parte già con i cuori e le stelle), foto: "media/max.png", sfondo: "adatta" (lo sfondo usa tutto il ritratto, per i ritagli senza sfondo; senza, usa un'inquadratura verticale), inverti: true, dett: 85, parola: "MAX" (le lettere ripetute nello stile «parola»), suggerimento: "testo sopra la foto"
   gioco: "mealprep"  → MEAL PREP. Per chi lavora spesso fuori casa e vuole risparmiare. Scheda "Settimana": si scelgono giorni e pasti da preparare (pranzi, cene) e
                       "Genera la mia settimana" propone i piatti, scegliendo tra 29 ricette adatte a essere preparate in anticipo, in modo che la settimana
                       sia equilibrata e che ogni pasto sia ancora buono il giorno in cui lo si mangia (altrimenti segna "da congelare"). Ogni pasto si può
                       cambiare, bloccare (📌) o scegliere a mano con filtri (carne, pesce, legumi, uova, senza carne) e ricerca. Scheda "Resoconto" (dashboard):
                       punteggio di equilibrio su 100, calorie, proteine, fibre e verdura a pasto, divisione carboidrati/grassi/proteine, fonti di proteine
                       della settimana, suggerimenti per migliorare, conservazione, spesa e risparmio rispetto al pranzo fuori (con contatore delle settimane
                       fatte). Scheda "Spesa": lista per reparto con quantità e costo, "ce l'ho già", "Copia la lista", prezzi modificabili. Scheda
                       "Consigli": come conservare i pasti. Ricette, quantità, prezzi e valori nutrizionali sono STIME/BOZZA scritte da Claude (nel codice:
                       MP_PASTI e MP_ING in giochi.js); il resoconto non è un consiglio medico o dietetico.
                       Facoltativo: suggerimento: "testo sopra la settimana"
   gioco: "lanterne"  → LANTERNE NEL CIELO. Un cielo notturno (luna, stelle, un gatto sulla collina) in cui si scrive un desiderio (anche una sola
                       parola, anche nessuna) e si lascia salire una lanterna con il desiderio scritto sotto. I desideri restano salvati: le
                       lanterne già lasciate continuano a fluttuare in cielo e toccandole si rilegge il desiderio. Non serve alcun contenuto.
                       Facoltativo: suggerimento: "testo sopra il cielo"
   gioco: "cucina"    → COSA CUCINO. Si toccano gli ingredienti che si hanno in casa (dispensa, frigo, verdura, carne): l'app mostra le ricette che
                       si possono fare adesso, quelle a cui manca 1 o 2 ingredienti (con scritto quali) e l'elenco di tutte, con ingredienti e passaggi.
                       "Scegli tu per me" propone una ricetta a caso tra quelle possibili. Si possono AGGIUNGERE ricette proprie (nome, ingredienti, passaggi, ingredienti principali)
                       e ingredienti propri; restano salvati sul telefono e compaiono tra quelle da cucinare. Sempre in casa: acqua, sale, olio, pepe. Le 63 ricette di base
                       (per 1 persona) sono una BOZZA scritta da Claude, da rileggere e correggere (nel codice: CUCINA_RICETTE in giochi.js).
                       Facoltativo: suggerimento: "testo sopra gli ingredienti"
   gioco: "biscotto"  → BISCOTTO DELLA FORTUNA. Un biscotto che si spezza con un tocco e fa uscire un bigliettino con un messaggio (e sei "numeri
                       fortunati" a caso). Si possono aprire biscotti all'infinito: i messaggi non si ripetono finché non sono finiti tutti, e quelli
                       già letti restano in una "raccolta" da rileggere. I 36 messaggi di base sono una BOZZA scritta da Claude, da rileggere e correggere:
                       per sostituirli passa messaggi: ["frase 1", "frase 2", ...] (anche solo 10-15 bastano).
                       Facoltativo: suggerimento: "testo sopra il biscotto"
   gioco: "relax"     → ANGOLO DI CALMA (nessun punteggio, nessuna sfida). Una finestra di notte e il gatto che dorme su una coperta: si può
                       accarezzare col dito (arrivano i cuoricini e le fusa), accendere la pioggia sul vetro e il camino che scoppietta (suoni
                       veri in media/suoni: pioggia e camino sono registrazioni CC0 ripetute senza stacco, le fusa sono sintetizzate; sotto ci sono i cursori per l'intensità e tre tipi di pioggia A/B/C) e fare la respirazione guidata (cerchio che si allarga e si stringe: inspira 4 s, espira 6 s).
                       Facoltativo: nome: "Max" (il nome del gatto), suggerimento: "testo sopra la scena"
   gioco: "buoni2048" → 2048 DEI BUONI. Il classico 2048 (si scorre col dito per unire i numeri uguali) in cui ogni numero è un BUONO DA RISCATTARE:
                       4 = il più piccolo … 2048 = il jolly (il 2 è una tessera normale). Ogni buono è NASCOSTO finché non lo si scopre UNENDO due tessere per crearlo (resta suo anche se
                       la partita finisce). Sotto la tavola c'è l'elenco dei buoni: "Riscatta" (due tocchi, per sicurezza) lo segna come usato con la data.
                       I testi di base sono una BOZZA scritta da Claude: per cambiarli passa buoni: [{ e: "🤗", t: "Titolo", n: "Nota" }, ... fino a 10, dal 4 al 2048].
                       Facoltativo: suggerimento: "testo sopra la tavola"
   gioco: "casanuova" → LISTA DEL TRASLOCO + MOBILI. Scheda "Da fare": lista completa divisa in 9 momenti (prima di firmare, contratto, utenze,
                       residenza e documenti, avvisare tutti, organizzare, il giorno, appena entrati, ricontrollo dopo qualche settimana), con spunte,
                       barra di avanzamento, conto alla rovescia (si inserisce la data) e la possibilità di AGGIUNGERE proprie voci. Con ⚠️ le voci
                       importanti/con scadenza. Scheda "Mobili": per ogni mobile stanza, budget, note e stato (da decidere → da comprare → ordinato →
                       arrivato → montato), con il totale previsto. Tutto resta sul telefono. La lista di base è in giochi.js (CASA_LISTA): si può
                       sostituire passando lista: [{ t: "Titolo", v: ["voce | chiarimento", "! voce importante"] }, ...].
                       Facoltativo: invito: "testo sopra la lista"
   gioco: "orda"     → survivor a orde con potenziamenti che si combinano da soli (stile Binding of Isaac).
                       Ci si muove trascinando il dito e si spara in automatico. A ogni livello si sceglie
                       1 di 3 potenziamenti (con 2 rilanci); ogni boss lascia un tesoro con potenziamenti rari.
                       I potenziamenti si impilano e MODIFICANO I COLPI (ventaglio, perforanti, rimbalzo, ricerca,
                       giganti, frammenti), aggiungono EFFETTI (fuoco, gelo, veleno, elettricità, esplosioni) e ARMI
                       (laser, onda d'amore, aure, boomerang, regali-mina, meteore, cannone a biscotti, famigli).
                       Tutti i danni passano dalla stessa "pipeline": gli effetti si propagano tra le armi
                       (es. fuoco + boomerang, veleno + archi elettrici, esplosioni che incendiano...).
                       3 potenziamenti della stessa famiglia = TRASFORMAZIONE (Berserker, Inferno, Era glaciale,
                       Cyborg, Orda amica, Amore eterno, Arsenale completo).
                       Nemici di 8 tipi, sempre più numerosi (fino a centinaia), accerchiamenti e 4 boss diversi
                       (Drago, Krampus, Pupazzo gigante, Robot natalizio) con schemi d'attacco propri.
                       Facoltativi: faccia: "media/lui.jpg" (la FOTO del personaggio, vedi sotto),
                       obiettivoSecondi: 180 + premio: "..." (mostrato a quel tempo, si continua),
                       giocatore: "🎅" (emoji se non c'è la foto), proiettile: "❄️", boss: "🐲" (primo boss),
                       nemici: ["👻","🦇","🧌","🧙","🐝","💣","🦠","👹"] (8 emoji, nell'ordine dei tipi)
                       Si salvano il record (tempo e uccisioni) e il migliore di oggi.
                       FOTO DEL PERSONAGGIO: metti una foto quadrata (viso al centro, ~200x200 px, JPG/PNG)
                       in media/ e scrivi  faccia: "media/lui.jpg"  nella casella. Finché non c'è, vale l'emoji.

   PIÙ COSE IN UNA CASELLA
   -----------------------
   Al posto dei campi singoli puoi usare "blocchi": [ {tipo:..}, {tipo:..} ]
   Esempio:  { giorno: 3, titolo: "Doppio regalo", blocchi: [
                 { tipo: "foto", src: "media/a.jpg" },
                 { tipo: "messaggio", testo: "Ti ricordi questo giorno?" } ] }

   Se un "src" è vuoto ("") o il file non c'è, compare un riquadro
   "qui andrà ..." al posto del contenuto: utile mentre prepari tutto.
   ========================================================================== */

const IMPOSTAZIONI = {
  nome: "",                          // es. "Marco": appare nel titolo. Vuoto = titolo generico
  da: "Luca",                        // chi regala: appare nel piccolo saluto in fondo
  anno: 2026,                        // l'anno in cui si apre il calendario
  titolo: "Calendario dell'Avvento", // titolo grande in alto
  ordineCasuale: true,               // true = caselle mescolate (sempre nello stesso modo), false = in ordine 1-24
  semeOrdine: 2026,                  // cambia questo numero per ottenere un'altra disposizione
  vistaIniziale: "caselle",          // "caselle" (griglia) o "albero" (palline sull'albero): lui poi può cambiare dal pulsante
  introAlPrimoAvvio: true,           // true = il messaggio della casella 0 si apre da solo la prima volta (se è stato scritto)
  // CANCELLO D'INGRESSO: prima di entrare si deve rispondere a una domanda (utile perché il sito è pubblico). Per cambiare la risposta:
  //   powershell -File strumenti\genera-chiave.ps1 -Risposta "la nuova risposta"   e incolla qui sotto l'hash stampato.
  // Non conta maiuscole, accenti e spazi. Resta ricordato sul telefono. Per toglierlo: accesso: null.
  // "admin" = una SECONDA risposta (la tua) che apre il calendario in modalità prova: tutte le caselle sbloccate, e il salvataggio nel cloud spento (i tuoi test restano
  //   solo su quel telefono). Per uscire dalla modalità prova: aggiungi ?admin=off in fondo all'indirizzo. Si cambia con strumenti\genera-chiave.ps1 come "hash".
  // ATTENZIONE: tiene fuori chi capita per caso, ma non è una vera cassaforte (chi sa leggere il codice può comunque guardare).
  accesso: { domanda: "Chi sei?", hash: "7e1239fbeecbe224b8a24d8e629626064a05c777e756147e4edfaecf38a16abc", admin: "60b388000c67ccdedbe293a371605c2a9d1e9ef5fd3244cb96e0e85a608fa5c9", aiuto: "Per aprire il calendario dimmi chi sei.", errore: "Mmm… non credo di conoscerti. Riprova!" },
  // SALVATAGGIO NEL CLOUD (facoltativo): copia i dati che lui crea nell'app su Firebase, così non si perdono. Segui strumenti/FIREBASE-LEGGIMI.md
  // e incolla qui la configurazione del progetto, per esempio: firebase: { apiKey: "...", authDomain: "...", projectId: "...", appId: "..." }
  // OPPURE, ancora più semplice, SENZA ACCESSO: aggiungi spazio: "avvento-2026" (e usa le regole di firestore-senza-accesso.rules): nessun account né password.
  // Aggiungi anche utente: "una-email-qualunque@esempio.it", password: "una-password-lunga" per l'ACCESSO AUTOMATICO: lui non vede nessun accesso, l'app
  // entra da sola con quell'account (lo crea al primo avvio). La password sta nel codice del sito: va bene perché i dati non sono sensibili.
  // (con null il bottone ☁️ non compare e l'app salva solo sul telefono)
  firebase: { apiKey: "AIzaSyABWAJFrN9blCgC2YkjosJMtWYJTB4iM94", authDomain: "avvento-babi.firebaseapp.com", projectId: "avvento-babi",
              appId: "1:160037025601:web:f5a278d958d4fc2d3193c0", spazio: "avvento-2026" },   // versione SENZA ACCESSO (vedi strumenti/FIREBASE-LEGGIMI.md)
  sbloccaTutto: false,                // PROVA: true = tutte le caselle aperte subito. METTI false PRIMA DI REGALARLO!
  messaggioFinale: ""  // compare dopo che apri l'ultima casella
};

// RUBRICA IN FONDO A OGNI CASELLA: una cosa al giorno. Nella casella del giorno N compare la voce N (la 1ª nella casella 1, ecc.).
// Le scrivi tu: finché una voce è vuota ("") in quella casella la rubrica non compare. Non compare nella casella 0.
const RUBRICA = {
  titolo: "24 cose che amo di te",
  voci: [
    "Il tuo umorismo", "Quando sorridi e non riesci a nasconderlo", "Come ti piaccia creare cose con le mani", "Max", "Come riesci a darti da fare oltre le difficoltà", "Come ti vesti bene",     //  1 – 6
    "I tuoi abbracci", "Quando cucini", "La tua voglia di conoscere", "Le tue chiamate in cui compari in modi sempre bizzarri", "Quanto sei altruista", "Come non hai paura di esprimerti",     //  7 – 12
    "Il rapporto con i tuoi amici", "Le tue idee imprevedibili", "Ace", "Quando non contieni la felicità", "Come tu piaccia a tutti quelli che conosco", "Il tuo viso",     // 13 – 18
    "Il fatto che pensi sempre agli altri e non riesci a non farlo", "Il tuo sorriso", "La tua empatia", "Quando mi guardi negli occhi", "Quanto mi vuoi bene", "Tutto tu"     // 19 – 24
  ]
};

// CASELLA 0: il messaggio iniziale che spiega come funziona il calendario.
// Si scrive come una casella normale (tipo + campi, oppure blocchi), ma senza "giorno": è sempre aperta.
// Finché non ha un tipo mostra "ancora vuota". Esempio:
//   const INTRO = { titolo: "Come funziona", etichetta: "Leggi prima qui", tipo: "messaggio", testo: "...", firma: "Luca" };
const INTRO = {
  titolo: "Come funziona",          // titolo dentro la finestra
  etichetta: "Leggi prima qui",     // scritta sul bottone 0 in alto
  tipo: "messaggio",
  testo: "Benvenuto in questo mio umilissimo regalino babi <3.\nMi è venuta questa piccola idea per darti un po' di intrattenimento nell'attesa del gran giorno.\n\nNon è molto, e lo dico perché so già quanto sarà bello, personale e sentito il calendario che mi hai fatto, ma volevo a modo mio cercare di dedicarti qualcosa che ti mostrasse quanto tengo a te."
};

// Le caselle sono ancora vuote: le riempiamo una alla volta insieme.
// Per riempirne una aggiungi tipo e campi, ad esempio:
//   { giorno: 5, titolo: "Il titolo", tipo: "messaggio", testo: "Il tuo messaggio" },
const GIORNI = [
  { giorno: 1, titolo: "", presentazione: "Si comincia con un albero, ma non uno qualunque: è fatto di lettere e numeri, e quando lo tocchi si accende e gira. Tieni premuto per vederlo brillare e, se ti va, salvalo come sfondo del telefono, così per tutto dicembre ti farà compagnia.", tipo: "gioco", gioco: "albero" },
  { giorno: 2, titolo: "", presentazione: "Dopo l'albero, un po' di adrenalina. Devi raccogliere più cuori e baci che puoi, evitando quelli spezzati (alcuni ti rincorrono!). Più resisti e più tutto accelera: segnati il tuo record, e poi proverò a battere io. Spoiler: ci proverò senza speranza.", tipo: "gioco", gioco: "cuori", vite: 3, obiettivo: 20 },
  { giorno: 3, titolo: "", presentazione: "Una casella pratica, per quando apri il frigo e non sai cosa farci. Tocchi gli ingredienti che hai e ti dice cosa puoi cucinare, o cosa ti manca per farlo. Ho messo parecchie ricette semplici, ma la parte migliore è che puoi aggiungere le tue: sei tu quello che cucina bene, insegnale tu.", tipo: "gioco", gioco: "cucina" },
  { giorno: 4, titolo: "", presentazione: "So che in questo periodo corri sempre, quindi ecco un angolo per fermarti: c'è Max che dorme vicino a una finestra, con la pioggia, il camino e perfino le fusa. Accarezzalo col dito, regola i suoni come preferisci e prova a respirare insieme al cerchio. Cinque minuti qui valgono più di quanto sembri.", tipo: "gioco", gioco: "relax", nome: "Max" },
  { giorno: 5, titolo: "", presentazione: "Una tavolata di Natale che si riempie a poco a poco. Trascina le palline con le facce e lasciale cadere: quando due uguali si toccano diventano quella dopo, e ogni volta che ne scopri una nuova prende posto a tavola. Riuscirai a farli sedere tutti?", tipo: "gioco", gioco: "tavolata",
    // Le 10 palline in ordine di fusione (la prima è la più piccola): Max (gatto) e Ace (cane) mangiano a lato del tavolo, poi gli 8 seduti intorno. Nomi e foto da mettere insieme.
    // Foto: media/fratelli/ospite-1.jpg ... ospite-10.jpg (vedi media/fratelli/LEGGIMI.txt); finché mancano si vedono i segnaposto.
    fratelli: [ { nome: "Max" }, { nome: "Ace" }, { nome: "Igor", soprannome: "ChecolpoBob" }, { nome: "Babi", soprannome: "DarkBabiStorm" }, { nome: "Checco" }, { nome: "Thomas", soprannome: "il muscoloso" }, { nome: "Matteo" }, { nome: "Vanessa" }, { nome: "Valentina" }, { nome: "Il padre" } ] },
  { giorno: 6, titolo: "", presentazione: "Un biscotto della fortuna, di quelli che si spezzano con un tocco, ma con messaggi tutti nostri. Ne puoi aprire quanti vuoi: non si ripetono finché non li hai letti tutti, e quelli già aperti restano in una raccolta, così non devi ricordarteli. Neanche tu, lo so, lo so.", tipo: "gioco", gioco: "biscotto" },
  { giorno: 7, titolo: "", presentazione: "Qui entriamo nella parte più importante di ogni coppia: decidere dove cenare. Ci sono tutti i posti di Pisa che ho trovato, con i filtri per cucina, prezzo, zona e tipo di serata, e un tasto che sceglie a caso quando nessuno dei due vuole decidere. Segna quelli provati e dai un voto: una mappa fatta insieme, un tavolo alla volta.", tipo: "gioco", gioco: "posti", citta: "Pisa", invito: "Dove ceniamo a Pisa?",
    categorie: ["Pizza", "Pesce", "Cucina toscana", "Sushi", "Hamburger", "Vegetariano", "Aperitivo", "Dolce", "Etnico"],
    zone: ["Centro", "Lungarno", "Piazza dei Miracoli", "Stazione", "Fuori città"],
    opzioni: {
      atmosfera: ["romantico", "vivace", "elegante", "all'aperto", "con vista", "occasione speciale"],
      serata: ["veloce", "serata lunga", "dopocena", "aperitivo", "tra amici"],
      pratico: ["serve prenotare", "senza prenotazione", "comodo a piedi", "parcheggio vicino"],
      particolare: ["eventi", "musica dal vivo", "serate a tema", "menu degustazione", "vegetariano", "senza glutine"]
    },
    // Elenco preparato con la ricerca su Maps (100 posti). Gli orari e le chiusure vanno controllati prima di uscire.
    posti: [
      { nome: "Ristorante La Buca", indirizzo: "Via Massimo D'Azeglio, 6", tipo: ["Cucina toscana"], zona: "Stazione", prezzo: "€€€", budget: 45,
        atmosfera: ["romantico"], serata: ["serata lunga"], pratico: ["serve prenotare", "parcheggio vicino"], particolare: ["vegetariano"],
        chiuso: ["domenica"], pasti: ["pranzo", "cena"], tardi: false, orari: "dom chiuso; lun 19:20–22:30; mar–sab 12:20–14:30 19:20–22:30",
        nota: "Piatti toscani creativi e mensole di vini; i clienti citano vini e ravioli.",
        link: "https://www.google.com/maps/place/Ristorante+La+Buca/data=!4m2!3m1!1s0x12d5919c24063551:0xcd2780e3ba263310" },
      { nome: "Trattoria Sant'Omobono", indirizzo: "Piazza S. Omobono, 6", tipo: ["Cucina toscana"], zona: "Centro", prezzo: "€€", budget: 25,
        atmosfera: [], serata: [], pratico: ["serve prenotare"], particolare: [],
        chiuso: [], pasti: ["pranzo", "cena"], tardi: false, orari: "dom–sab 12:30–14:30 19:30–22",
        nota: "Trattoria di piatti tipici: i clienti citano trippa e ragù e i prezzi bassi.",
        link: "https://www.google.com/maps/place/Trattoria+Sant'Omobono/data=!4m2!3m1!1s0x12d591a213d4e6b5:0xeea0e350af30cc7a" },
      { nome: "La Ghiotteria", indirizzo: "Vicolo delle Donzelle, 9", tipo: ["Cucina toscana"], zona: "Centro", prezzo: "€", budget: 15,
        atmosfera: ["all'aperto"], serata: ["veloce", "serata lunga"], pratico: ["serve prenotare"], particolare: ["vegetariano"],
        chiuso: ["mercoledì"], pasti: ["pranzo", "cena"], tardi: true, orari: "dom–mar 12–16 18:30–00; mer chiuso; gio–sab 12–16 18:30–00",
        nota: "Pasta fatta in casa e caraffe di vino in un locale intimo; citate paella e calamarata.",
        link: "https://www.google.com/maps/place/La+Ghiotteria/data=!4m2!3m1!1s0x12d591a275cfd5df:0x536c16a54251558f" },
      { nome: "Ristorante Cantina Vasari", indirizzo: "Via dei Mille, 3", tipo: ["Cucina toscana"], zona: "Piazza dei Miracoli", prezzo: "€€€", budget: 40,
        atmosfera: ["all'aperto"], serata: ["serata lunga"], pratico: ["serve prenotare"], particolare: ["vegetariano"],
        chiuso: [], pasti: ["pranzo", "cena"], tardi: false, orari: "dom–sab 12–15 19–22",
        nota: "Menù stagionale e vini locali; i clienti citano la tartare e la fiorentina.",
        link: "https://www.google.com/maps/place/Ristorante+Cantina+Vasari/data=!4m2!3m1!1s0x12d591a10d66f977:0x206701e1d1c999de" },
      { nome: "Osteria I Santi", indirizzo: "Via Santa Maria, 71", tipo: ["Cucina toscana"], zona: "Piazza dei Miracoli", prezzo: "€€", budget: 25,
        atmosfera: ["elegante", "all'aperto"], serata: ["serata lunga"], pratico: ["serve prenotare"], particolare: ["vegetariano"],
        chiuso: [], pasti: ["pranzo", "cena"], tardi: true, orari: "dom–sab 12–15 19–23",
        nota: "Specialità regionali e pasta fatta in casa; molto citato il cinghiale.",
        link: "https://www.google.com/maps/place/Osteria+I+Santi/data=!4m2!3m1!1s0x12d591a05314cdb7:0x4ec5723e1db6363" },
      { nome: "Chilometro Toscano", indirizzo: "Via Camillo Benso Cavour, 9", tipo: ["Cucina toscana"], zona: "Centro", prezzo: "€€", budget: 35,
        atmosfera: ["all'aperto"], serata: ["veloce"], pratico: ["serve prenotare"], particolare: [],
        chiuso: ["lunedì", "martedì"], pasti: ["pranzo", "cena"], tardi: true, orari: "dom 12:30–15 19:30–22:30; lun–mar chiuso; mer–gio 19–23; ven–sab 12:30–15 19:30–22:30",
        nota: "Tagliere, pici e peposo in evidenza; i recensori lodano i primi e le birre.",
        link: "https://www.google.com/maps/place/Chilometro+Toscano/data=!4m2!3m1!1s0x12d591bc3ca17925:0x8c579ef3b7442b0a" },
      { nome: "Osteria In Domo", indirizzo: "Via Santa Maria, 129", tipo: ["Cucina toscana", "Pesce"], zona: "Piazza dei Miracoli", prezzo: "€€", budget: 25,
        atmosfera: ["all'aperto"], serata: ["serata lunga"], pratico: ["serve prenotare"], particolare: ["vegetariano"],
        chiuso: ["lunedì"], pasti: ["pranzo", "cena"], tardi: false, orari: "dom 12–15 19–22; lun chiuso; mar–sab 12–15 19–22",
        nota: "Pasta, carne e pesce anche sulla terrazza sul marciapiede; citati i pici.",
        link: "https://www.google.com/maps/place/Osteria+In+Domo/data=!4m2!3m1!1s0x12d591a0db8d80c7:0x6939ed22ad45148e" },
      { nome: "Il Ristoro della Pe' Pisa", indirizzo: "Via Giosuè Carducci, 73", tipo: ["Cucina toscana"], zona: "Piazza dei Miracoli", prezzo: "€", budget: 15,
        atmosfera: ["all'aperto", "con vista"], serata: ["veloce", "serata lunga"], pratico: ["serve prenotare", "parcheggio vicino"], particolare: [],
        chiuso: ["domenica"], pasti: ["pranzo", "cena"], tardi: false, orari: "dom chiuso; lun–sab 12:30–15 19–22",
        nota: "Piatti italiani con tavoli all'aperto; molti recensori citano la vista sulla Torre.",
        link: "https://www.google.com/maps/place/Il+Ristoro+della+Pe'+Pisa/data=!4m2!3m1!1s0x12d591a3896548bf:0x2328e74f975c23d6" },
      { nome: "Osteria dei Cavalieri", indirizzo: "Via S. Frediano, 16", tipo: ["Cucina toscana", "Pesce"], zona: "Centro", prezzo: "€€€", budget: 40,
        atmosfera: ["romantico"], serata: ["serata lunga"], pratico: ["serve prenotare"], particolare: ["vegetariano"],
        chiuso: ["domenica", "mercoledì"], pasti: ["pranzo", "cena"], tardi: false, orari: "dom chiuso; lun–mar 12:15–14:10 19:45–22:10; mer chiuso; gio–sab 12:15–14:10 19:45–22:10",
        nota: "Carne e pesce con vini toscani; i recensori citano la guida Michelin e il cinghiale.",
        link: "https://www.google.com/maps/place/Osteria+dei+Cavalieri/data=!4m2!3m1!1s0x12d591a186061131:0xf8009e2e9491f4bc" },
      { nome: "Il Campano", indirizzo: "Via Domenico Cavalca, 19", tipo: ["Cucina toscana"], zona: "Centro", prezzo: "€€€", budget: 45,
        atmosfera: ["all'aperto"], serata: ["serata lunga"], pratico: ["serve prenotare"], particolare: ["vegetariano"],
        chiuso: [], pasti: ["pranzo", "cena"], tardi: true, orari: "dom 12:30–15 19–23; lun–mar 12:30–16 19–23; mer–gio 19–23; ven 19–22:30; sab 12:30–15 19–23",
        nota: "Trattoria dal 1923: i clienti citano fiorentina, pici e tagliata.",
        link: "https://www.google.com/maps/place/Il+Campano+Trattoria+con+cucina+tipica+toscana+dal+1923/data=!4m2!3m1!1s0x12d591a1f6220d4b:0x2bde492ea8a48283" },
      { nome: "Locanda Pisani all'uscio", indirizzo: "Via Marinello Nelli, 15", tipo: ["Cucina toscana"], zona: "Centro", prezzo: "€€", budget: 25,
        atmosfera: [], serata: ["serata lunga"], pratico: ["serve prenotare", "parcheggio vicino"], particolare: ["musica dal vivo"],
        chiuso: [], pasti: ["pranzo", "cena"], tardi: false, orari: "dom–sab 12–15 19–22",
        nota: "Un recensore cita le pappardelle al cinghiale con carne morbida.",
        link: "https://www.google.com/maps/place/Ristorante+Locanda+Pisani+all'uscio/data=!4m2!3m1!1s0x12d59107220c5391:0xfbaa93104fa3eeca" },
      { nome: "Ristorante Capodimonte", indirizzo: "Via del Carmine, 14", tipo: ["Cucina toscana"], zona: "Stazione", prezzo: "€€€", budget: 40,
        atmosfera: ["all'aperto"], serata: ["serata lunga"], pratico: ["serve prenotare", "parcheggio vicino"], particolare: ["vegetariano"],
        chiuso: ["lunedì"], pasti: ["pranzo", "cena"], tardi: true, orari: "dom 12–15:30 19–22:45; lun chiuso; mar 12–15 19–23; mer 12–15 19–23:30; gio 12–15 19–23; ven 12–15:30 19–00; sab 12–15:30 19–00:30",
        nota: "Piatti tradizionali italiani e carta dei vini con tavoli all'aperto; citate fiorentina e tagliata.",
        link: "https://www.google.com/maps/place/Ristorante+Capodimonte+Pisa/data=!4m2!3m1!1s0x12d591994659dedd:0x446b462e545f8231" },
      { nome: "Anita Osteria", indirizzo: "Piazza Del Pozzetto, 5", tipo: ["Cucina toscana"], zona: "Centro", prezzo: "€€", budget: 25,
        atmosfera: ["all'aperto"], serata: ["serata lunga"], pratico: ["serve prenotare"], particolare: ["vegetariano", "senza glutine"],
        chiuso: [], pasti: ["pranzo", "cena"], tardi: true, orari: "dom–sab 12:30–15 19:30–23",
        nota: "Osteria in Piazza del Pozzetto; nel menu c'è il baccalà con porri senza glutine.",
        link: "https://www.google.com/maps/place/Anita+Osteria/data=!4m2!3m1!1s0x12d591a2785a8bf7:0x4dc017cb3693e351" },
      { nome: "Osteria La Mescita", indirizzo: "Via Domenico Cavalca, 2", tipo: ["Cucina toscana"], zona: "Centro", prezzo: "€€", budget: 25,
        atmosfera: ["romantico", "all'aperto"], serata: ["serata lunga"], pratico: ["serve prenotare", "parcheggio vicino"], particolare: ["vegetariano"],
        chiuso: [], pasti: ["pranzo", "cena"], tardi: false, orari: "dom–sab 12–15:15 19–22:15",
        nota: "Osteria intima con soffitti a volta e mobili d'antiquariato; citati ragù e tagliata.",
        link: "https://www.google.com/maps/place/Osteria+La+Mescita/data=!4m2!3m1!1s0x12d591a20c34d5bb:0x58197eb2b9b0928a" },
      { nome: "L’Assaggio Ristorante", indirizzo: "Via Santa Maria, 127", tipo: ["Cucina toscana"], zona: "Piazza dei Miracoli", prezzo: "€€", budget: 25,
        atmosfera: ["all'aperto"], serata: ["veloce", "serata lunga"], pratico: ["serve prenotare"], particolare: ["vegetariano"],
        chiuso: [], pasti: ["pranzo", "cena"], tardi: true, orari: "dom–sab 11–23",
        nota: "Aperto senza pausa dalle 11 alle 23; i clienti citano anche l'attenzione all'ecosostenibilità.",
        link: "https://www.google.com/maps/place/L%E2%80%99Assaggio+Ristorante/data=!4m2!3m1!1s0x12d591c21563f9a9:0xfba38508359ec065" },
      { nome: "Ristoro Fattoria le Prata", indirizzo: "Lungarno Antonio Pacinotti, 21", tipo: ["Cucina toscana"], zona: "Lungarno", prezzo: "€€", budget: 25,
        atmosfera: ["all'aperto"], serata: ["veloce"], pratico: ["serve prenotare"], particolare: ["vegetariano"],
        chiuso: [], pasti: ["pranzo", "cena"], tardi: false, orari: "dom–sab 12–15 19–22:30",
        nota: "Pasta al dente e materie prime biologiche sul Lungarno Pacinotti.",
        link: "https://www.google.com/maps/place/Ristoro+Fattoria+le+Prata/data=!4m2!3m1!1s0x12d591261c297757:0x15138dde27038c60" },
      { nome: "Il Peperoncino", indirizzo: "Via Santa Maria, 95", tipo: ["Pizza"], zona: "Piazza dei Miracoli", prezzo: "€", budget: 15,
        atmosfera: ["all'aperto"], serata: ["veloce", "serata lunga"], pratico: ["serve prenotare"], particolare: ["vegetariano"],
        chiuso: [], pasti: ["pranzo", "cena"], tardi: true, orari: "dom–sab 11–23",
        nota: "Pasta e pizza classiche; molto citata la pasta ai frutti di mare (qualcuno lo trova turistico).",
        link: "https://www.google.com/maps/place/Il+Peperoncino/data=!4m2!3m1!1s0x12d591a0e68418a1:0xcb782019f78dcb4" },
      { nome: "Novecento Ristorante Pizzeria", indirizzo: "Piazza Felice Cavallotti", tipo: ["Pizza"], zona: "Piazza dei Miracoli", prezzo: "€", budget: 15,
        atmosfera: ["all'aperto"], serata: ["veloce", "serata lunga"], pratico: ["serve prenotare"], particolare: ["vegetariano"],
        chiuso: [], pasti: ["pranzo", "cena"], tardi: true, orari: "dom–sab 09–23",
        nota: "Ristorante-pizzeria aperto dalle 9 alle 23; citati lasagne, tiramisù e frittura.",
        link: "https://www.google.com/maps/place/NOVECENTO+Ristorante+Pizzeria/data=!4m2!3m1!1s0x12d591e15353e389:0xd3608970e46e9f00" },
      { nome: "Pizzeria il Borgo 21", indirizzo: "Via Guglielmo Oberdan, 21", tipo: ["Pizza"], zona: "Centro", prezzo: "€", budget: 15,
        atmosfera: ["all'aperto"], serata: ["veloce", "serata lunga"], pratico: ["serve prenotare"], particolare: ["vegetariano"],
        chiuso: ["martedì"], pasti: ["pranzo", "cena"], tardi: false, orari: "dom–lun 11:30–22; mar chiuso; mer–sab 11:30–22",
        nota: "Pizza con impasto leggero e cottura perfetta secondo i clienti; citati carbonara e tiramisù.",
        link: "https://www.google.com/maps/place/Ristorante+Pizzeria+il+Borgo+21/data=!4m2!3m1!1s0x12d591b4484a3683:0x60cb61c9565c6cc" },
      { nome: "Quarto d'Ora Italiano", indirizzo: "Via Santa Maria, 117", tipo: ["Pizza"], zona: "Piazza dei Miracoli", prezzo: "€", budget: 15,
        atmosfera: ["all'aperto"], serata: ["veloce", "serata lunga"], pratico: ["serve prenotare"], particolare: ["vegetariano"],
        chiuso: [], pasti: ["pranzo", "cena"], tardi: true, orari: "dom–sab 11:30–23",
        nota: "Pizze napoletane in un locale informale con tavoli all'aperto.",
        link: "https://www.google.com/maps/place/Quarto+d'Ora+Italiano/data=!4m2!3m1!1s0x12d591a0dd01a793:0xd2aa61ccfc4485e5" },
      { nome: "Kiste' - La Pizza Artigianale", indirizzo: "Via Cardinale Pietro Maffi, 36", tipo: ["Pizza"], zona: "Piazza dei Miracoli", prezzo: "€", budget: 15,
        atmosfera: ["all'aperto", "con vista"], serata: ["veloce", "serata lunga"], pratico: ["parcheggio vicino"], particolare: ["vegetariano"],
        chiuso: [], pasti: ["pranzo", "cena"], tardi: false, orari: "dom–sab 10:30–22:30",
        nota: "Pizza artigianale con vista sulla Torre; i recensori lodano anche la pasta.",
        link: "https://www.google.com/maps/place/Kiste'+-+La+Pizza+Artigianale/data=!4m2!3m1!1s0x12d591a6ea8d8385:0x6dde60d1d0c711f5" },
      { nome: "Pizzeria Aria Pisa", indirizzo: "Via della Faggiola, 1", tipo: ["Pizza"], zona: "Piazza dei Miracoli", prezzo: "€€", budget: 25,
        atmosfera: ["all'aperto"], serata: ["serata lunga"], pratico: ["serve prenotare"], particolare: [],
        chiuso: [], pasti: ["cena"], tardi: true, orari: "dom–sab 19–23:30",
        nota: "Pizza napoletana solo a cena; citato il prosecco, qualcuno trova i prezzi un po' alti.",
        link: "https://www.google.com/maps/place/Pizzeria+Aria+Pisa/data=!4m2!3m1!1s0x12d59166f4583061:0x52f04be98484541f" },
      { nome: "Pizzeria da Teresa", indirizzo: "Largo Parlascio, 34", tipo: ["Pizza"], zona: "Piazza dei Miracoli", prezzo: "€", budget: 15,
        atmosfera: ["all'aperto"], serata: ["veloce", "serata lunga"], pratico: [], particolare: [],
        chiuso: ["lunedì"], pasti: ["pranzo", "cena"], tardi: true, orari: "dom 12–23; lun chiuso; mar–sab 12–23",
        nota: "Dal 1972, ai Bagni di Nerone. Pizze in teglia, pasta e dolci casarecci in un piccolo locale; citate cecina e focaccia.",
        link: "https://www.google.com/maps/place/PIZZERIA+DA+TERESA+dal+1972+-+ai+Bagni+di+Nerone/data=!4m2!3m1!1s0x12d591a46cd8f215:0x84067c63c78fe048" },
      { nome: "Branzo | Pisa", indirizzo: "Via Ulisse Dini, 14", tipo: ["Pesce"], zona: "Centro", prezzo: "€€", budget: 25,
        atmosfera: ["all'aperto"], serata: ["veloce", "serata lunga"], pratico: ["serve prenotare"], particolare: [],
        chiuso: [], pasti: ["pranzo", "cena"], tardi: false, orari: "dom–sab 12–14:30 19–22:30",
        nota: "Pesce in chiave moderna con tavoli all'aperto; citati tartare e polpo.",
        link: "https://www.google.com/maps/place/Branzo+%7C+Pisa/data=!4m2!3m1!1s0x12d591a2383a2baf:0x4b65dc664ffcff94" },
      { nome: "Offish", indirizzo: "Via Mercanti, 3a", tipo: ["Pesce"], zona: "Centro", prezzo: "€€", budget: 35,
        atmosfera: ["all'aperto"], serata: ["serata lunga"], pratico: ["serve prenotare"], particolare: ["vegetariano"],
        chiuso: ["mercoledì"], pasti: ["pranzo", "cena"], tardi: false, orari: "dom 12–14:30 19–22; lun–mar 19–22; mer chiuso; gio 19–22; ven 19–22:30; sab 12–14:30 19–22:30",
        nota: "Pesce presentato in modo creativo, con personale cordiale secondo i recensori.",
        link: "https://www.google.com/maps/place/Offish/data=!4m2!3m1!1s0x12d59118296bc76f:0x7733c96d4aa8cb9f" },
      { nome: "Taverna Mercato", indirizzo: "Via Domenico Cavalca, 13", tipo: ["Pesce"], zona: "Centro", prezzo: "€€", budget: 25,
        atmosfera: ["all'aperto"], serata: ["veloce", "serata lunga"], pratico: [], particolare: ["musica dal vivo", "vegetariano"],
        chiuso: [], pasti: ["pranzo", "cena"], tardi: true, orari: "dom 12–15 18:30–22:30; lun–gio 12–15 19–22:30; ven 12–15 19–23; sab 12–15 18:30–23",
        nota: "Citati cacciucco e vino; atmosfera accogliente per una serata in compagnia.",
        link: "https://www.google.com/maps/place/Taverna+Mercato/data=!4m2!3m1!1s0x12d591ae5071472b:0x67d4b19646b2d152" },
      { nome: "Mare Pesce e Vino", indirizzo: "Via delle Lenze, 35", tipo: ["Pesce"], zona: "Fuori città", prezzo: "€€", budget: 35,
        atmosfera: [], serata: ["serata lunga"], pratico: ["serve prenotare", "parcheggio vicino"], particolare: [],
        chiuso: ["lunedì"], pasti: ["pranzo", "cena"], tardi: false, orari: "dom 12:30–15 19:30–22:30; lun chiuso; mar–ven 19:30–22:30; sab 12:30–15 19:30–22:30",
        nota: "Paccheri al ragù di mare e frittura citati dai clienti.",
        link: "https://www.google.com/maps/place/Mare+Pesce+e+Vino/data=!4m2!3m1!1s0x12d5919c91af83a5:0xf0546108aea623cc" },
      { nome: "Alla maniera di Grace Ristofritto", indirizzo: "Vicolo del Poschi, 7", tipo: ["Pesce"], zona: "Centro", prezzo: "€€", budget: 25,
        atmosfera: ["all'aperto"], serata: ["veloce", "serata lunga"], pratico: ["serve prenotare"], particolare: ["vegetariano"],
        chiuso: ["domenica", "lunedì", "martedì", "mercoledì"], pasti: ["cena"], tardi: false, orari: "dom–mer chiuso; gio–sab 18:30–22:30",
        nota: "Ristofritto aperto solo da giovedì a sabato; un cliente lo giudica il miglior fritto mangiato.",
        link: "https://www.google.com/maps/place/Alla+maniera+di+Grace+Ristofritto/data=!4m2!3m1!1s0x12d59199217940f7:0xe6883e0a97c2ca23" },
      { nome: "Hostaria Le Repubbliche Marinare", indirizzo: "Vicolo Ricciardi, 8", tipo: ["Pesce"], zona: "Centro", prezzo: "€€€", budget: 45,
        atmosfera: ["romantico"], serata: ["serata lunga"], pratico: ["serve prenotare"], particolare: ["vegetariano"],
        chiuso: ["lunedì"], pasti: ["pranzo", "cena"], tardi: false, orari: "dom 12:30–14 19–22; lun chiuso; mar 19–22; mer–sab 12:30–14 19–22",
        nota: "Ostriche, pasta e pesce alla griglia in un locale pieno di oggetti d'antiquariato.",
        link: "https://www.google.com/maps/place/Hostaria+Le+Repubbliche+Marinare+Pisa/data=!4m2!3m1!1s0x12d5919f0e241333:0xa1ad6f2d7b4dfaaa" },
      { nome: "Trattoria La Tortuga", indirizzo: "Via Lucchese, 33/A", tipo: ["Pesce"], zona: "Centro", prezzo: "€€€", budget: 45,
        atmosfera: ["romantico", "all'aperto"], serata: ["serata lunga"], pratico: ["serve prenotare", "parcheggio vicino"], particolare: [],
        chiuso: ["domenica"], pasti: ["pranzo", "cena"], tardi: true, orari: "dom chiuso; lun–sab 12:30–15 19:30–23",
        nota: "Pesce fresco e giardino citati dai clienti; sulla Via Lucchese, appena fuori dalle mura.",
        link: "https://www.google.com/maps/place/Trattoria+La+Tortuga/data=!4m2!3m1!1s0x12d591a57d9e1779:0xf06bf805553f5da0" },
      { nome: "Il Peschereccio - Osteria Marina", indirizzo: "Via della Repubblica Pisana, 62", tipo: ["Pesce"], zona: "Fuori città", prezzo: "€€", budget: 30,
        atmosfera: ["all'aperto"], serata: ["serata lunga"], pratico: ["serve prenotare", "parcheggio vicino"], particolare: [],
        chiuso: ["lunedì"], pasti: ["pranzo", "cena"], tardi: false, orari: "dom 12–15 19–22:30; lun chiuso; mar–sab 12–15 19–22:30",
        nota: "Marina di Pisa: citati antipasto, spaghetti allo scoglio e tramonto.",
        link: "https://www.google.com/maps/place/Il+Peschereccio+-+Osteria+Marina/data=!4m2!3m1!1s0x12d595715c73f293:0x483cc766ee915beb" },
      { nome: "Ristorante Da Gino", indirizzo: "Via Curzolari, 2", tipo: ["Pesce"], zona: "Fuori città", prezzo: "€€€", budget: 55,
        atmosfera: ["romantico"], serata: ["serata lunga"], pratico: ["serve prenotare", "parcheggio vicino"], particolare: [],
        chiuso: ["lunedì", "martedì"], pasti: ["pranzo", "cena"], tardi: false, orari: "dom 12:30–14:15 19:30–22; lun–mar chiuso; mer–sab 12:30–14:15 19:30–22",
        nota: "Marina di Pisa, locale familiare dal 1962: frittura di pesce e risotto alla marinara.",
        link: "https://www.google.com/maps/place/Ristorante+%22Da+Gino%22/data=!4m2!3m1!1s0x12d595835354ac57:0xc5d1be26d043eab9" },
      { nome: "Frontemare Bistrot", indirizzo: "Via della Repubblica Pisana, 24", tipo: ["Pesce", "Aperitivo"], zona: "Fuori città", prezzo: "€€", budget: 35,
        atmosfera: ["all'aperto"], serata: ["veloce", "serata lunga", "aperitivo"], pratico: ["serve prenotare", "parcheggio vicino"], particolare: [],
        chiuso: ["martedì"], pasti: ["pranzo", "cena"], tardi: true, orari: "dom–lun 12–15 18–00; mar chiuso; mer–sab 12–15 18–00",
        nota: "Marina di Pisa: bistrot di pesce con cocktail e aperitivo; citato il tramonto.",
        link: "https://www.google.com/maps/place/Frontemare+Bistrot/data=!4m2!3m1!1s0x12d595005275da75:0x71a4411757e4541a" },
      { nome: "Nishiki Koi Sushi & Fusion", indirizzo: "Via Volturno, 23", tipo: ["Sushi"], zona: "Centro", prezzo: "€€", budget: 35,
        atmosfera: ["all'aperto"], serata: [], pratico: ["serve prenotare"], particolare: ["vegetariano"],
        chiuso: ["lunedì"], pasti: ["pranzo", "cena"], tardi: false, orari: "dom 12–14:30 19–22:30; lun chiuso; mar–sab 12–14:30 19–22:30",
        nota: "Sushi e fusion; i recensori parlano di piatti ben presentati e porzioni buone.",
        link: "https://www.google.com/maps/place/NISHIKI+KOI+Sushi+%26+Fusion/data=!4m2!3m1!1s0x12d591756d4380ed:0x24b35d376cdacc4d" },
      { nome: "Miu Fish", indirizzo: "Viale delle Cascine, 18/22", tipo: ["Sushi"], zona: "Centro", prezzo: "€€", budget: 25,
        atmosfera: ["all'aperto"], serata: ["serata lunga"], pratico: ["serve prenotare", "parcheggio vicino"], particolare: [],
        chiuso: [], pasti: ["pranzo", "cena"], tardi: true, orari: "dom–sab 12–15 19–23",
        nota: "Sushi e altri piatti giapponesi, anche con menù all you can eat.",
        link: "https://www.google.com/maps/place/Miu+Fish/data=!4m2!3m1!1s0x12d591779c1c32a9:0xe2e69e5a0842c7e5" },
      { nome: "Ristorante Giapponese IJY", indirizzo: "Lungarno Galileo Galilei, 26", tipo: ["Sushi"], zona: "Lungarno", prezzo: "€€", budget: 25,
        atmosfera: ["elegante"], serata: ["serata lunga"], pratico: ["serve prenotare"], particolare: ["vegetariano"],
        chiuso: [], pasti: ["pranzo", "cena"], tardi: true, orari: "dom–sab 12–14:45 19–23",
        nota: "Sushi, sashimi, ramen e tempura sul Lungarno; molto citato l'all you can eat.",
        link: "https://www.google.com/maps/place/Ristorante+Giapponese+IJY/data=!4m2!3m1!1s0x12d5919858db7827:0xece7550d79ef99b0" },
      { nome: "I Sushi ristorante giapponese", indirizzo: "Lungarno Mediceo, 66", tipo: ["Sushi"], zona: "Lungarno", prezzo: "€€", budget: 25,
        atmosfera: [], serata: ["serata lunga"], pratico: ["serve prenotare", "parcheggio vicino"], particolare: [],
        chiuso: ["lunedì"], pasti: ["pranzo", "cena"], tardi: true, orari: "dom 12–15 18:30–23; lun chiuso; mar 12–15 19–22:30; mer 12–15 19–23; gio 12–15 19–23:30; ven–sab 11:45–15 19–23:30",
        nota: "Giapponese sul Lungarno Mediceo; un cliente lo definisce il suo preferito.",
        link: "https://www.google.com/maps/place/I+sushi+ristorante+giapponese/data=!4m2!3m1!1s0x12d591d06092e16d:0x9cea4dfc18a0f412" },
      { nome: "MIC Ramen Pisa", indirizzo: "Viale Francesco Bonaini, 115", tipo: ["Sushi"], zona: "Stazione", prezzo: "€", budget: 15,
        atmosfera: [], serata: ["veloce"], pratico: ["serve prenotare"], particolare: ["vegetariano"],
        chiuso: [], pasti: ["pranzo", "cena"], tardi: false, orari: "dom–sab 11:45–14:45 18:45–22:45",
        nota: "Ramen (cucina giapponese, non sushi puro); location a tema nerd e porzioni abbondanti.",
        link: "https://www.google.com/maps/place/MIC+RAMEN+Pisa/data=!4m2!3m1!1s0x12d5910e9d5603a3:0xb36478c2a9d3913b" },
      { nome: "Il Casale hamburgeria toscana", indirizzo: "Lungarno Galileo Galilei, 30", tipo: ["Hamburger", "Cucina toscana"], zona: "Lungarno", prezzo: "€", budget: 15,
        atmosfera: [], serata: [], pratico: ["parcheggio vicino"], particolare: [],
        chiuso: ["mercoledì"], pasti: ["pranzo", "cena"], tardi: true, orari: "dom 18:30–22:30; lun–mar 11:30–15 18:30–22:30; mer chiuso; gio 11:30–14:30 18:30–22:30; ven 11:30–15:30 17:30–22:30; sab 11:30–15 18:30–23",
        nota: "Hamburgeria toscana sul Lungarno; i clienti lodano panini e fritti.",
        link: "https://www.google.com/maps/place/IL+CASALE+hamburgeria+toscana/data=!4m2!3m1!1s0x12d591f409c29905:0x5cb460b0f80d060f" },
      { nome: "Malvee’s Grill Burger", indirizzo: "Lungarno Mediceo, 61", tipo: ["Hamburger"], zona: "Lungarno", prezzo: "€", budget: 6,
        atmosfera: [], serata: ["veloce", "serata lunga"], pratico: ["parcheggio vicino"], particolare: ["vegetariano"],
        chiuso: [], pasti: ["pranzo", "cena"], tardi: true, orari: "dom 11–00:30; lun 09–00:30; mar–gio 11–00:30; ven 14:30–00:30; sab 11–00:30",
        nota: "Burger grill halal aperto fino a mezzanotte e mezza.",
        link: "https://www.google.com/maps/place/Malvee%E2%80%99s+Grill+Burger/data=!4m2!3m1!1s0x12d591bd0d82aa67:0xea7c8b26be4619ff" },
      { nome: "Beersteccheria Mediceo", indirizzo: "Piazza Cairoli, 13", tipo: ["Hamburger"], zona: "Centro", prezzo: "€€€", budget: 40,
        atmosfera: ["all'aperto"], serata: ["veloce"], pratico: ["serve prenotare", "parcheggio vicino"], particolare: ["vegetariano"],
        chiuso: [], pasti: ["pranzo", "cena"], tardi: true, orari: "dom–sab 12:30–14:30 19–23",
        nota: "Carne e birra: panini, fritture e birre artigianali in un locale informale con mattoni a vista.",
        link: "https://www.google.com/maps/place/Beersteccheria+Mediceo+-+Carne+e+birra/data=!4m2!3m1!1s0x12d591987d742e57:0x7352fc111ca7a50b" },
      { nome: "Mezzadria Tuscany Burger", indirizzo: "Via Luigi Bianchi, 70", tipo: ["Hamburger"], zona: "Piazza dei Miracoli", prezzo: "€", budget: 15,
        atmosfera: ["all'aperto"], serata: ["veloce", "serata lunga"], pratico: ["parcheggio vicino"], particolare: [],
        chiuso: ["lunedì"], pasti: ["pranzo", "cena"], tardi: false, orari: "dom 19–22:30; lun chiuso; mar–sab 12–15 19–22:30",
        nota: "Panini gourmet, insalate e fritti di buona qualità secondo i clienti.",
        link: "https://www.google.com/maps/place/Mezzadria+Tuscany+Burger+-+Pisa/data=!4m2!3m1!1s0x12d591aaff429cc5:0xd77c133dda9283c4" },
      { nome: "Gramigna", indirizzo: "Piazza S. Felice, 5", tipo: ["Hamburger"], zona: "Centro", prezzo: "€", budget: 15,
        atmosfera: ["all'aperto"], serata: ["veloce", "serata lunga"], pratico: [], particolare: ["vegetariano"],
        chiuso: [], pasti: ["cena"], tardi: true, orari: "dom–gio 19–01; ven–sab 19–01:30",
        nota: "Pub con panini e birre, aperto fino all'una; un cliente cita un conto sopra i 15 € a testa.",
        link: "https://www.google.com/maps/place/Gramigna/data=!4m2!3m1!1s0x12d591a23bc24a45:0xda3935c3dae42962" },
      { nome: "Vegan come koala", indirizzo: "Via l'Arancio, 21", tipo: ["Vegetariano"], zona: "Centro", prezzo: "€", budget: 6,
        atmosfera: [], serata: ["veloce"], pratico: [], particolare: ["vegetariano"],
        chiuso: ["domenica"], pasti: ["pranzo", "cena"], tardi: false, orari: "dom 12–16; lun–gio 12–20:30; ven 12–21; sab 12–20:30",
        nota: "Panini vegani (seitan, piadina) e prodotti bio in un piccolo locale; cena presto, fino alle 20:30.",
        link: "https://www.google.com/maps/place/Vegan+come+koala/data=!4m2!3m1!1s0x12d591a1cb736d9d:0x50ac1f119d04fefe" },
      { nome: "Ristoro Dantesca", indirizzo: "P.za Dante Alighieri, 8", tipo: ["Vegetariano", "Cucina toscana"], zona: "Centro", prezzo: "€€", budget: 25,
        atmosfera: ["all'aperto"], serata: ["veloce", "serata lunga"], pratico: ["parcheggio vicino"], particolare: ["vegetariano"],
        chiuso: ["martedì", "mercoledì"], pasti: ["pranzo", "cena"], tardi: false, orari: "dom–lun 11–22; mar chiuso; mer 11–17; gio–sab 11–22:30",
        nota: "Cucina toscana con tartufo fresco e opzioni vegetariane e vegane; citati formaggi vegani e pici.",
        link: "https://www.google.com/maps/place/Ristoro+Dantesca+toscana+tartufo+fresco+vegetariana+vegana/data=!4m2!3m1!1s0x12d591a1c6b65aa1:0xc4d821ea92fea564" },
      { nome: "JEFFER cocktails & friends", indirizzo: "Lungarno Mediceo, 24", tipo: ["Aperitivo"], zona: "Lungarno", prezzo: "€", budget: 15,
        atmosfera: ["all'aperto"], serata: ["aperitivo"], pratico: [], particolare: [],
        chiuso: [], pasti: ["cena"], tardi: true, orari: "dom–gio 18–01; ven–sab 18–02",
        nota: "Cocktail bar sul Lungarno; i recensori citano ambiente e aperitivo.",
        link: "https://www.google.com/maps/place/JEFFER+cocktails+%26+friends/data=!4m2!3m1!1s0x12d5911e01a2d91b:0x1d9b21aebcf4468f" },
      { nome: "Spritzmania", indirizzo: "Piazza Cairoli, 2", tipo: ["Aperitivo"], zona: "Lungarno", prezzo: "€", budget: 6,
        atmosfera: ["all'aperto"], serata: ["aperitivo"], pratico: [], particolare: [],
        chiuso: [], pasti: ["cena"], tardi: true, orari: "dom–sab 17–00",
        nota: "Aperitivo e apericena con taglieri in Piazza Cairoli.",
        link: "https://www.google.com/maps/place/SPRITZMANIA/data=!4m2!3m1!1s0x12d591636b825c2f:0xef37a95adf6f2d6f" },
      { nome: "Tree", indirizzo: "Via San Francesco, 90", tipo: ["Aperitivo"], zona: "Centro", prezzo: "€", budget: 6,
        atmosfera: ["all'aperto"], serata: ["aperitivo"], pratico: [], particolare: [],
        chiuso: ["lunedì", "martedì"], pasti: ["cena"], tardi: true, orari: "dom 18–01; lun–mar chiuso; mer–gio 18–01; ven–sab 18–01:30",
        nota: "Cocktail e vini, con l'aperitivo come punto forte per i recensori.",
        link: "https://www.google.com/maps/place/Tree/data=!4m2!3m1!1s0x12d591a2507dd2ad:0xe86354ca22f80b98" },
      { nome: "Las Volta", indirizzo: "Via Domenico Cavalca, 17", tipo: ["Aperitivo"], zona: "Centro", prezzo: "€", budget: 6,
        atmosfera: ["all'aperto"], serata: ["aperitivo"], pratico: [], particolare: [],
        chiuso: ["lunedì"], pasti: ["cena"], tardi: true, orari: "dom 17–01; lun chiuso; mar–mer 17–01; gio 17–01:30; ven–sab 17–02",
        nota: "Cocktail bar con apericena e taglieri; un cliente cita 7 € per bevuta e aperitivo.",
        link: "https://www.google.com/maps/place/Las+Volta+cocktailbar+apericena+taglieri+%F0%9F%8D%95/data=!4m2!3m1!1s0x12d591a20ff36f31:0x978952e96effe9a2" },
      { nome: "Baribaldi Pisa", indirizzo: "Piazza Garibaldi, 8", tipo: ["Aperitivo"], zona: "Centro", prezzo: "€", budget: 6,
        atmosfera: ["all'aperto"], serata: ["aperitivo"], pratico: [], particolare: [],
        chiuso: [], pasti: ["pranzo", "cena"], tardi: true, orari: "dom 12–00; lun 12–22; mar–mer 12–22:30; gio 12–00; ven–sab 12–02",
        nota: "Aperitivo e taglieri in Piazza Garibaldi; citato il Negroni.",
        link: "https://www.google.com/maps/place/Baribaldi+Pisa/data=!4m2!3m1!1s0x12d58dfe010fb7e7:0x73c8ea3cacfca435" },
      { nome: "Quanto Basta", indirizzo: "Via Palestro, 37", tipo: ["Aperitivo"], zona: "Centro", prezzo: "€€€", budget: 45,
        atmosfera: ["romantico", "all'aperto"], serata: ["serata lunga"], pratico: ["serve prenotare"], particolare: ["menu degustazione", "vegetariano"],
        chiuso: ["lunedì"], pasti: ["pranzo", "cena"], tardi: true, orari: "dom 12:30–14:30 19–23:30; lun chiuso; mar–ven 19–23:30; sab 12:30–14:30 19–23:30",
        nota: "Ristorante di tapas con vini a degustazione; i clienti citano vini e materie prime.",
        link: "https://www.google.com/maps/place/Quanto+Basta/data=!4m2!3m1!1s0x12d5ebe6f1697dbf:0x9203525eb2df8fb2" },
      { nome: "La Bottega del Gelato", indirizzo: "Piazza Garibaldi, 11", tipo: ["Dolce"], zona: "Centro",
        atmosfera: ["all'aperto"], serata: ["veloce"], pratico: [], particolare: [],
        chiuso: [], pasti: ["pranzo", "cena"], tardi: true, orari: "dom–sab 11–01",
        nota: "Coni e granite con tavolini sulla piazza, aperto fino all'una; citata la meringa.",
        link: "https://www.google.com/maps/place/La+Bottega+del+Gelato/data=!4m2!3m1!1s0x12d591989df91ffd:0x692dcf8b1ae80285" },
      { nome: "Gelateria Dolci Veleni", indirizzo: "Via Fiorentina, 537", tipo: ["Dolce"], zona: "Fuori città",
        atmosfera: [], serata: ["veloce"], pratico: ["parcheggio vicino"], particolare: ["senza glutine"],
        chiuso: [], pasti: ["pranzo", "cena"], tardi: true, orari: "dom 10:30–13 16–00; lun–sab 16–00",
        nota: "Gelateria aperta fino a mezzanotte; i clienti citano la brioche gluten free.",
        link: "https://www.google.com/maps/place/Gelateria+Dolci+Veleni/data=!4m2!3m1!1s0x12d58e064c75ec57:0x6dc74437d2c4005d" },
      { nome: "Locanda Sant'Agata", indirizzo: "Via del Brennero, 7/c", tipo: ["Cucina toscana"], zona: "Fuori città", prezzo: "€€€", budget: 55,
        atmosfera: ["romantico"], serata: [], pratico: ["serve prenotare", "parcheggio vicino"], particolare: ["menu degustazione"],
        chiuso: ["martedì"], pasti: ["pranzo", "cena"], tardi: false, orari: "dom–lun 12:30–15 19:30–22:30; mar chiuso; mer–sab 12:30–15 19:30–22:30",
        nota: "San Giuliano Terme: i recensori citano degustazione, guida Michelin e il piccione.",
        link: "https://www.google.com/maps/place/Locanda+Sant'Agata+-+Ristorante/data=!4m2!3m1!1s0x12d591af57472fe3:0x26ecfa7376253f19" },
      { nome: "Osteria dell'Usignolo", indirizzo: "Via I. Lazzeri Ghezzano, 8", tipo: ["Cucina toscana"], zona: "Fuori città", prezzo: "€€€", budget: 45,
        atmosfera: ["romantico", "all'aperto"], serata: ["serata lunga"], pratico: ["serve prenotare", "parcheggio vicino"], particolare: [],
        chiuso: ["martedì"], pasti: ["pranzo", "cena"], tardi: true, orari: "dom 12:30–16:30 20–23; lun 20–23; mar chiuso; mer–sab 20–23",
        nota: "Ghezzano: citati vini, antipasti e dolci (panna cotta al limone, torta al cioccolato).",
        link: "https://www.google.com/maps/place/Osteria+dell'Usignolo/data=!4m2!3m1!1s0x12d58ffd7a00b801:0xef72ae9be0aa04b2" },
      { nome: "Trattoria Sora Bruna", indirizzo: "Viale Boboli, 9", tipo: ["Cucina toscana"], zona: "Fuori città", prezzo: "€€", budget: 25,
        atmosfera: ["all'aperto"], serata: ["veloce", "serata lunga"], pratico: ["serve prenotare", "parcheggio vicino"], particolare: ["musica dal vivo", "vegetariano"],
        chiuso: ["lunedì"], pasti: ["pranzo", "cena"], tardi: true, orari: "dom 13–14:30 20–00; lun chiuso; mar–ven 12–14:30 20–00; sab 13–14:30 20–00",
        nota: "San Giuliano Terme: cucina casalinga, citati tortelli e bistecca; cena fino a mezzanotte.",
        link: "https://www.google.com/maps/place/Trattoria+Sora+Bruna/data=!4m2!3m1!1s0x12d58f4f83bf87ef:0x5e9b638e48a51200" },
      { nome: "La Vecchia Cascina", indirizzo: "Via San Biagio, 68", tipo: ["Cucina toscana", "Pizza"], zona: "Fuori città", prezzo: "€€", budget: 25,
        atmosfera: ["all'aperto"], serata: ["veloce", "serata lunga"], pratico: ["serve prenotare", "parcheggio vicino"], particolare: ["vegetariano"],
        chiuso: [], pasti: ["pranzo", "cena"], tardi: true, orari: "dom–sab 12–15 19–23",
        nota: "Pizza e piatti toscani in un ex casolare del '600, con giardino.",
        link: "https://www.google.com/maps/place/La+Vecchia+Cascina/data=!4m2!3m1!1s0x12d591fce6e6f0ff:0x2786682502fe6a35" },
      { nome: "Gyo Gyo - Ravioleria & Cocktail", indirizzo: "Via Marinello Nelli, 8", tipo: ["Sushi"], zona: "Piazza dei Miracoli", prezzo: "€", budget: 6,
        atmosfera: [], serata: ["serata lunga"], pratico: ["parcheggio vicino"], particolare: ["musica dal vivo", "vegetariano"],
        chiuso: [], pasti: ["pranzo", "cena"], tardi: true, orari: "dom 12–15 19–01; lun–sab 12–15 19–00",
        nota: "Ravioleria con cocktail; i clienti lodano i ravioli di maiale e gamberetti.",
        link: "https://www.google.com/maps/place/Gyo+Gyo-+Ravioleria+%26+Cocktail/data=!4m2!3m1!1s0x12d591dab70393e5:0x3ae0bab8217fbfd4" },
      { nome: "Kabuto Ramen & Bistrot", indirizzo: "Via Cammeo Carlo Salomone, 32", tipo: ["Sushi"], zona: "Piazza dei Miracoli", prezzo: "€€", budget: 25,
        atmosfera: [], serata: [], pratico: ["serve prenotare", "parcheggio vicino"], particolare: ["vegetariano"],
        chiuso: ["domenica"], pasti: ["cena"], tardi: false, orari: "dom chiuso; lun–gio 20–21:10; ven 20–21:30; sab 19–21:30",
        nota: "Ramen e gyoza; a cena la cucina è aperta solo circa un'ora (dalle 20 alle 21:10 nei feriali).",
        link: "https://www.google.com/maps/place/Kabuto+Ramen+%26+Bistrot/data=!4m2!3m1!1s0x12d59112f137631d:0x17c10d88de793ead" },
      { nome: "Ristorante Greco Itaca", indirizzo: "Via Battichiodi, 10", tipo: ["Etnico"], zona: "Centro", prezzo: "€€", budget: 25,
        atmosfera: ["romantico"], serata: ["serata lunga"], pratico: ["serve prenotare"], particolare: ["vegetariano"],
        chiuso: [], pasti: ["pranzo", "cena"], tardi: true, orari: "dom–lun 19:30–00; mar–sab 12:30–14:30 19:30–00",
        nota: "Ristorante greco aperto fino a mezzanotte; i clienti citano ambiente e antipasti.",
        link: "https://www.google.com/maps/place/Ristorante+Greco+Itaca/data=!4m2!3m1!1s0x12d591a28b628d25:0x45ea6d9596c9dbf9" },
      { nome: "Makedonia Pisa", indirizzo: "Via S. Martino, 39", tipo: ["Etnico"], zona: "Centro", prezzo: "€€", budget: 25,
        atmosfera: ["romantico", "all'aperto"], serata: [], pratico: ["serve prenotare"], particolare: ["vegetariano"],
        chiuso: ["lunedì"], pasti: ["cena"], tardi: true, orari: "dom 19–23:30; lun chiuso; mar–sab 19–23",
        nota: "Ristorante greco solo a cena (dalle 19); chiuso il lunedì.",
        link: "https://www.google.com/maps/place/Makedonia+Pisa/data=!4m2!3m1!1s0x12d591998d118903:0xcec064498067c91a" },
      { nome: "Cereria Alle Porte", indirizzo: "Viale Francesco Bonaini, 1", tipo: ["Pizza"], zona: "Stazione", prezzo: "€", budget: 15,
        atmosfera: [], serata: ["veloce", "serata lunga"], pratico: ["serve prenotare", "parcheggio vicino"], particolare: [],
        chiuso: ["lunedì"], pasti: ["cena"], tardi: true, orari: "dom 19:30–23; lun chiuso; mar–ven 19:30–23; sab 19:30–23:30",
        nota: "Pizza solo a cena; citati antipasti e taglieri, personale cordiale.",
        link: "https://www.google.com/maps/place/Cereria+Alle+Porte/data=!4m2!3m1!1s0x12d5919a66e1bf11:0x128a88fdd2c2e328" },
      { nome: "Pomodoro & Mozzarella - Pizza & Ristò", indirizzo: "Via Cesare Battisti, 14 N", tipo: ["Pizza"], zona: "Stazione", prezzo: "€€", budget: 25,
        atmosfera: ["all'aperto"], serata: ["serata lunga"], pratico: ["serve prenotare", "parcheggio vicino"], particolare: ["musica dal vivo", "vegetariano", "senza glutine"],
        chiuso: [], pasti: ["pranzo", "cena"], tardi: true, orari: "dom 19–23; lun–ven 12–14:30 19–23; sab 19–23",
        nota: "Pizza napoletana con impasto leggero e pizze gourmet; citate le zeppole senza glutine.",
        link: "https://www.google.com/maps/place/Pomodoro+%26+Mozzarella+-+Pizza+%26+Rist%C3%B2/data=!4m2!3m1!1s0x12d591a21bac86d5:0x5dec27585ea4a1d8" },
      { nome: "La Taverna di Pulcinella", indirizzo: "Via Garofani, 10", tipo: ["Pizza"], zona: "Stazione", prezzo: "€", budget: 15,
        atmosfera: ["all'aperto"], serata: ["veloce", "serata lunga"], pratico: ["serve prenotare"], particolare: ["vegetariano"],
        chiuso: ["lunedì"], pasti: ["pranzo", "cena"], tardi: false, orari: "dom 12–15 18:30–22; lun chiuso; mar–mer 12–15 18:30–22; gio 12–15 18–22; ven–sab 12–15 18:30–22",
        nota: "Pizze napoletane anche vegane e tiramisù fatto in casa; chiuso il lunedì.",
        link: "https://www.google.com/maps/place/La+Taverna+di+Pulcinella/data=!4m2!3m1!1s0x12d59198d3be8d23:0x8e0ae4983bbbd931" },
      { nome: "Fuori di Zucca", indirizzo: "Via Giordano Bruno, 53", tipo: ["Pizza"], zona: "Stazione", prezzo: "€", budget: 15,
        atmosfera: ["all'aperto"], serata: ["serata lunga"], pratico: ["serve prenotare"], particolare: ["vegetariano"],
        chiuso: ["mercoledì"], pasti: ["cena"], tardi: true, orari: "dom 19–22:30; lun 18:30–22:30; mar 19–22:30; mer chiuso; gio 19–22:30; ven–sab 19–23",
        nota: "Pizze e taglieri apprezzati; un cliente cita 70 € in due con due pizze e una bottiglia di vino.",
        link: "https://www.google.com/maps/place/Fuori+di+Zucca/data=!4m2!3m1!1s0x12d591079bbcccfb:0x88b7e11326ddbb81" },
      { nome: "Pizzeria Fratelli D’Auria", indirizzo: "Via Giuseppe Montanelli, 18", tipo: ["Pizza"], zona: "Stazione", prezzo: "€€", budget: 25,
        atmosfera: ["all'aperto"], serata: ["veloce", "serata lunga"], pratico: ["serve prenotare"], particolare: ["vegetariano"],
        chiuso: [], pasti: ["cena"], tardi: false, orari: "dom–sab 18:45–22:30",
        nota: "Pizzeria aperta solo la sera (18:45–22:30) tutti i giorni.",
        link: "https://www.google.com/maps/place/Pizzeria+Fratelli+D%E2%80%99Auria/data=!4m2!3m1!1s0x12d591837eb145e7:0xe9bca1e6b9d41636" },
      { nome: "Pizzeria Martino Pisa", indirizzo: "Piazzetta del Crocifisso, 4", tipo: ["Pizza"], zona: "Centro", prezzo: "€", budget: 15,
        atmosfera: ["all'aperto"], serata: ["serata lunga"], pratico: ["serve prenotare"], particolare: ["vegetariano"],
        chiuso: ["lunedì"], pasti: ["cena"], tardi: true, orari: "dom 19:30–23; lun chiuso; mar–sab 19:30–23",
        nota: "Pizzeria solo a cena (dalle 19:30); chiusa il lunedì.",
        link: "https://www.google.com/maps/place/Pizzeria+Martino+Pisa/data=!4m2!3m1!1s0x12d59199e4a863af:0x35606807bc01e99" },
      { nome: "Trattoria Toscana dal 1976", indirizzo: "Via Santa Maria, 163", tipo: ["Cucina toscana", "Pizza"], zona: "Piazza dei Miracoli", prezzo: "€", budget: 15,
        atmosfera: ["all'aperto"], serata: ["veloce", "serata lunga"], pratico: ["serve prenotare", "parcheggio vicino"], particolare: ["vegetariano"],
        chiuso: ["mercoledì"], pasti: ["pranzo", "cena"], tardi: true, orari: "dom–mar 08–23; mer chiuso; gio–sab 08–23",
        nota: "Aperto dalle 8 alle 23 (mercoledì chiuso); citati pici, frittura di gamberi e pizza alta.",
        link: "https://www.google.com/maps/place/Trattoria+Toscana+dal+1976+pisa/data=!4m2!3m1!1s0x12d591a72d533263:0x81b4f2b14213324f" },
      { nome: "La Torre Ristorante Pizzeria", indirizzo: "Via Santa Maria, 86", tipo: ["Cucina toscana", "Pizza"], zona: "Piazza dei Miracoli", prezzo: "€", budget: 15,
        atmosfera: ["all'aperto"], serata: ["veloce", "serata lunga"], pratico: ["serve prenotare", "parcheggio vicino"], particolare: ["vegetariano"],
        chiuso: [], pasti: ["pranzo", "cena"], tardi: true, orari: "dom–sab 10–23",
        nota: "Pizza e piatti toscani dalle 10 alle 23; citata la fiorentina, ma i recensori lo definiscono turistico.",
        link: "https://www.google.com/maps/place/La+Torre+Ristorante+Pizzeria/data=!4m2!3m1!1s0x12d591a0ddd8cacb:0x89c74dfc0f84810b" },
      { nome: "Il Canguro", indirizzo: "Via Santa Maria, 151", tipo: ["Cucina toscana"], zona: "Piazza dei Miracoli", prezzo: "€€", budget: 20,
        atmosfera: ["all'aperto"], serata: ["veloce", "serata lunga"], pratico: ["serve prenotare"], particolare: ["vegetariano"],
        chiuso: [], pasti: ["pranzo", "cena"], tardi: true, orari: "dom 09:30–23:30; lun–sab 09:30–23",
        nota: "Piatti italiani, panini e pasta con tavoli all'aperto; aperto fino alle 23.",
        link: "https://www.google.com/maps/place/Il+Canguro/data=!4m2!3m1!1s0x12d591a0d3eacd2b:0x36e923cc6b94ef57" },
      { nome: "Incarne Ristorante Macelleria", indirizzo: "Via Sant'Andrea, 37", tipo: ["Cucina toscana"], zona: "Centro", prezzo: "€€€", budget: 50,
        atmosfera: [], serata: ["serata lunga"], pratico: ["serve prenotare"], particolare: [],
        chiuso: ["domenica"], pasti: ["cena"], tardi: true, orari: "dom chiuso; lun–sab 19:30–23",
        nota: "Ristorante-macelleria: i clienti citano tartare, carpaccio e bistecca; chiuso la domenica.",
        link: "https://www.google.com/maps/place/Incarne+Ristorante+Macelleria/data=!4m2!3m1!1s0x12d591b036941edd:0x8112d2297f7607ed" },
      { nome: "Ristorante Alle Bandierine", indirizzo: "Via Mercanti, 4", tipo: ["Cucina toscana"], zona: "Centro", prezzo: "€€", budget: 25,
        atmosfera: ["romantico", "all'aperto"], serata: ["serata lunga"], pratico: ["serve prenotare"], particolare: ["vegetariano"],
        chiuso: ["domenica"], pasti: ["cena"], tardi: true, orari: "dom chiuso; lun–sab 19:30–23:30",
        nota: "Pasta fatta in casa e vini toscani in un locale familiare; citati vongole e cacciucco.",
        link: "https://www.google.com/maps/place/Ristorante+Alle+Bandierine/data=!4m2!3m1!1s0x12d591a28d6846ed:0xf2b99ce32919b768" },
      { nome: "Griglieria Le Vettovaglie", indirizzo: "Piazza delle Vettovaglie, 38", tipo: ["Cucina toscana"], zona: "Centro", prezzo: "€€", budget: 25,
        atmosfera: ["all'aperto"], serata: ["veloce", "serata lunga"], pratico: ["serve prenotare"], particolare: [],
        chiuso: ["martedì"], pasti: ["pranzo", "cena"], tardi: true, orari: "dom–lun 12–23; mar chiuso; mer–sab 12–23",
        nota: "Griglieria in Piazza delle Vettovaglie: citati cinghiale, tagliere e fiorentina.",
        link: "https://www.google.com/maps/place/Griglieria+Le+Vettovaglie/data=!4m2!3m1!1s0x12d5917646825fdf:0x23a3e80be9b92fa4" },
      { nome: "Orzo Bruno Pisa", indirizzo: "Via delle Case Dipinte, 6/8", tipo: ["Aperitivo"], zona: "Centro", prezzo: "€", budget: 15,
        atmosfera: ["vivace", "all'aperto"], serata: [], pratico: ["parcheggio vicino"], particolare: [],
        chiuso: [], pasti: ["cena"], tardi: true, orari: "dom–gio 19–01; ven–sab 19–01:30",
        nota: "Birreria con birre artigianali, piadine e taglieri; la musica è citata in 13 recensioni.",
        link: "https://www.google.com/maps/place/Orzo+Bruno+Pisa/data=!4m2!3m1!1s0x12d591a2f5581b71:0x5cfb15a345aa3bb3" },
      { nome: "Radio Cafè", indirizzo: "Via Domenico Cavalca, 57", tipo: ["Aperitivo"], zona: "Centro", prezzo: "€", budget: 6,
        atmosfera: ["all'aperto"], serata: ["aperitivo"], pratico: [], particolare: [],
        chiuso: [], pasti: ["cena"], tardi: true, orari: "dom–gio 17–01; ven–sab 17–02",
        nota: "Lounge bar con cocktail e aperitivo, aperto fino all'una (le due nel weekend).",
        link: "https://www.google.com/maps/place/Radio+Caf%C3%A8/data=!4m2!3m1!1s0x12d5913e745f3f31:0xc128e618fdd039a3" },
      { nome: "Deviribè", indirizzo: "Piazza delle Vettovaglie, 6", tipo: ["Aperitivo"], zona: "Centro", prezzo: "€", budget: 6,
        atmosfera: ["all'aperto"], serata: [], pratico: [], particolare: [],
        chiuso: [], pasti: ["cena"], tardi: true, orari: "dom–gio 18–01; ven–sab 18–01:30",
        nota: "Bar in Piazza delle Vettovaglie; i clienti citano spritz e gin tonic.",
        link: "https://www.google.com/maps/place/Devirib%C3%A8/data=!4m2!3m1!1s0x12d591a20dbca051:0xc940a59e883cd3b7" },
      { nome: "Barrique Cocktail", indirizzo: "Via Domenico Cavalca, 7", tipo: ["Aperitivo"], zona: "Centro", prezzo: "€", budget: 6,
        atmosfera: ["all'aperto"], serata: [], pratico: [], particolare: [],
        chiuso: ["lunedì"], pasti: ["pranzo", "cena"], tardi: true, orari: "dom 13–01; lun chiuso; mar–gio 13–23; ven–sab 13–00:30",
        nota: "Cocktail bar in Via Cavalca, aperto dalle 13; chiuso il lunedì.",
        link: "https://www.google.com/maps/place/Barrique+Cocktail/data=!4m2!3m1!1s0x12d591a20fb365f3:0x53c2d440c47d5598" },
      { nome: "GROM", indirizzo: "Borgo Stretto, 15", tipo: ["Dolce"], zona: "Centro",
        atmosfera: [], serata: ["veloce"], pratico: ["parcheggio vicino"], particolare: [],
        chiuso: [], pasti: ["pranzo", "cena"], tardi: true, orari: "dom–gio 12–23; ven–sab 12–23:30",
        nota: "Gelateria elegante in Borgo Stretto, aperta fino alle 23 (23:30 nel weekend).",
        link: "https://www.google.com/maps/place/GROM/data=!4m2!3m1!1s0x12d591572a0594e5:0x7b8734df00ebdc55" },
      { nome: "Panimo", indirizzo: "Via Domenico Cavalca, 68", tipo: ["Hamburger"], zona: "Centro", prezzo: "€", budget: 6,
        atmosfera: ["all'aperto"], serata: ["veloce", "serata lunga"], pratico: [], particolare: ["vegetariano"],
        chiuso: [], pasti: ["pranzo", "cena"], tardi: true, orari: "dom–sab 11–23",
        nota: "Paninoteca con panini molto apprezzati dai clienti, aperta dalle 11 alle 23.",
        link: "https://www.google.com/maps/place/Panimo/data=!4m2!3m1!1s0x12d5913321007037:0x4b79d901349c2fc3" },
      { nome: "Chick ‘N Burger", indirizzo: "Lungarno Mediceo, 44", tipo: ["Hamburger"], zona: "Lungarno", prezzo: "€", budget: 6,
        atmosfera: [], serata: ["veloce", "serata lunga"], pratico: [], particolare: [],
        chiuso: [], pasti: ["pranzo", "cena"], tardi: true, orari: "dom–gio 12–00; ven 14:20–00; sab 12–00",
        nota: "Burger di pollo croccante sul Lungarno, aperto fino a mezzanotte.",
        link: "https://www.google.com/maps/place/Chick+%E2%80%98N+Burger/data=!4m2!3m1!1s0x12d59100177cf947:0x6029955c1fedcd8c" },
      { nome: "Bono da Morì", indirizzo: "Lungarno Mediceo, 62", tipo: ["Hamburger"], zona: "Lungarno", prezzo: "€", budget: 6,
        atmosfera: [], serata: ["veloce"], pratico: [], particolare: ["vegetariano"],
        chiuso: [], pasti: ["pranzo", "cena"], tardi: true, orari: "dom–gio 11:30–22:30; ven 11:30–23; sab 11:30–23:30",
        nota: "Paninoteca sul Lungarno; i recensori citano musica e opzioni vegetariane.",
        link: "https://www.google.com/maps/place/Bono+da+Mor%C3%AC/data=!4m2!3m1!1s0x12d591bd0b176039:0x74d7fbf0a40f8ab7" },
      { nome: "I Porci Comodi", indirizzo: "Piazza Evangelista Torricelli, 8", tipo: ["Hamburger"], zona: "Centro", prezzo: "€", budget: 15,
        atmosfera: ["all'aperto"], serata: ["veloce", "serata lunga"], pratico: [], particolare: ["vegetariano"],
        chiuso: [], pasti: ["pranzo", "cena"], tardi: false, orari: "dom–sab 11–22:30",
        nota: "Panini con prosciutto e salsicce, anche vegani; 4,8 su oltre 8.000 recensioni.",
        link: "https://www.google.com/maps/place/I+Porci+Comodi/data=!4m2!3m1!1s0x12d591a1c9512673:0x72c6bf64f8a00440" },
      { nome: "Trattoria Spaghetteria da Lastri", indirizzo: "Via Roma, 66", tipo: ["Cucina toscana"], zona: "Piazza dei Miracoli", prezzo: "€", budget: 15,
        atmosfera: ["all'aperto"], serata: ["veloce", "serata lunga"], pratico: ["parcheggio vicino"], particolare: [],
        chiuso: [], pasti: ["pranzo", "cena"], tardi: false, orari: "dom–sab 10–22",
        nota: "Trattoria in Via Roma; citata la carbonara, ma molti recensori la definiscono turistica.",
        link: "https://www.google.com/maps/place/Trattoria+Spaghetteria+da+Lastri+Pisa/data=!4m2!3m1!1s0x12d591a0b417a51b:0x4c91bd5a866a522d" },
      { nome: "La Corte di San Leonardo", indirizzo: "Via Roma, 40", tipo: ["Cucina toscana"], zona: "Piazza dei Miracoli", prezzo: "€€", budget: 25,
        atmosfera: ["all'aperto"], serata: ["serata lunga"], pratico: ["serve prenotare"], particolare: [],
        chiuso: ["domenica", "martedì", "mercoledì"], pasti: ["pranzo", "cena"], tardi: false, orari: "dom 12–15; lun 12–15 19–22:30; mar chiuso; mer 12–15; gio–sab 12–15 19–22:30",
        nota: "Giardino molto citato e carta dei vini curata da sommelier; a cena chiuso martedì, mercoledì e domenica.",
        link: "https://www.google.com/maps/place/La+Corte+di+San+Leonardo/data=!4m2!3m1!1s0x12d5914b605ab075:0xc00c7a4afe1517d3" },
      { nome: "Il Bastione", indirizzo: "Via Carlo Fedeli, 4", tipo: ["Cucina toscana"], zona: "Piazza dei Miracoli", prezzo: "€", budget: 15,
        atmosfera: ["all'aperto"], serata: ["veloce", "serata lunga"], pratico: ["serve prenotare", "parcheggio vicino"], particolare: ["vegetariano"],
        chiuso: ["giovedì"], pasti: ["pranzo", "cena"], tardi: false, orari: "dom–mar 11–22; mer 11–21:30; gio chiuso; ven–sab 11–22:30",
        nota: "Un cliente cita un menù da 15 € (19 € con caffè e coperto); chiuso il giovedì.",
        link: "https://www.google.com/maps/place/Restaurant+Il+Bastione/data=!4m2!3m1!1s0x12d591c7c513ae8d:0x2f459d22549add33" },
      { nome: "LOCUS Food & Drink", indirizzo: "Piazza S. Omobono, 11", tipo: ["Aperitivo"], zona: "Centro", prezzo: "€€", budget: 25,
        atmosfera: ["all'aperto"], serata: ["serata lunga", "aperitivo"], pratico: ["parcheggio vicino"], particolare: ["vegetariano"],
        chiuso: ["lunedì"], pasti: ["pranzo", "cena"], tardi: true, orari: "dom 13–15 18:30–23; lun chiuso; mar 18:30–23:30; mer–gio 18:30–00; ven–sab 18:30–01",
        nota: "Propone un menù buffet da 23 € a persona con vino incluso; citati aperitivo e pinsa.",
        link: "https://www.google.com/maps/place/LOCUS+Food+%26+Drink/data=!4m2!3m1!1s0x12d591507454fe3b:0xf40882a8e027a67e" },
      { nome: "Gingerlab La cucina", indirizzo: "Via Andrea Pisano, 103", tipo: ["Cucina toscana", "Vegetariano"], zona: "Centro", prezzo: "€€", budget: 20,
        atmosfera: ["all'aperto"], serata: ["veloce"], pratico: ["serve prenotare", "parcheggio vicino"], particolare: ["vegetariano"],
        chiuso: ["domenica", "lunedì", "martedì"], pasti: ["pranzo", "cena"], tardi: true, orari: "dom chiuso; lun–mar 12–14:40; mer–ven 12–15 20–22:30; sab 19:30–23",
        nota: "I clienti citano ambiente, dolci e opzioni vegane; cena da mercoledì a sabato.",
        link: "https://www.google.com/maps/place/Gingerlab+La+cucina/data=!4m2!3m1!1s0x12d5916d59fcfd3b:0x240bec9e5457a7c3" },
      { nome: "Sushi Kibou Pisa", indirizzo: "Via Giosuè Carducci, 63", tipo: ["Sushi"], zona: "Fuori città", prezzo: "€€", budget: 35,
        atmosfera: ["romantico"], serata: ["veloce"], pratico: ["serve prenotare", "parcheggio vicino"], particolare: ["vegetariano"],
        chiuso: [], pasti: ["pranzo", "cena"], tardi: true, orari: "dom 12–15 19–22:30; lun–sab 12–15 19–23",
        nota: "Ristorante di sushi aperto a pranzo e cena tutti i giorni.",
        link: "https://www.google.com/maps/place/Sushi+Kibou+Pisa/data=!4m2!3m1!1s0x12d5915e0a276d55:0xc1675a062b79cb50" },
      { nome: "Ganzo Pisa", indirizzo: "Via Filippo Serafini, 16", tipo: ["Cucina toscana"], zona: "Centro", prezzo: "€€", budget: 25,
        atmosfera: ["all'aperto"], serata: [], pratico: ["parcheggio vicino"], particolare: [],
        chiuso: [], pasti: ["pranzo", "cena"], tardi: true, orari: "dom–sab 12–15:30 19–23",
        nota: "Steakhouse: i clienti citano carne, tagliere e tagliata, e il personale gentile.",
        link: "https://www.google.com/maps/place/Ganzo+Pisa/data=!4m2!3m1!1s0x12d591175e3ec2cf:0x697e21f4375f3e3e" },
      { nome: "Ristorante Alligalli", indirizzo: "Via Luigi Bianchi, 36", tipo: ["Hamburger"], zona: "Piazza dei Miracoli", prezzo: "€€", budget: 25,
        atmosfera: ["all'aperto"], serata: ["veloce", "serata lunga"], pratico: ["serve prenotare", "parcheggio vicino"], particolare: ["vegetariano"],
        chiuso: [], pasti: ["pranzo", "cena"], tardi: false, orari: "dom–sab 12–14:30 19–22",
        nota: "Barbecue con hamburger, aperto a pranzo e cena tutti i giorni.",
        link: "https://www.google.com/maps/place/Ristorante+Alligalli/data=!4m2!3m1!1s0x12d5913130d324ad:0x630af51f63d3c710" },
      { nome: "Ristoro pisano", indirizzo: "Via Santa Bibbiana, 1", tipo: ["Cucina toscana"], zona: "Centro", prezzo: "€", budget: 15,
        atmosfera: [], serata: ["veloce", "serata lunga"], pratico: ["serve prenotare", "parcheggio vicino"], particolare: ["vegetariano"],
        chiuso: ["domenica", "lunedì", "martedì", "mercoledì", "giovedì"], pasti: ["pranzo", "cena"], tardi: false, orari: "dom chiuso; lun 12:15–14:15; mar 12:15–14; mer–gio 12:15–14:15; ven–sab 12:15–14:15 19:30–21:30",
        nota: "Locale di quartiere con cucina classica e vino della casa; a cena aperto solo venerdì e sabato.",
        link: "https://www.google.com/maps/place/Ristoro+pisano/data=!4m2!3m1!1s0x12d59197eea357b3:0x4be7ce92aa5f0803" },
      { nome: "Il Mio Capriccio", indirizzo: "Via Carlo Matteucci, 50", tipo: ["Pizza", "Pesce"], zona: "Fuori città", prezzo: "€€", budget: 25,
        atmosfera: ["all'aperto"], serata: ["veloce", "serata lunga"], pratico: ["serve prenotare", "parcheggio vicino"], particolare: ["vegetariano"],
        chiuso: ["lunedì"], pasti: ["cena"], tardi: true, orari: "dom 19–23; lun chiuso; mar–sab 19–23",
        nota: "Carne, pesce e pizza a legna in un ampio locale con giardino; citati dolci e crème brûlée.",
        link: "https://www.google.com/maps/place/%22Il+Mio+Capriccio%22+Ristorante%2FPizzeria/data=!4m2!3m1!1s0x12d591eb654b97e9:0x61894ba4c0d3176d" },
      { nome: "Osteria Dei Mille", indirizzo: "Via dei Mille, 32", tipo: ["Cucina toscana"], zona: "Piazza dei Miracoli", prezzo: "€€", budget: 25,
        atmosfera: ["all'aperto"], serata: ["serata lunga"], pratico: ["serve prenotare"], particolare: [],
        chiuso: ["giovedì"], pasti: ["pranzo", "cena"], tardi: false, orari: "dom–mer 12–15:30 19–22:45; gio chiuso; ven–sab 12–15:30 19–22:45",
        nota: "Citati pici, tagliata e cinghiale; chiuso il giovedì.",
        link: "https://www.google.com/maps/place/Ristorante+Osteria+Dei+Mille+Pisa/data=!4m2!3m1!1s0x12d591a11b4f00a9:0xa8ff82d4a6e085b1" },
      { nome: "Ristorante Enoteca Il Toscano", indirizzo: "Piazza Arcivescovado, 12", tipo: ["Cucina toscana"], zona: "Piazza dei Miracoli", prezzo: "€€", budget: 25,
        atmosfera: ["romantico", "all'aperto"], serata: ["veloce", "serata lunga"], pratico: ["serve prenotare"], particolare: [],
        chiuso: [], pasti: ["pranzo", "cena"], tardi: true, orari: "dom–sab 10–23",
        nota: "Ristorante informale per bistecche e pasta in Piazza Arcivescovado, aperto dalle 10 alle 23.",
        link: "https://www.google.com/maps/place/Ristorante+Enoteca+Il+Toscano/data=!4m2!3m1!1s0x12d591a6c5a52bbb:0xbe31a065fe4e7fb2" },
      { nome: "Ristoro Pecorino", indirizzo: "Via Santa Maria, 157", tipo: ["Cucina toscana"], zona: "Piazza dei Miracoli", prezzo: "€€", budget: 25,
        atmosfera: ["romantico", "all'aperto"], serata: ["veloce", "serata lunga"], pratico: ["serve prenotare"], particolare: ["vegetariano"],
        chiuso: [], pasti: ["pranzo", "cena"], tardi: true, orari: "dom–sab 10–23:30",
        nota: "Citati tagliere e pici; aperto senza pausa fino alle 23:30.",
        link: "https://www.google.com/maps/place/Ristoro+Pecorino/data=!4m2!3m1!1s0x12d591a0d3b64811:0x8d2e7d1c6081108d" },
      { nome: "La Lanterna Ristorante Pizzeria", indirizzo: "Via Santa Maria, 109", tipo: ["Cucina toscana", "Pizza"], zona: "Piazza dei Miracoli", prezzo: "€", budget: 15,
        atmosfera: ["all'aperto"], serata: ["veloce", "serata lunga"], pratico: [], particolare: ["vegetariano"],
        chiuso: [], pasti: ["pranzo", "cena"], tardi: true, orari: "dom–sab 11–00",
        nota: "Porzioni abbondanti e ingredienti buoni secondo i clienti; qualcuno lo trova una trappola per turisti.",
        link: "https://www.google.com/maps/place/La+lanterna+Ristorante+Pizzeria/data=!4m2!3m1!1s0x12d5918a69dd3f2b:0xbd1a1f5c0b466411" },
      { nome: "Pizzeria Del Pascoli", indirizzo: "Via Giovanni Pascoli, 10", tipo: ["Pizza"], zona: "Stazione", prezzo: "€", budget: 6,
        atmosfera: [], serata: ["veloce"], pratico: [], particolare: [],
        chiuso: [], pasti: ["pranzo", "cena"], tardi: true, orari: "dom–sab 11–23:30",
        nota: "Pizzeria aperta tutti i giorni dalle 11 alle 23:30; ingredienti di qualità citati dai clienti.",
        link: "https://www.google.com/maps/place/Pizzeria+Del+Pascoli/data=!4m2!3m1!1s0x12d5912a4f34d567:0x96c9078e2915936" },
      { nome: "Pizzeria Basilica 2", indirizzo: "Via Cesare Battisti, 137", tipo: ["Pizza"], zona: "Stazione", prezzo: "€", budget: 6,
        atmosfera: [], serata: ["veloce", "serata lunga"], pratico: ["serve prenotare", "parcheggio vicino"], particolare: [],
        chiuso: ["martedì"], pasti: ["cena"], tardi: false, orari: "dom–lun 18–22; mar chiuso; mer–sab 18–22",
        nota: "Pizza solo a cena; i clienti citano prezzi buoni; chiuso il martedì.",
        link: "https://www.google.com/maps/place/Pizzeria+Basilica+2/data=!4m2!3m1!1s0x12d59194b7906479:0x2952201cc1596089" },
      { nome: "Pancino", indirizzo: "Via Benedetto Croce, 59", tipo: ["Pizza"], zona: "Stazione", prezzo: "€", budget: 6,
        atmosfera: ["all'aperto"], serata: ["veloce", "serata lunga"], pratico: ["serve prenotare"], particolare: ["vegetariano"],
        chiuso: ["domenica"], pasti: ["pranzo", "cena"], tardi: true, orari: "dom chiuso; lun–ven 11:30–14:30 17:30–23:30; sab 17:30–23:30",
        nota: "Pizze e focacce in teglia, citata la cecina; locale informale con sport in TV.",
        link: "https://www.google.com/maps/place/Pancino/data=!4m2!3m1!1s0x12d5919bb90d8b75:0x11709c48668d88d5" },
      { nome: "Pizzateca Pisa - Pizza & Cocktail", indirizzo: "Piazza Garibaldi, 6", tipo: ["Pizza"], zona: "Centro", prezzo: "€", budget: 15,
        atmosfera: ["all'aperto"], serata: ["veloce", "serata lunga"], pratico: ["parcheggio vicino"], particolare: ["vegetariano", "senza glutine"],
        chiuso: ["martedì"], pasti: ["pranzo", "cena"], tardi: true, orari: "dom 10:30–23:30; lun 10:30–23; mar chiuso; mer–ven 10:30–23:30; sab 10:30–23:55",
        nota: "Pizza e cocktail in Piazza Garibaldi; citata la farinata e la pizza senza glutine (+5 €).",
        link: "https://www.google.com/maps/place/Pizzateca+Pisa+-+Pizza+%26+Cocktail/data=!4m2!3m1!1s0x12d5918d2e2336ef:0x53841e3f5a7bce81" },
    { nome: "Gandhi Ristorante Indiano Pisa", indirizzo: "Via Massimo D'Azeglio, 17", tipo: ["Etnico"], zona: "Stazione", prezzo: "€", budget: 15,
        atmosfera: [], serata: ["veloce", "serata lunga"], pratico: [], particolare: ["vegetariano"],
        chiuso: [], pasti: ["pranzo", "cena"], tardi: true, orari: "dom–sab 12–16 18–23",
        nota: "Cucina indiana con piatti freschi e curati secondo i clienti; aperto 12–16 e 18–23 tutti i giorni.",
        link: "https://www.google.com/maps/place/Gandhi+Ristorante+Indiano+Pisa/data=!4m2!3m1!1s0x12d5919c223ffc1b:0x39811b87f79af439" },
      { nome: "The Indian Grill House", indirizzo: "Piazza Facchini, 13", tipo: ["Etnico"], zona: "Centro", prezzo: "€", budget: 15,
        atmosfera: [], serata: [], pratico: ["serve prenotare"], particolare: ["vegetariano"],
        chiuso: [], pasti: ["pranzo", "cena"], tardi: true, orari: "dom–gio 10:30–16 18–23; ven–sab 10:30–16 18–23:30",
        nota: "Cucina indiana con 4,9 su oltre 1.200 recensioni; aperto a pranzo e cena tutti i giorni.",
        link: "https://www.google.com/maps/place/The+Indian+Grill+House/data=!4m2!3m1!1s0x12d591b42d4d699f:0xcd20c9674cb7e46d" },
      { nome: "Namastè India", indirizzo: "Via S. Bernardo, 34", tipo: ["Etnico"], zona: "Stazione", prezzo: "€", budget: 15,
        atmosfera: [], serata: ["veloce", "serata lunga"], pratico: ["serve prenotare"], particolare: ["vegetariano"],
        chiuso: [], pasti: ["pranzo", "cena"], tardi: true, orari: "dom–sab 12–15 19–23",
        nota: "Piatti indiani in un locale semplice con pareti colorate e teli al soffitto.",
        link: "https://www.google.com/maps/place/Namast%C3%A8+India/data=!4m2!3m1!1s0x12d5919928e35d87:0xe9ab4f0a14318a9e" },
      { nome: "India", indirizzo: "Via Roma, 52", tipo: ["Etnico"], zona: "Centro", prezzo: "€", budget: 15,
        atmosfera: [], serata: [], pratico: [], particolare: [],
        chiuso: [], pasti: ["pranzo", "cena"], tardi: true, orari: "dom 11:30–15 18:45–23; lun 11:45–15 18:30–23; mar–gio 11:30–15 18:45–23; ven 11:45–15 18:45–23; sab 11:30–15 18:45–23",
        nota: "Curry di carne e verdure, spiedini tandoori e riso in un locale confortevole e dai colori vivaci.",
        link: "https://www.google.com/maps/place/INDIA/data=!4m2!3m1!1s0x12d591a072a98357:0x8a259f5d4506cc9d" },
      { nome: "Tanduri Ristorante Indiano", indirizzo: "Piazza Chiara Gambacorti, 37", tipo: ["Etnico"], zona: "Stazione", prezzo: "€", budget: 15,
        atmosfera: ["all'aperto"], serata: ["serata lunga"], pratico: ["parcheggio vicino"], particolare: ["vegetariano"],
        chiuso: [], pasti: ["pranzo", "cena"], tardi: true, orari: "dom–sab 12–15 19–23",
        nota: "Piatti indiani saporiti secondo i clienti, che segnalano però porzioni piccole.",
        link: "https://www.google.com/maps/place/Tanduri+Ristorante+Indiano/data=!4m2!3m1!1s0x12d59199222411a1:0x521c8f66480b1448" },
      { nome: "New India", indirizzo: "Via Antonio Ceci, 56", tipo: ["Etnico"], zona: "Centro", prezzo: "€", budget: 15,
        atmosfera: ["all'aperto"], serata: ["serata lunga"], pratico: [], particolare: ["vegetariano"],
        chiuso: [], pasti: ["pranzo", "cena"], tardi: true, orari: "dom–sab 11:30–15 18:30–23",
        nota: "Cucina indiana aperta a pranzo e cena tutti i giorni; 4,7 su 519 recensioni.",
        link: "https://www.google.com/maps/place/New+India/data=!4m2!3m1!1s0x12d5912d55a72e1f:0x55652b7536d78da7" },
      { nome: "Indian Restaurant Rajasthan", indirizzo: "Via Cardinale Ferdinando Capponi, 3", tipo: ["Etnico"], zona: "Piazza dei Miracoli", prezzo: "€", budget: 15,
        atmosfera: [], serata: [], pratico: [], particolare: ["vegetariano"],
        chiuso: [], pasti: ["pranzo", "cena"], tardi: false, orari: "dom–sab 10:50–15 18:30–22",
        nota: "Ristorante indiano a poca distanza dalla Piazza dei Miracoli, aperto a pranzo e cena tutti i giorni.",
        link: "https://www.google.com/maps/place/INDIAN+RESTAURANT+RAJASTHAN/data=!4m2!3m1!1s0x12d591a154b81953:0x50cea87101026385" },
      { nome: "Hot & Spicy - Indian Food e Kebab", indirizzo: "Via Benedetto Croce, 52", tipo: ["Etnico"], zona: "Stazione", prezzo: "€", budget: 6,
        atmosfera: ["all'aperto"], serata: ["veloce", "serata lunga"], pratico: [], particolare: ["vegetariano"],
        chiuso: [], pasti: ["pranzo", "cena"], tardi: true, orari: "dom–sab 11:30–00",
        nota: "Cucina indiana e kebab; i clienti citano il pollo alla brace; aperto dalle 11:30 a mezzanotte.",
        link: "https://www.google.com/maps/place/Hot+%26+Spicy+-+Indian+Food+e+Kebab/data=!4m2!3m1!1s0x12d5919b8b1876e9:0xbf478b38522f868e" },
      { nome: "Pak Kashmir | Doner Kebab", indirizzo: "Via Cristoforo Colombo, 67", tipo: ["Etnico"], zona: "Stazione", prezzo: "€", budget: 6,
        atmosfera: [], serata: ["veloce", "serata lunga"], pratico: [], particolare: [],
        chiuso: [], pasti: ["pranzo", "cena"], tardi: true, orari: "dom–sab 10–23:30",
        nota: "Kebab e cucina del Kashmir (su Maps è un negozio di kebab); aperto 10–23:30 ogni giorno.",
        link: "https://www.google.com/maps/place/Pak+Kashmir+%7C+Doner+Kebab/data=!4m2!3m1!1s0x12d5919c9efe4595:0x2ba90f01a5c15217" },
      { nome: "Food Point Pisa", indirizzo: "Viale Francesco Bonaini, 113", tipo: ["Etnico"], zona: "Stazione", prezzo: "€", budget: 6,
        atmosfera: [], serata: ["veloce"], pratico: [], particolare: [],
        chiuso: [], pasti: ["pranzo", "cena"], tardi: true, orari: "dom–gio 11:59–00:30; ven 10–23:30; sab 10–02",
        nota: "Cucina del Bangladesh, aperta fino a mezzanotte e oltre; voto 4,0 con qualche recensione tiepida.",
        link: "https://www.google.com/maps/place/Food+Point+Pisa/data=!4m2!3m1!1s0x12d591becfed7173:0x9544dd4bd5cf82d2" },
      { nome: "Taverna Georgiana - Colchide", indirizzo: "Via Palestro, 33", tipo: ["Etnico"], zona: "Centro", prezzo: "€€", budget: 25,
        atmosfera: [], serata: ["veloce", "serata lunga"], pratico: ["serve prenotare"], particolare: ["vegetariano"],
        chiuso: [], pasti: ["pranzo", "cena"], tardi: false, orari: "dom 12–15:30 19–22:30; lun–mer 19–22:30; gio 12–15:30 19–22:30; ven 19–22:30; sab 12–15:30 19–22:30",
        nota: "Taverna georgiana con personale molto lodato; a pranzo aperta solo domenica, giovedì e sabato.",
        link: "https://www.google.com/maps/place/Taverna+Georgiana+-+COLCHIDE/data=!4m2!3m1!1s0x12d5910f36574afd:0xfae6d08de3d025de" },
      { nome: "Ristorante Vello d'Oro", indirizzo: "Via Domenico Cavalca, 28", tipo: ["Etnico"], zona: "Centro", prezzo: "€€", budget: 25,
        atmosfera: [], serata: [], pratico: [], particolare: [],
        chiuso: ["lunedì"], pasti: ["pranzo", "cena"], tardi: true, orari: "dom 14–00; lun chiuso; mar–mer 18:30–00; gio–sab 14–00",
        nota: "Ristorante georgiano: i clienti citano il pollo alla griglia; chiuso il lunedì.",
        link: "https://www.google.com/maps/place/Ristorante+Vello+d'Oro/data=!4m2!3m1!1s0x12d591002ac96a95:0x8f6d52f9895c5c46" },
      { nome: "Ristorante Cinese Pechino", indirizzo: "Via Andrea Pisano, 122", tipo: ["Etnico"], zona: "Centro", prezzo: "€", budget: 15,
        atmosfera: [], serata: ["serata lunga"], pratico: ["serve prenotare", "parcheggio vicino"], particolare: ["vegetariano"],
        chiuso: [], pasti: ["pranzo", "cena"], tardi: true, orari: "dom–sab 11:30–15 18–23",
        nota: "Ravioli al vapore e pollo al bambù in un locale in stile rétro con decorazioni cinesi.",
        link: "https://www.google.com/maps/place/Ristorante+Cinese+Pechino/data=!4m2!3m1!1s0x12d5916d5a9ffb4d:0xf5ba31c25eae2388" },
      { nome: "Ristorante Cinese Anni 80", indirizzo: "Via Pietro Toselli, 11", tipo: ["Etnico"], zona: "Centro", prezzo: "€", budget: 15,
        atmosfera: [], serata: ["serata lunga"], pratico: ["serve prenotare"], particolare: ["vegetariano"],
        chiuso: ["martedì"], pasti: ["pranzo", "cena"], tardi: true, orari: "dom–lun 11–15:30 18–23; mar chiuso; mer–sab 11–15:30 18–23",
        nota: "Ristorante cinese con menù vasto e prezzi convenienti secondo i clienti; chiuso il martedì.",
        link: "https://www.google.com/maps/place/Ristorante+Cinese+Anni+80/data=!4m2!3m1!1s0x12d59198ca611605:0x690c85f94ab3e8ec" },
      { nome: "riso 融合餐厅", indirizzo: "Piazza Chiara Gambacorti, 17a/18", tipo: ["Etnico"], zona: "Centro", prezzo: "€", budget: 15,
        atmosfera: [], serata: [], pratico: [], particolare: [],
        chiuso: [], pasti: ["pranzo", "cena"], tardi: true, orari: "dom 11:30–15 18:30–23:30; lun 18:30–23:30; mar 11:30–15:30 18:30–23:30; mer 18:30–23:30; gio–sab 11:30–15 18:30–23:30",
        nota: "Ristorante cinese in Piazza Gambacorti, aperto fino alle 23:30; a pranzo chiuso lunedì e mercoledì.",
        link: "https://www.google.com/maps/place/riso+%E8%9E%8D%E5%90%88%E9%A4%90%E5%8E%85/data=!4m2!3m1!1s0x12d5910079bf6ef7:0x1563879940ff0bdb" },
      { nome: "Lin’s Noodles - Malatang", indirizzo: "Lungarno Mediceo, 53", tipo: ["Etnico"], zona: "Lungarno", prezzo: "€", budget: 15,
        atmosfera: [], serata: [], pratico: [], particolare: ["vegetariano"],
        chiuso: ["martedì"], pasti: ["pranzo", "cena"], tardi: true, orari: "dom–lun 12–15 18–23; mar chiuso; mer–sab 12–15 18–23",
        nota: "Malatang: si scelgono verdure, funghi e carne da cuocere in brodo; chiuso il martedì.",
        link: "https://www.google.com/maps/place/Lin%E2%80%99s+Noodles+-+Malatang/data=!4m2!3m1!1s0x12d5913c620ee4a7:0x9ad589cb18750e5b" },
      { nome: "MIU Ramen Asian Kitchen", indirizzo: "Via Garofani, 6", tipo: ["Sushi"], zona: "Centro", prezzo: "€", budget: 15,
        atmosfera: [], serata: ["veloce"], pratico: [], particolare: ["vegetariano"],
        chiuso: [], pasti: ["pranzo", "cena"], tardi: true, orari: "dom–sab 12–15 19–23",
        nota: "Ramen e cucina asiatica con 4,8 su oltre 1.500 recensioni; prezzi accessibili secondo i clienti.",
        link: "https://www.google.com/maps/place/MIU+Ramen+Asian+Kitchen/data=!4m2!3m1!1s0x12d59100099991ab:0xa8c991cc8725b0bc" },
      { nome: "Akito Ramen", indirizzo: "Via S. Martino, 2", tipo: ["Sushi"], zona: "Centro", prezzo: "€€", budget: 25,
        atmosfera: [], serata: [], pratico: ["serve prenotare"], particolare: ["vegetariano"],
        chiuso: [], pasti: ["pranzo", "cena"], tardi: true, orari: "dom–sab 12–15 18:30–23",
        nota: "Ramen giapponese; un cliente trova i ravioli alla piastra buoni ma non eccezionali.",
        link: "https://www.google.com/maps/place/Akito+Ramen/data=!4m2!3m1!1s0x12d591006c8c2e55:0xd832aa604e941e8e" },
      { nome: "Yaimai Thai Restaurant & Cocktail Bar", indirizzo: "Via Santa Maria, 20", tipo: ["Etnico"], zona: "Centro", prezzo: "€€", budget: 25,
        atmosfera: ["all'aperto"], serata: [], pratico: ["serve prenotare", "parcheggio vicino"], particolare: ["vegetariano"],
        chiuso: ["domenica", "lunedì"], pasti: ["pranzo", "cena"], tardi: true, orari: "dom 12–15; lun chiuso; mar 18–23:30; mer–sab 12–15 18–23:30",
        nota: "Cucina tailandese con cocktail bar e terrazza; chiuso il lunedì, la domenica solo a pranzo.",
        link: "https://www.google.com/maps/place/Yaimai+Thai+Restaurant+%26+Cocktail+Bar/data=!4m2!3m1!1s0x12d591b6b79c0629:0x28fb03423aa63aba" },
      { nome: "Nomad Cucina e Bar", indirizzo: "Via della Croce Rossa, 7", tipo: ["Etnico"], zona: "Centro", prezzo: "€€", budget: 25,
        atmosfera: ["all'aperto"], serata: [], pratico: ["parcheggio vicino"], particolare: ["vegetariano"],
        chiuso: ["domenica", "lunedì"], pasti: ["pranzo", "cena"], tardi: true, orari: "dom 12–15:30; lun chiuso; mar–gio 12–15 18–23:30; ven–sab 12–15 18–00:30",
        nota: "Cucina eclettica (fusion) con drink e ospitalità molto lodati; chiuso il lunedì, domenica solo pranzo.",
        link: "https://www.google.com/maps/place/Nomad+Cucina+e+Bar/data=!4m2!3m1!1s0x12d591a66ec1f6e9:0x2736218f6015f663" },
      { nome: "Istanbul Bar Kebab Pisa", indirizzo: "Via Filippo Corridoni, 132", tipo: ["Etnico"], zona: "Stazione", prezzo: "€", budget: 6,
        atmosfera: [], serata: ["veloce", "serata lunga"], pratico: [], particolare: ["vegetariano"],
        chiuso: [], pasti: ["pranzo", "cena"], tardi: true, orari: "dom–sab 10–01",
        nota: "Kebab turco molto farcito secondo i clienti; aperto fino all'una tutti i giorni.",
        link: "https://www.google.com/maps/place/Istanbul+Bar+Kebab+Pisa/data=!4m2!3m1!1s0x12d5919c99890e65:0xc27cdd15f8843cb9" },
      { nome: "İstanbul Kebab", indirizzo: "Via Cesare Battisti, 145", tipo: ["Etnico"], zona: "Stazione", prezzo: "€", budget: 15,
        atmosfera: ["all'aperto"], serata: ["veloce", "serata lunga"], pratico: ["parcheggio vicino"], particolare: ["vegetariano"],
        chiuso: [], pasti: ["pranzo", "cena"], tardi: true, orari: "dom–sab 10–23",
        nota: "Kebab con prezzi onesti e sconti per studenti; aperto 10–23 tutti i giorni.",
        link: "https://www.google.com/maps/place/%C4%B0STANBUL+KEBAB/data=!4m2!3m1!1s0x12d591a38dfdcd39:0xe862cfd5342e4017" },
      { nome: "Anatolia Kebap da Hasan", indirizzo: "Piazza Del Pozzetto, 6", tipo: ["Etnico"], zona: "Centro", prezzo: "€", budget: 6,
        atmosfera: [], serata: ["veloce", "serata lunga"], pratico: [], particolare: ["vegetariano"],
        chiuso: [], pasti: ["pranzo", "cena"], tardi: true, orari: "dom–gio 11–01; ven–sab 11–01:30",
        nota: "Kebab in Piazza del Pozzetto, aperto fino all'una (all'una e mezza nel weekend); molto elogiato.",
        link: "https://www.google.com/maps/place/Anatolia+Kebap+da+Hasan/data=!4m2!3m1!1s0x12d591a278655555:0x26f4603827b63c9" },
      { nome: "Yasar Kebab House", indirizzo: "Via Nino Pisano, 5", tipo: ["Etnico"], zona: "Centro", prezzo: "€", budget: 6,
        atmosfera: [], serata: ["veloce"], pratico: [], particolare: [],
        chiuso: [], pasti: ["pranzo", "cena"], tardi: true, orari: "dom–sab 10–01",
        nota: "Kebab con 4,9 su 158 recensioni; un cliente ha ricevuto tiramisù e gelato in omaggio.",
        link: "https://www.google.com/maps/place/Yasar+Kebab+House/data=!4m2!3m1!1s0x12d591724cceb007:0x104ebd75a4a0688c" },
      { nome: "Al Madina specialità Mediorientali", indirizzo: "Via S. Martino, 41/45", tipo: ["Etnico"], zona: "Centro", prezzo: "€", budget: 15,
        atmosfera: ["all'aperto"], serata: ["veloce", "serata lunga"], pratico: [], particolare: ["vegetariano"],
        chiuso: ["lunedì"], pasti: ["pranzo", "cena"], tardi: true, orari: "dom 12–15:15 19–23; lun chiuso; mar–sab 12–15:15 19–23",
        nota: "Couscous e kebab artigianale in un locale intimo in stile arabo, senza servizio ai tavoli.",
        link: "https://www.google.com/maps/place/Al+Madina+specialit%C3%A0+Mediorientali/data=!4m2!3m1!1s0x12d59199ac73ccd7:0xb5841704438b87d8" },
      { nome: "TacoRRiendo de Lupita", indirizzo: "Via Giovanni Battista Niccolini, 11a", tipo: ["Etnico"], zona: "Piazza dei Miracoli", prezzo: "€", budget: 15,
        atmosfera: [], serata: ["veloce"], pratico: ["serve prenotare", "parcheggio vicino"], particolare: ["vegetariano"],
        chiuso: ["martedì"], pasti: ["pranzo", "cena"], tardi: false, orari: "dom 12–22; lun 12–21; mar chiuso; mer–gio 12–21; ven–sab 12–22",
        nota: "Ristorante messicano con 4,8 su 590 recensioni; chiuso il martedì.",
        link: "https://www.google.com/maps/place/TacoRRiendo+de+Lupita/data=!4m2!3m1!1s0x12d5917f74e8e86b:0x8a76e7441b6f62c8" },
      { nome: "Sali Scendi Risto Mex Pub", indirizzo: "Via Ippolito Pindemonte, 3", tipo: ["Etnico"], zona: "Centro", prezzo: "€", budget: 15,
        atmosfera: [], serata: [], pratico: [], particolare: [],
        chiuso: ["lunedì"], pasti: ["cena"], tardi: true, orari: "dom 19–01; lun chiuso; mar–gio 19–01; ven 19–01:30; sab 19–02",
        nota: "Fajitas, nachos e pizze in una birreria informale con panche di legno; chiuso il lunedì.",
        link: "https://www.google.com/maps/place/Sali+Scendi+Risto+Mex+Pub/data=!4m2!3m1!1s0x12d591d0a8cf1ca3:0x2592dc5f1508af51" },
      { nome: "Anika Empanadas Argentinas", indirizzo: "Via S. Bernardo, 41", tipo: ["Etnico"], zona: "Stazione", prezzo: "€", budget: 6,
        atmosfera: [], serata: ["veloce", "serata lunga"], pratico: [], particolare: ["vegetariano"],
        chiuso: [], pasti: ["cena"], tardi: true, orari: "dom 18–22; lun–gio 18–00; ven–sab 18–01",
        nota: "Empanadas argentine al forno con ripieno di carne, patate o verdure; 4,9 su 162 recensioni.",
        link: "https://www.google.com/maps/place/Anika+Empanadas+Argentinas/data=!4m2!3m1!1s0x12d59134ae38fb37:0xf850b1dba5fc2830" },
      { nome: "Ristorante Senegalese da Mari", indirizzo: "Viale Francesco Bonaini, 95", tipo: ["Etnico"], zona: "Stazione", prezzo: "€", budget: 11,
        atmosfera: [], serata: ["veloce", "serata lunga"], pratico: [], particolare: [],
        chiuso: [], pasti: ["pranzo", "cena"], tardi: false, orari: "dom–sab 12:30–22",
        nota: "Cucina senegalese; un cliente cita il maffé (riso con carne); aperto 12:30–22 ogni giorno.",
        link: "https://www.google.com/maps/place/Ristorante+Senegalese+da+Mari/data=!4m2!3m1!1s0x12d591de79673961:0xf65f62f26d09e80f" }
    ] },
  { giorno: 8, titolo: "", presentazione: "Max è il protagonista di tutto e quindi, giustamente, è anche un artista: qui diventa un ritratto fatto di lettere, di puntini o della parola MAX, nei colori che preferisci. Puoi regolare i dettagli, mettergli dietro cuori e stelle e salvarlo come sfondo del telefono. Ognuno dovrebbe avere il proprio gatto sullo schermo.", tipo: "gioco", gioco: "ritratto", foto: "media/max.png", sfondo: "adatta", inverti: true, dett: 85, parola: "MAX" },
  { giorno: 9, titolo: "", presentazione: "Tetris, ma con i gatti: ogni tessera è un gattino che prende una forma strana, perché si sa che i gatti possono assumere qualunque forma. Completa le righe e li sentirai fare «Miao!». Quando avrai un bel record, ricordati chi dovrai sfidare.", tipo: "gioco", gioco: "gattini" },
  { giorno: 10, titolo: "", presentazione: "Un trasloco è fatto per metà di scatole e per metà di cose da non dimenticare: residenza, utenze, contratti, tutto quello che nessuno ricorda finché non scade. Qui c'è una lista da spuntare, con la data e il conto alla rovescia, e una parte per i mobili, per tenere traccia di cosa manca e quanto costa. Controllare due volte non fa mai male.", tipo: "gioco", gioco: "casanuova" },
  { giorno: 11, titolo: "", presentazione: "Se dopo tutto questo ti viene un po' di freddo, ho acceso il camino: scoppietta ed è fatto di lettere, come l'albero. Tieni premuto per ravvivare il fuoco e, se vuoi, accendi anche il suono del crepitio. Il divano, però, devi metterlo tu.", tipo: "gioco", gioco: "camino" },
  { giorno: 12, titolo: "", presentazione: "Questa è una trappola in piena regola: sembra un 2048 qualunque, ma ogni numero che riesci a creare nasconde un buono da riscattare con me. Più sali e più valgono, e non ti dico cosa c'è dietro: lo scopri unendo le tessere. Il jolly in fondo è per chi ha pazienza e dita agili. Riscatta pure, li onorerò tutti.", tipo: "gioco", gioco: "buoni2048" },
  { giorno: 13, titolo: "", presentazione: "Tu dici sempre che sono un dimenticone, quindi ecco il mio esame: scrivi tu le domande sui tuoi gusti, con le risposte giuste, e poi le faccio io. Sii cattivo quanto vuoi. Se sbaglio avrai il diritto di prendermi in giro, e se vado bene dovrai ammettere che qualcosa ricordo.", tipo: "gioco", gioco: "quizlui" },
  { giorno: 14, titolo: "", presentazione: "So che in questo periodo hai tante cose per la testa, tutte insieme. Per questo c'è un giardino da rastrellare: trascina il dito sulla sabbia, sposta i sassi, disegna onde intorno a loro e lascia che il fruscio ti accompagni. Non c'è un punteggio e non c'è un modo giusto di farlo. Respira e basta.", tipo: "gioco", gioco: "zen" },
  { giorno: 15, titolo: "", presentazione: "E dopo tanta calma, un po' di caos. Ti muovi col dito, spari da solo e a ogni livello scegli un potenziamento: combinandoli tra loro ne escono di assurdi. Non è un gioco che si vince al primo colpo, e il bello è proprio quello: se sopravvivi, i boss ti lasciano un tesoro.", tipo: "gioco", gioco: "orda", obiettivoSecondi: 180, faccia: "" },
  { giorno: 16, titolo: "", presentazione: "Quando ci annoiamo e nessuno dei due ha idee, tiriamo a sorte. Dentro ci sono cose da fare insieme, dalla casetta di pan di zenzero ai biscotti da decorare, con le istruzioni passo passo per chi si perde (cioè io). Quelle fatte si segnano, e puoi aggiungere le tue idee.", tipo: "gioco", gioco: "estrazione", invito: "Ci annoiamo? Tira a sorte!", voci: [
    // BOZZA delle pagine "Come si fa": ricette e passaggi scritti da Claude, da rileggere e correggere (quantità, tempi, gusti).
    // pagina: { tempo, per, ingredienti: [[disegnetto, "testo"], ...], passi: [[disegnetto, "testo"], ...], consiglio }
    { icona: "🏠", testo: "Casetta di pan di zenzero", pagina: {
      tempo: "circa 3 ore (+ 1 ora di riposo)", per: "1 casetta", titoloIngredienti: "Ti serve",
      ingredienti: [["farina", "500 g di farina 00"], ["burro", "150 g di burro morbido"], ["zucchero", "150 g di zucchero di canna"], ["miele", "100 g di miele"], ["uovo", "1 uovo"], ["zenzero", "2 cucchiaini di zenzero in polvere"], ["cannella", "1 cucchiaino di cannella in polvere"], ["chiodi", "½ cucchiaino di chiodi di garofano in polvere"], ["cucchiaino", "1 cucchiaino di bicarbonato e un pizzico di sale"], ["cartoncino", "cartoncino per fare i cartamodelli"], ["uovo", "Per la ghiaccia: 1 albume (meglio pastorizzato)"], ["zucchero", "Per la ghiaccia: 250 g di zucchero a velo"], ["limone", "Per la ghiaccia: qualche goccia di limone"], ["caramelle", "caramelle, gocce di cioccolato, codette"]],
      passi: [
        ["ciotola", "Lavora il burro morbido con lo zucchero e il miele, poi aggiungi l'uovo."],
        ["ciotola", "Unisci la farina con le spezie, il bicarbonato e il sale. Impasta fino a un panetto liscio."],
        ["frigo", "Avvolgi il panetto nella pellicola e lascialo riposare in frigo almeno 1 ora."],
        ["pezzi", "Disegna i cartamodelli su cartoncino: 2 pareti lunghe 16×9 cm, 2 pareti corte 12×9 cm con una punta a triangolo alta 5 cm sopra, e 2 falde del tetto 17×9 cm."],
        ["mattarello", "Stendi l'impasto a 5 mm di spessore, appoggia i cartamodelli e ritaglia i pezzi con un coltellino."],
        ["forno", "Cuoci a 180 °C per 10–15 minuti (i pezzi grandi ci mettono di più), finché i bordi sono dorati. Lascia raffreddare del tutto: da caldi i pezzi si deformano."],
        ["sac", "Prepara la ghiaccia: monta l'albume con lo zucchero a velo e il limone fino a una crema densa e mettila in un sac à poche (o in un sacchetto con la punta tagliata)."],
        ["casetta", "Incolla le pareti una alla volta con la ghiaccia e aspetta 15 minuti prima di mettere il tetto."],
        ["caramelle", "Decora come vuoi con caramelle, codette e un po' di ghiaccia come neve."]],
      consiglio: "La ghiaccia è la colla: più è densa e meglio tiene. Se la casetta pencola, sostieni le pareti con delle lattine finché asciuga." } },
    { icona: "🍪", testo: "Biscotti di Natale da decorare", pagina: {
      tempo: "circa 1 ora e mezza", per: "circa 25 biscotti",
      ingredienti: [["farina", "300 g di farina 00"], ["burro", "150 g di burro freddo"], ["zucchero", "100 g di zucchero a velo"], ["uovo", "1 uovo"], ["limone", "scorza di mezzo limone"], ["cucchiaino", "1 pizzico di sale"], ["zucchero", "Per la glassa: 200 g di zucchero a velo"], ["colore", "Per la glassa: 2–3 cucchiai di acqua o succo di limone e coloranti alimentari"], ["codette", "codette e granelli colorati"]],
      passi: [
        ["ciotola", "Lavora la farina con il burro a pezzetti e il sale con la punta delle dita, fino a ottenere delle briciole."],
        ["uovo", "Aggiungi lo zucchero a velo, l'uovo e la scorza di limone e impasta in fretta: la frolla non va lavorata troppo."],
        ["frigo", "Avvolgi nella pellicola e lascia riposare in frigo per 30 minuti."],
        ["mattarello", "Stendi la frolla a 4–5 mm di spessore."],
        ["formine", "Taglia con le formine: stelle, alberi, omini di pan di zenzero."],
        ["forno", "Cuoci a 180 °C per 10–12 minuti, finché i bordi sono dorati. Lascia raffreddare su una griglia."],
        ["sac", "Prepara la glassa: mescola lo zucchero a velo con l'acqua o il limone fino a una crema densa. Dividila in ciotoline e colorala."],
        ["biscotto", "Decora con la glassa e le codette, poi aspetta 1 ora che asciughi."]],
      consiglio: "Se la frolla si ammorbidisce mentre lavori, rimettila 10 minuti in frigo." } },
    { icona: "🍷", testo: "Vin brulé o punch analcolico", pagina: {
      tempo: "circa 20 minuti", per: "4 persone",
      ingredienti: [["vino", "1 bottiglia (750 ml) di vino rosso corposo"], ["zucchero", "3 cucchiai di zucchero o di miele"], ["arancia", "1 arancia: scorza a strisce e qualche fetta"], ["cannella", "1 stecca di cannella"], ["chiodi", "3–4 chiodi di garofano"], ["anice", "1 anice stellato"], ["succo", "Versione analcolica: 750 ml di succo d'uva rossa o di melograno al posto del vino"]],
      passi: [
        ["pentola", "Versa il vino (o il succo) in una pentola con lo zucchero, la scorza d'arancia e le spezie."],
        ["pentola", "Scalda a fuoco basso per 10–15 minuti, mescolando ogni tanto. Non deve bollire: l'alcol evapora e le bucce rendono il gusto amaro."],
        ["versare", "Filtra con un colino e versa nelle tazze."],
        ["tazza", "Servi caldo con una fettina d'arancia."]],
      consiglio: "Per il punch analcolico aggiungi il succo di mezzo limone, così non risulta troppo dolce." } },
    { icona: "🕯️", testo: "Candele da fare in casa", pagina: {
      tempo: "circa 1 ora (+ 1 giorno di riposo)", per: "1 candela in barattolo da 200 ml", titoloIngredienti: "Materiali",
      ingredienti: [["cera", "circa 180 g di cera di soia in scaglie"], ["pentola", "una pentola e una brocca di metallo (o un barattolo vuoto) per il bagnomaria"], ["stoppino", "1 stoppino con base metallica"], ["barattolo", "1 barattolo di vetro resistente al calore"], ["profumo", "10–15 g di olio profumato per candele (facoltativo)"], ["colore", "colorante per candele (facoltativo)"], ["termometro", "termometro da cucina (facoltativo)"], ["pennarello", "2 matite o stuzzicadenti per tenere dritto lo stoppino"]],
      passi: [
        ["barattolo", "Fissa lo stoppino sul fondo del barattolo con una goccia di colla a caldo o un pezzetto di biadesivo. Tienilo dritto appoggiando due matite sul bordo."],
        ["pentola", "Sciogli la cera a bagnomaria (la brocca dentro la pentola con acqua calda), mai sul fuoco diretto, mescolando finché è tutta liquida e arriva a circa 80–85 °C."],
        ["profumo", "Togli dal fuoco, aggiungi subito profumo e colore e mescola per 2 minuti. Poi lascia scendere la temperatura a circa 55–60 °C."],
        ["versare", "Versa piano nel barattolo, lasciando 1 cm dal bordo e tenendo dritto lo stoppino."],
        ["orologio", "Lascia solidificare 24 ore senza spostarla. Poi taglia lo stoppino a circa 5 mm."],
        ["candela", "Aspetta almeno 2–3 giorni prima di accenderla (meglio una settimana): brucia meglio e profuma di più."]],
      consiglio: "La cera calda scotta: non lasciarla mai incustodita, e usa una pentola che non userai più per cucinare." } },
    { icona: "🎨", testo: "Palline di Natale da dipingere", pagina: {
      tempo: "circa 1 ora (+ una notte per asciugare)", per: "quante ne volete", titoloIngredienti: "Materiali",
      ingredienti: [["pallina", "palline di Natale lisce, bianche o trasparenti"], ["tavolozza", "colori acrilici (se le palline sono di vetro, adatti al vetro)"], ["pennello", "pennelli sottili e medi"], ["spugna", "una spugnetta per gli sfondi sfumati"], ["pennarello", "un pennarello oro o argento"], ["nastro", "nastro per appenderle"]],
      passi: [
        ["spugna", "Sgrassa la pallina con un panno e un po' d'alcol, così il colore tiene."],
        ["tavolozza", "Dipingi lo sfondo: stendi il colore con la spugnetta, oppure versane un po' dentro la pallina e ruotala per sfumarlo."],
        ["orologio", "Aspetta 30 minuti che asciughi."],
        ["pennello", "Con il pennello sottile disegna fiocchi di neve, stelle, pupazzi o i vostri nomi."],
        ["pennarello", "Aggiungi i dettagli con il pennarello oro."],
        ["decorata", "Lascia asciugare una notte, poi attacca il nastro e appendila."]],
      consiglio: "Scrivi la data sul retro: negli anni diventerà un ricordo da ritrovare ogni Natale." } },
    { icona: "💌", testo: "Biglietti di auguri fatti a mano", pagina: {
      tempo: "circa 30 minuti", per: "1 biglietto a testa", titoloIngredienti: "Materiali",
      ingredienti: [["cartoncino", "1 cartoncino da piegare a metà (un A4 va bene)"], ["carta", "ritagli di carta colorata"], ["forbici", "forbici"], ["colla", "colla stick"], ["pennarello", "pennarelli"], ["penna", "una penna bella per il messaggio"], ["busta", "una busta"]],
      passi: [
        ["cartoncino", "Piega il cartoncino a metà e passa l'unghia sulla piega per renderla netta."],
        ["forbici", "Ritaglia dalla carta colorata un albero, una stella o quello che ti viene in mente."],
        ["colla", "Incolla le forme sulla copertina."],
        ["pennarello", "Aggiungi i dettagli con i pennarelli: neve, lucine, una scritta."],
        ["penna", "Apri il biglietto e scrivi dentro il messaggio."],
        ["busta", "Firma, chiudi nella busta e scrivi il nome fuori."]],
      consiglio: "Fatevi i biglietti di nascosto e scambiateli solo alla fine." } },
    { icona: "✂️", testo: "Collage di cartoncini tagliati", nota: "forme irregolari di carta colorata, sovrapposte", pagina: {
      tempo: "circa 1 ora", per: "in due", titoloIngredienti: "Materiali",
      ingredienti: [["carta", "cartoncini di 5–8 colori"], ["cartoncino", "un foglio grande e scuro come base (A3 o A4)"], ["forbici", "forbici"], ["colla", "colla stick o vinilica"], ["penna", "una matita, solo per segnare dove mettere i pezzi"]],
      passi: [
        ["stella", "Scegliete il soggetto: un paesaggio invernale, un albero, una notte stellata, i vostri due profili."],
        ["forbici", "Ritagliate a mano libera forme irregolari, senza righello e senza disegnare prima: si taglia direttamente nel colore."],
        ["collage", "Provate a sovrapporle sul foglio senza incollare, dallo sfondo al primo piano, finché vi piace."],
        ["colla", "Incollate partendo dal fondo."],
        ["stella", "Aggiungete i dettagli piccoli (stelle, puntini, neve) con i ritagli avanzati."],
        ["collage", "Firmate il collage e appendetelo."]],
      consiglio: "Uno scarto non si butta: i ritagli avanzati diventano nuove forme." } },
    { icona: "✨", testo: "Passeggiata a vedere le luminarie" },
    { icona: "🧩", testo: "Puzzle guardando un film" },
    { icona: "🎲", testo: "Gioco da tavolo o carte" },
    { icona: "🎶", testo: "Playlist di Natale fatta in due", nota: "una canzone a testa, a turno" },
    { icona: "📸", testo: "Fotografie finte da cartolina" },
    // --- altre idee da fare con le mani (bozza delle pagine: da rileggere) ---
    { icona: "🏺", testo: "Piattini per gli anelli e portacandele in argilla", pagina: {
      tempo: "circa 1 ora (+ 2 giorni di asciugatura)", per: "2–3 pezzi", titoloIngredienti: "Materiali",
      ingredienti: [["argilla", "200 g di argilla che asciuga all'aria (bianca o terracotta)"], ["mattarello", "un mattarello"], ["ciotola", "una ciotolina da usare come forma e una tazzina per tagliare i cerchi"], ["versare", "un po' d'acqua per lisciare"], ["cartavetrata", "carta vetrata fine"], ["tavolozza", "colori acrilici"], ["pennello", "un pennello"], ["candela", "una candelina (meglio a LED) per il portacandele"]],
      passi: [
        ["argilla", "Lavora un pezzo di argilla tra le mani finché è morbido."],
        ["mattarello", "Stendilo a 5–6 mm di spessore."],
        ["ciotola", "Piattino: ricopri la ciotolina con la pellicola (così l'argilla non si attacca), ritaglia un cerchio con la tazzina e adagialo dentro per dargli la forma incavata. Portacandele: modella una pallina, schiacciala e premi al centro la candelina per fare l'incavo."],
        ["versare", "Liscia i bordi con le dita bagnate d'acqua."],
        ["orologio", "Lascia asciugare 24–48 ore in un posto asciutto, girando il pezzo dopo 12 ore."],
        ["cartavetrata", "Carteggia i bordi con la carta vetrata fine."],
        ["tavolozza", "Dipingi con gli acrilici e aspetta che asciughino."]],
      consiglio: "Quest'argilla non resiste all'acqua: il piattino è per gli anelli, non per lavarli. Per il portacandele è più sicura una candelina a LED." } },
    { icona: "🍊", testo: "Zucchero profumato all'arancia o alla cannella", pagina: {
      tempo: "circa 20 minuti (+ 2 giorni di riposo)", per: "1 barattolo", titoloIngredienti: "Ti serve",
      ingredienti: [["zucchero", "200 g di zucchero semolato"], ["arancia", "la scorza di 1 arancia non trattata (versione all'arancia)"], ["cannella", "2 cucchiaini di cannella in polvere (versione alla cannella)"], ["grattugia", "una grattugia"], ["barattolo", "1 barattolo di vetro con il tappo"], ["nastro", "nastro e un'etichetta"]],
      passi: [
        ["grattugia", "Grattugia la scorza dell'arancia senza prendere la parte bianca, che è amara."],
        ["ciotola", "Mescola la scorza (o la cannella) con lo zucchero, strofinandola tra le dita."],
        ["orologio", "Stendi lo zucchero su un foglio e lascialo asciugare 1–2 ore, così non fa muffa."],
        ["barattolo", "Versalo nel barattolo e chiudi."],
        ["nastro", "Aggiungi il nastro e scrivi l'etichetta."]],
      consiglio: "Aspetta 2–3 giorni: il profumo si diffonde in tutto lo zucchero. Ottimo nel tè e sui biscotti." } },
    { icona: "🌿", testo: "Pot-pourri di bucce d'arancia e chiodi di garofano", pagina: {
      tempo: "circa 20 minuti (+ 2 ore di forno)", per: "1 ciotola", titoloIngredienti: "Ti serve",
      ingredienti: [["arancia", "2 arance non trattate (si usano le bucce)"], ["chiodi", "10–15 chiodi di garofano"], ["cannella", "2–3 stecche di cannella"], ["anice", "1 anice stellato"], ["rametto", "rametti di rosmarino o di pino"], ["profumo", "qualche goccia di olio essenziale (facoltativo)"], ["ciotola", "una ciotola o un sacchetto di tela"]],
      passi: [
        ["arancia", "Taglia le bucce delle arance a strisce larghe."],
        ["forno", "Asciugale in forno a 80 °C per circa 2 ore, con lo sportello socchiuso, finché sono dure."],
        ["ciotola", "Mescola le bucce con i chiodi di garofano, la cannella e l'anice."],
        ["rametto", "Aggiungi i rametti."],
        ["profumo", "Se vuoi, versa qualche goccia di olio essenziale."],
        ["ciotola", "Metti tutto in una ciotola o in un sacchetto e appoggialo dove vuoi il profumo."]],
      consiglio: "Non è commestibile: tienilo lontano da animali e bambini piccoli. Quando il profumo si spegne, mescola e aggiungi qualche goccia di olio essenziale." } },
    { icona: "🍦", testo: "Gelato fatto in casa, senza gelatiera", pagina: {
      tempo: "circa 15 minuti (+ 6 ore di freezer)", per: "4–6 coppette", titoloIngredienti: "Ti serve",
      ingredienti: [["panna", "500 ml di panna fresca da montare, ben fredda"], ["lattina", "400 g di latte condensato zuccherato"], ["cucchiaino", "1 cucchiaino di estratto di vaniglia"], ["gelato", "il gusto: cacao amaro, frutta frullata, nocciole, biscotti sbriciolati…"], ["frusta", "uno sbattitore o una frusta"], ["contenitore", "un contenitore da freezer"]],
      passi: [
        ["frusta", "Monta la panna ben fredda fino a farla diventare soda."],
        ["lattina", "Mescola il latte condensato con la vaniglia e il gusto che vuoi."],
        ["ciotola", "Incorpora piano la panna montata con una spatola, dal basso verso l'alto, per non smontarla."],
        ["contenitore", "Versa nel contenitore e livella."],
        ["freezer", "Metti in freezer per almeno 6 ore."],
        ["gelato", "Tiralo fuori 5 minuti prima di servirlo."]],
      consiglio: "Per la frutta frulla 200 g di frutta e mescolala al latte condensato; per il cioccolato aggiungi 3 cucchiai di cacao amaro." } },
    { icona: "🌈", testo: "Tie-dye su una maglietta", pagina: {
      tempo: "circa 1 ora (+ 6–8 ore di posa)", per: "1 maglietta", titoloIngredienti: "Materiali",
      ingredienti: [["maglietta", "1 maglietta bianca di cotone, lavata"], ["flacone", "un kit per tie-dye con tinture e bottigliette"], ["elastico", "elastici"], ["guanti", "guanti di gomma"], ["sacchetto", "sacchetti di plastica o pellicola"], ["carta", "un telo o dei giornali per proteggere il tavolo"]],
      passi: [
        ["versare", "Bagna la maglietta e strizzala bene: deve essere umida, non gocciolante."],
        ["spirale", "Pizzica il centro e ruota a spirale fino a fare un disco."],
        ["elastico", "Fermalo con 3–4 elastici, in modo da dividerlo in spicchi."],
        ["flacone", "Metti i guanti e colora gli spicchi con le tinture, su entrambi i lati."],
        ["sacchetto", "Avvolgi in un sacchetto e lascia in posa 6–8 ore."],
        ["versare", "Sciacqua con acqua fredda finché l'acqua esce chiara, poi togli gli elastici."],
        ["maglietta", "Lava a parte in lavatrice la prima volta e lascia asciugare."]],
      consiglio: "Scegli colori vicini sulla ruota (blu, viola, rosa) per evitare il marrone fangoso dove si mescolano. Le tinture sporcano: usa vestiti vecchi e proteggi il tavolo. Segui sempre le istruzioni del kit: alcune tinture vogliono prima un bagno di soda." } },
    { icona: "🌸", testo: "Stampa con la lavanda su una maglietta", nota: "i fiori battuti col martello lasciano forma e colore", pagina: {
      tempo: "circa 1 ora", per: "1 maglietta", titoloIngredienti: "Materiali",
      ingredienti: [["maglietta", "1 maglietta o borsa di cotone bianco"], ["lavanda", "lavanda fresca, con fiori e foglie"], ["martello", "un martello (meglio di gomma)"], ["carta", "carta da forno o un panno sottile"], ["nastroadesivo", "nastro di carta"], ["cartoncino", "un cartone da mettere dentro la maglietta"], ["ferro", "un ferro da stiro"], ["cucchiaino", "facoltativo: 1 cucchiaio di allume per un bagno che fissa meglio il colore"]],
      passi: [
        ["ferro", "Lava e stira la maglietta (facoltativo: prima fai un bagno di 30 minuti in 1 litro d'acqua con 1 cucchiaio di allume e falla asciugare), poi infila il cartone all'interno."],
        ["lavanda", "Disponi la lavanda sul tessuto come un disegno: fiori, foglie, cuoricini."],
        ["carta", "Copri con la carta da forno e fissala con il nastro."],
        ["martello", "Batti con il martello su tutta la superficie, con colpi decisi, finché il colore passa."],
        ["lavanda", "Togli la carta e stacca i fiori: resta la loro impronta."],
        ["ferro", "Fissa il colore stirando il rovescio a temperatura media."]],
      consiglio: "Il colore resta tenue, è un disegno delicato. I colori vegetali sbiadiscono: lava a mano in acqua fredda e non esporre al sole. Prova prima su un pezzo di stoffa." } }
  ] },
  { giorno: 17, titolo: "", presentazione: "Oggi c'è una busta da aprire. Tocca il sigillo con calma e leggila quando hai due minuti solo per te.", tipo: "gioco", gioco: "lettera", sigillo: "❤️",
    destinatario: "Caro Babi,",
    testo: `Oggi ti tocca una letterina, perché se non sbaglio qui una certa coppia compie 5 mesi insieme. Sarò veloce, perché tutte le cose che provo sei sempre in un qualche modo riuscito miracolosamente a tirarmele fuori con dolcezza.

Non ho mai conosciuto nessuno come te, non ho mai conosciuto nessuno di cui saprei scrivere 24 cose che mi piacciono, eppure in questo caso è risultato più che naturale. Dalla prima all'ultima sono tutte cose per cui vado fiero di te. Ce ne sono queste e tante altre, ma ce n'è una assai negativa che spesso le sovrasta tutte.

Non riesci a riconoscere quanto vali. Io lo vedo e le persone intorno a te ugualmente, spero di riuscire con il tempo a trasmetterti anche solo una parte di ciò.

Questa sera brindiamo a questo piccolo traguardo e auguriamoci di passare altrettanti momenti belli insieme altre mille volte, perché ce lo meritiamo.`,
    firma: "Il TUO Luca"
  },
  { giorno: 18, titolo: "", presentazione: "Una casella per i desideri. Scrivi quello che vuoi (una parola, una frase, anche niente) e una lanterna sale nel cielo con il tuo pensiero. Restano tutte lì, e toccando una vecchia lanterna rileggi cosa avevi desiderato. Con il tempo il cielo si riempie, e sono curioso di vedere di cosa.", tipo: "gioco", gioco: "lanterne" },
  { giorno: 19, titolo: "", presentazione: "So che lavori spesso fuori casa e che ti piace risparmiare, quindi ho pensato a un piano per i pasti della settimana: scegli i giorni, ti propone i piatti da preparare in anticipo, ti fa la lista della spesa e ti dice quanto spendi e quanto risparmi rispetto a mangiare fuori. In più c'è un resoconto che controlla se mangi in modo equilibrato: non è un dottore, ma è un buon inizio.", tipo: "gioco", gioco: "mealprep" },
  // Stessa lista dell'altra casella «posti» (quella di Pisa), ma per Livorno. "id" tiene separati i "provato", i voti e i posti aggiunti dal telefono rispetto a quelli di Pisa.
  { giorno: 20, titolo: "", presentazione: "Se Pisa non basta c'è Livorno: stessa idea, stessi filtri, locali diversi e il mare a due passi. Segna dove siamo stati, aggiungi i nuovi, e quando non sappiamo dove andare lascia scegliere al caso.", tipo: "gioco", gioco: "posti", id: "livorno", citta: "Livorno", invito: "Dove ceniamo a Livorno?",
    categorie: ["Pizza", "Pesce", "Cucina toscana", "Sushi", "Hamburger", "Vegetariano", "Aperitivo", "Dolce", "Etnico"],
    zone: ["Centro", "Venezia", "Porto", "Lungomare", "Fuori città"],
    opzioni: {
      atmosfera: ["romantico", "vivace", "elegante", "all'aperto", "con vista", "occasione speciale"],
      serata: ["veloce", "serata lunga", "dopocena", "aperitivo", "tra amici"],
      pratico: ["serve prenotare", "senza prenotazione", "comodo a piedi", "parcheggio vicino"],
      particolare: ["eventi", "musica dal vivo", "serate a tema", "menu degustazione", "vegetariano", "senza glutine"]
    },
    posti: [
      // Elenco preparato con la ricerca su Maps. Gli orari e le chiusure vanno controllati prima di uscire.
      {nome:"Ristorante Il Molo", indirizzo:"Via S. Giovanni, 54", tipo:["Pesce","Cucina toscana"], zona:"Venezia", prezzo:"€€€", budget:40, atmosfera:[], serata:[], pratico:[], particolare:[], chiuso:[], pasti:["pranzo","cena"], tardi:true, orari:"dom 12–15:30 18–00; lun–ven 17–23:30; sab 12–15:30 18–00", nota:"Locale grazioso e sobrio noto per lo stufato di cacciucco, la pizza in stile casalingo e i piatti di carne.", link:"https://www.google.com/maps/place/Ristorante+Il+Molo/data=!4m2!3m1!1s0x12d5e97f7da5f9a3:0x870420547abb6adf"},
      {nome:"Osteria Antica Tradizione “La Barrocciaia”", indirizzo:"P.za Felice Cavallotti, 13", tipo:["Cucina toscana"], zona:"Centro", prezzo:"€€", budget:25, atmosfera:["all'aperto"], serata:["veloce","serata lunga"], pratico:["parcheggio vicino"], particolare:[], chiuso:["domenica","lunedì"], pasti:["pranzo","cena"], tardi:true, orari:"dom 11–15; lun chiuso; mar 11–15 17:30–23:30; mer 11–15 18–23:30; gio–sab 11–15 18–23", nota:"Secondi piatti, pasta e antipasti toscani, oltre a vino locale, in una semplice osteria con tavoli su una piazza.", link:"https://www.google.com/maps/place/Osteria+Antica+Tradizione+%E2%80%9CLa+Barrocciaia%E2%80%9D/data=!4m2!3m1!1s0x12d5e97c22c5df25:0x88b0d3110610c17b"},
      {nome:"Dietro l'Angolo Osteria Livornese", indirizzo:"Via Carraia, 14", tipo:["Cucina toscana"], zona:"Venezia", prezzo:"€€", budget:25, atmosfera:["romantico","all'aperto"], serata:[], pratico:["serve prenotare","parcheggio vicino"], particolare:["vegetariano"], chiuso:["lunedì"], pasti:["pranzo","cena"], tardi:true, orari:"dom 12:30–14 19:30–22; lun chiuso; mar–gio 12:30–14 19:30–22; ven–sab 12:30–14 19:30–23", nota:"Voto 4,6 su 826 recensioni; a cena chiuso lun.", link:"https://www.google.com/maps/place/Dietro+l'Angolo+Osteria+Livornese/data=!4m2!3m1!1s0x12d5e908ea77bcd1:0xe1039417ce7b49cb"},
      {nome:"Melafumo Livorno", indirizzo:"Via Mentana, 78", tipo:["Pesce"], zona:"Centro", prezzo:"€€", budget:25, atmosfera:[], serata:["serata lunga"], pratico:["serve prenotare"], particolare:[], chiuso:["mercoledì"], pasti:["pranzo","cena"], tardi:true, orari:"dom–mar 13–15 20–00; mer chiuso; gio–sab 13–15 20–00", nota:"Sostanziosi piatti di pesce e frutti di mare, in una trattoria informale e vivace piena di bandiere.", link:"https://www.google.com/maps/place/Melafumo+Livorno/data=!4m2!3m1!1s0x12d5e962d80ab9bf:0x4d4b1dee3956598d"},
      {nome:"il Ritrovino Osteria", indirizzo:"Piazza Colonnella, 16", tipo:["Cucina toscana"], zona:"Centro", prezzo:"€€", budget:35, atmosfera:[], serata:["serata lunga"], pratico:["serve prenotare","parcheggio vicino"], particolare:[], chiuso:["mercoledì"], pasti:["pranzo","cena"], tardi:false, orari:"dom 12:30–15 19:30–22; lun 12:30–14:30 19:45–21:45; mar 12:30–14:30 19:30–22; mer chiuso; gio 19:30–22; ven 12:30–14:30 19:45–22; sab 12:30–14:30 19:30–22", nota:"Voto 4,7 su 533 recensioni; a cena chiuso mer.", link:"https://www.google.com/maps/place/il+Ritrovino+Osteria/data=!4m2!3m1!1s0x12d5e9ad6d048da1:0xfc020302d67f8fec"},
      {nome:"Osteria della Venezia", indirizzo:"Viale Caprera, 43", tipo:["Pesce"], zona:"Venezia", prezzo:"€€", budget:35, atmosfera:[], serata:[], pratico:[], particolare:[], chiuso:[], pasti:["pranzo","cena"], tardi:true, orari:"dom 12:30–15 18:30–23; lun 18:30–23; mar–sab 12:30–15 18:30–23", nota:"Ristorante confortevole che serve abbondanti piatti di pesce e pasta casereccia.", link:"https://www.google.com/maps/place/Osteria+della+Venezia/data=!4m2!3m1!1s0x12d5e97fe48a6b85:0x1dc44da50bb62b64"},
      {nome:"Porto di Mare", indirizzo:"Viale Italia, 89", tipo:["Pesce","Cucina toscana"], zona:"Lungomare", prezzo:"€€€", budget:40, atmosfera:["all'aperto"], serata:["serata lunga"], pratico:["serve prenotare","parcheggio vicino"], particolare:["vegetariano"], chiuso:["giovedì"], pasti:["pranzo","cena"], tardi:true, orari:"dom–mer 12–15 18:30–23; gio chiuso; ven–sab 12–15 18:30–23", nota:"Piatti di pesce tradizionali livornesi in un locale accogliente con arredi colorati e patio all'aperto.", link:"https://www.google.com/maps/place/Porto+di+Mare/data=!4m2!3m1!1s0x12d5e99e579a0429:0x1e7346d849369a9b"},
      {nome:"Osteria Da...Un'altra Parte", indirizzo:"Via San Jacopo In Acquaviva, 3", tipo:["Cucina toscana"], zona:"Centro", prezzo:"€€", budget:35, atmosfera:["all'aperto"], serata:["serata lunga"], pratico:["serve prenotare","parcheggio vicino"], particolare:["vegetariano"], chiuso:["lunedì"], pasti:["pranzo","cena"], tardi:true, orari:"dom 12–15:30 18–23:30; lun chiuso; mar–mer 18–23:30; gio 18–23; ven–sab 12–15:30 18–23:30", nota:"Voto 4,6 su 460 recensioni; a cena chiuso lun.", link:"https://www.google.com/maps/place/Osteria+Da...Un'altra+Parte/data=!4m2!3m1!1s0x12d5e955eb381b9b:0x625abefdedcbc887"},
      {nome:"Il Tegolo in Venezia", indirizzo:"piazza dei Domenicani, 20", tipo:["Pesce"], zona:"Venezia", atmosfera:["romantico","all'aperto","con vista"], serata:["serata lunga"], pratico:["serve prenotare"], particolare:["vegetariano"], chiuso:["lunedì"], pasti:["pranzo","cena"], tardi:false, orari:"dom 12:30–15 19–22; lun chiuso; mar–sab 12:30–15 19–22", nota:"Ricette di pesce servite tra pietra e mattoni a vista in un locale intimo con soffitti di legno e camino.", link:"https://www.google.com/maps/place/Il+Tegolo+in+Venezia/data=!4m2!3m1!1s0x12d5e97d5f6bd1a3:0x80e1efd893583dc1"},
      {nome:"Osteria Del Mare", indirizzo:"Borgo dei Cappuccini, 5", tipo:["Pesce","Cucina toscana"], zona:"Centro", prezzo:"€€", budget:35, atmosfera:[], serata:["serata lunga"], pratico:["serve prenotare"], particolare:[], chiuso:["mercoledì","giovedì"], pasti:["pranzo","cena"], tardi:false, orari:"dom–mar 12:30–14:30 19:30–22:30; mer–gio chiuso; ven–sab 12:30–14:30 19:30–22:30", nota:"Spaghetti ai frutti di mare, pesce alla griglia e stufati toscani in un locale in stile pub a tema marittimo.", link:"https://www.google.com/maps/place/Osteria+Del+Mare/data=!4m2!3m1!1s0x12d5e9829fd2fc27:0xaef219aa3b0c527a"},
      {nome:"Trattoria Armandino - Specialitá di pesce", indirizzo:"Via L. da Vinci, 60a", tipo:["Pesce","Cucina toscana"], zona:"Fuori città", prezzo:"€€", budget:25, atmosfera:[], serata:["serata lunga"], pratico:["serve prenotare"], particolare:[], chiuso:["domenica","lunedì","sabato"], pasti:["pranzo","cena"], tardi:true, orari:"dom–lun chiuso; mar–ven 12–15 19–23; sab chiuso", nota:"Voto 4,7 su 2386 recensioni; a cena chiuso dom, lun, sab.", link:"https://www.google.com/maps/place/Trattoria+Armandino+-+Specialit%C3%A1+di+pesce/data=!4m2!3m1!1s0x12d5ebaf733ed42b:0x90fee5cb8de71a05"},
      {nome:"Osteria Red", indirizzo:"Via dell'Angiolo, 12", tipo:["Cucina toscana"], zona:"Venezia", prezzo:"€€", budget:25, atmosfera:["all'aperto"], serata:["serata lunga"], pratico:["serve prenotare","parcheggio vicino"], particolare:[], chiuso:["domenica","lunedì","mercoledì","giovedì"], pasti:["pranzo","cena"], tardi:false, orari:"dom 12:30–15; lun 12:30–14:30; mar 12:30–15 19:30–22:30; mer chiuso; gio 12:30–15; ven–sab 12:30–15 19:30–22:30", nota:"Voto 4,6 su 720 recensioni; a cena chiuso in 3 giorni su 7.", link:"https://www.google.com/maps/place/Osteria+Red/data=!4m2!3m1!1s0x12d5e945b23b085d:0x2547231f890ff114"},
      {nome:"La Vecchia Livorno", indirizzo:"Via Scali delle Cantine, 34", tipo:["Cucina toscana","Pesce"], zona:"Venezia", prezzo:"€€", budget:35, atmosfera:["all'aperto","con vista"], serata:["serata lunga"], pratico:["serve prenotare"], particolare:[], chiuso:[], pasti:["pranzo","cena"], tardi:false, orari:"dom 12–14 19–22; lun 19–22; mar–sab 12–14 19–22", nota:"Piatti di pesce e ricette toscane in un ambiente semplice con mattoni a vista e oggetti di rame d'epoca.", link:"https://www.google.com/maps/place/La+Vecchia+Livorno/data=!4m2!3m1!1s0x12d5ebd7c91a5e51:0x4ac5308ae8cca36c"},
      {nome:"La braceria osteria", indirizzo:"Via Ginori, 51", tipo:["Cucina toscana"], zona:"Centro", prezzo:"€€€", budget:50, atmosfera:[], serata:["serata lunga"], pratico:["serve prenotare"], particolare:[], chiuso:["martedì"], pasti:["pranzo","cena"], tardi:false, orari:"dom 12–15 19:30–22; lun 19:30–22; mar chiuso; mer–sab 19:30–22", nota:"Voto 4,7 su 122 recensioni; a cena chiuso mar.", link:"https://www.google.com/maps/place/La+braceria+osteria/data=!4m2!3m1!1s0x12d5e9001a66b4f5:0x685ac0968dbc028b"},
      {nome:"Il Porto", indirizzo:"Via S. Giovanni, 44", tipo:["Pesce"], zona:"Venezia", prezzo:"€€€", budget:55, atmosfera:["all'aperto"], serata:["serata lunga"], pratico:["serve prenotare","parcheggio vicino"], particolare:[], chiuso:[], pasti:["pranzo","cena"], tardi:true, orari:"dom–sab 07:30–00", nota:"Voto 4,6 su 7406 recensioni; a cena aperto tutti i giorni.", link:"https://www.google.com/maps/place/Il+Porto/data=!4m2!3m1!1s0x12d5e97f7c6ebc25:0xa2ae4cf8f0220a95"},
      {nome:"Azzighe • Osteria a metà", indirizzo:"Scali del Pontino, 19", tipo:["Cucina toscana"], zona:"Venezia", prezzo:"€€€", budget:55, atmosfera:["romantico"], serata:["serata lunga"], pratico:["serve prenotare"], particolare:[], chiuso:["domenica"], pasti:["cena"], tardi:false, orari:"dom chiuso; lun–sab 19:30–22:30", nota:"Voto 4,8 su 432 recensioni; a cena chiuso dom.", link:"https://www.google.com/maps/place/Azzighe+%E2%80%A2+Osteria+a+met%C3%A0/data=!4m2!3m1!1s0x12d5eb1553bc98a9:0x19bca6fc0e4317cb"},
      {nome:"Ristorante Il Cassettone della Nonna", indirizzo:"Via San Jacopo In Acquaviva, 114", tipo:["Cucina toscana"], zona:"Centro", prezzo:"€€", budget:35, atmosfera:[], serata:[], pratico:[], particolare:[], chiuso:["domenica"], pasti:["pranzo","cena"], tardi:false, orari:"dom 12:45–14:30; lun–ven 19:45–22:30; sab 12:30–14:30 19:45–22:30", nota:"Voto 4,4 su 766 recensioni; a cena chiuso dom.", link:"https://www.google.com/maps/place/Ristorante+Il+Cassettone+della+Nonna/data=!4m2!3m1!1s0x12d5e90a884ce623:0x780009941335228d"},
      {nome:"Cantina Senese", indirizzo:"Borgo dei Cappuccini, 95", tipo:["Cucina toscana","Pesce"], zona:"Centro", prezzo:"€€", budget:25, atmosfera:[], serata:["veloce","serata lunga"], pratico:["serve prenotare"], particolare:[], chiuso:["domenica"], pasti:["pranzo","cena"], tardi:true, orari:"dom 09–17; lun–sab 08:30–15 18–00", nota:"Piatti toscani abbondanti di pesce, frutti di mare e pasta, in un locale accogliente.", link:"https://www.google.com/maps/place/Cantina+Senese/data=!4m2!3m1!1s0x12d5e9781e296a07:0xe1d251bf36e38713"},
      {nome:"Trattoria Da Galileo", indirizzo:"Via della Campana, 20", tipo:["Pesce","Cucina toscana"], zona:"Venezia", prezzo:"€€", budget:35, atmosfera:[], serata:[], pratico:["serve prenotare"], particolare:[], chiuso:["domenica","mercoledì"], pasti:["pranzo","cena"], tardi:false, orari:"dom 12–14:30; lun–mar 12–14:30 19:30–22:30; mer chiuso; gio–sab 12–14:30 19:30–22:30", nota:"Cacciucco alla livornese tra arredi semplici e foto incorniciate in un locale rétro a conduzione familiare.", link:"https://www.google.com/maps/place/Trattoria+Da+Galileo/data=!4m2!3m1!1s0x12d5ebd7e83d9a79:0xc3a87f16f56af856"},
      {nome:"Trattoria L'Angelo d'Oro", indirizzo:"Piazza Giuseppe Mazzini, 15", tipo:["Cucina toscana"], zona:"Centro", prezzo:"€€", budget:25, atmosfera:[], serata:["serata lunga"], pratico:["serve prenotare","parcheggio vicino"], particolare:[], chiuso:["mercoledì"], pasti:["pranzo","cena"], tardi:false, orari:"dom–mar 12:30–14:30 19:30–22; mer chiuso; gio–sab 12:30–14:30 19:30–22", nota:"Voto 4,1 su 1698 recensioni; a cena chiuso mer.", link:"https://www.google.com/maps/place/Trattoria+L'Angelo+d'Oro/data=!4m2!3m1!1s0x12d5e97800b9b34b:0x423fb9f17792439"},
      {nome:"Le Botteghe nel Tegolo Livorno", indirizzo:"Piazza dei Domenicani, 20", tipo:["Pesce"], zona:"Venezia", prezzo:"€€", budget:35, atmosfera:["romantico","all'aperto"], serata:["serata lunga"], pratico:["serve prenotare","parcheggio vicino"], particolare:["musica dal vivo"], chiuso:["domenica","lunedì"], pasti:["pranzo","cena"], tardi:false, orari:"dom 12:15–15; lun chiuso; mar–sab 12:30–15 19:30–22:30", nota:"Voto 4,5 su 1381 recensioni; a cena chiuso dom, lun.", link:"https://www.google.com/maps/place/Le+Botteghe+nel+Tegolo+Livorno/data=!4m2!3m1!1s0x12d5ebd58e0e430d:0x5de6d83a955c1792"},
      {nome:"Osteria dagli Amici", indirizzo:"Piazza Giuseppe Mazzini, 32", tipo:["Cucina toscana"], zona:"Centro", prezzo:"€", budget:15, atmosfera:["all'aperto"], serata:["veloce","serata lunga"], pratico:["serve prenotare","parcheggio vicino"], particolare:[], chiuso:["domenica"], pasti:["pranzo","cena"], tardi:true, orari:"dom 10:30–15; lun–sab 10:30–15 19:30–23:30", nota:"Voto 4,2 su 875 recensioni; a cena chiuso dom.", link:"https://www.google.com/maps/place/Osteria+dagli+Amici/data=!4m2!3m1!1s0x12d5e99d57cee71b:0x54cac802243960d2"},
      {nome:"Ristorante Le Volte", indirizzo:"Via Calafati, 4", tipo:["Pesce"], zona:"Centro", prezzo:"€€€", budget:45, atmosfera:["romantico","all'aperto"], serata:["serata lunga"], pratico:["serve prenotare","parcheggio vicino"], particolare:[], chiuso:["martedì"], pasti:["pranzo","cena"], tardi:false, orari:"dom–lun 12:30–14:30 19:30–22:30; mar chiuso; mer–sab 12:30–14:30 19:30–22:30", nota:"Piatti di pasta, pesce e frutti di mare serviti in una sala con soffitti a volta o nella veranda.", link:"https://www.google.com/maps/place/Ristorante+Le+Volte/data=!4m2!3m1!1s0x12d5e9825cb32903:0x8da50cb32dfffda8"},
      {nome:"Ristorante La Barcarola", indirizzo:"Viale Giosuè Carducci, 39", tipo:["Pesce","Cucina toscana"], zona:"Centro", prezzo:"€€", budget:35, atmosfera:["elegante","all'aperto"], serata:["serata lunga"], pratico:["serve prenotare"], particolare:[], chiuso:["domenica"], pasti:["pranzo","cena"], tardi:false, orari:"dom chiuso; lun–sab 12:30–15:30 19:30–22:30", nota:"Cacciucco alla livornese e piatti di pesce in un locale dall'eleganza sobria con ampia terrazza e cantina.", link:"https://www.google.com/maps/place/Ristorante+La+Barcarola/data=!4m2!3m1!1s0x12d5ebdf50c30221:0x7a93d95588d41ef9"},
      {nome:"Trattoria la Lupa Livorno", indirizzo:"Via del Testaio, 21", tipo:["Pesce","Cucina toscana"], zona:"Centro", prezzo:"€€€", budget:45, atmosfera:["romantico"], serata:["serata lunga"], pratico:["serve prenotare","parcheggio vicino"], particolare:[], chiuso:["lunedì"], pasti:["pranzo","cena"], tardi:true, orari:"dom 12:30–16:30 19:30–00:30; lun chiuso; mar–sab 12:30–15:30 19:30–00:30", nota:"Caciucco, triglie e baccalà alla livornese in un locale rustico-chic con soffitti a volte di mattoni.", link:"https://www.google.com/maps/place/Trattoria+la+Lupa+Livorno/data=!4m2!3m1!1s0x12d5ebd0565514d1:0xab9e5a6e9a789056"},
      {nome:"Stuzzicheria di Mare", indirizzo:"Piazza Giuseppe Mazzini, 66", tipo:["Pesce"], zona:"Centro", prezzo:"€€", budget:35, atmosfera:["all'aperto"], serata:["veloce","serata lunga"], pratico:["serve prenotare","parcheggio vicino"], particolare:[], chiuso:["lunedì","martedì"], pasti:["pranzo","cena"], tardi:true, orari:"dom 08–15 18–23; lun–mar chiuso; mer–ven 08–15 18–23; sab 08–15:30 18–23", nota:"Cacciucco, fritture e pesce crudo, anche d'asporto, in un ambiente essenziale.", link:"https://www.google.com/maps/place/Stuzzicheria+di+Mare/data=!4m2!3m1!1s0x12d5e977d6090aad:0x6f2968efe7e7ccb6"},
      {nome:"Trattoria Antico Moro", indirizzo:"Via Enrico Bartelloni, 27", tipo:["Pesce","Cucina toscana"], zona:"Centro", prezzo:"€€€", budget:45, atmosfera:[], serata:["serata lunga"], pratico:["serve prenotare","parcheggio vicino"], particolare:[], chiuso:["mercoledì"], pasti:["pranzo","cena"], tardi:false, orari:"dom 09–17 19–22:30; lun–mar 19–22:30; mer chiuso; gio–sab 19–22:30", nota:"Cacciucco e triglie alla livornese in posto rustico con fiaschi al soffitto e bancone tappezzato di cartoline.", link:"https://www.google.com/maps/place/Trattoria+Antico+Moro/data=!4m2!3m1!1s0x12d5e97c10ee0d8b:0xdeecabe9fd5fc321"},
      {nome:"La Cucina di Livorno Azzurra", indirizzo:"Piazza della Vittoria, 9", tipo:["Pesce"], zona:"Centro", prezzo:"€€", budget:35, atmosfera:["all'aperto"], serata:["serata lunga"], pratico:["serve prenotare","parcheggio vicino"], particolare:[], chiuso:["domenica","lunedì","martedì"], pasti:["pranzo","cena"], tardi:false, orari:"dom 12–15; lun–mar chiuso; mer–sab 18–22", nota:"Osteria contemporanea: cacciucco e altre ricette di pesce in un ambiente curato con decori marinari, soffitti di legno e veranda.", link:"https://www.google.com/maps/place/%E2%80%9C+La+Cucina+di+Livorno+Azzurra%E2%80%9D+Osteria+Contemporanea+(Aragosta+Group)/data=!4m2!3m1!1s0x12d5e98247010047:0xc7a38c74ea0c9055"},
      {nome:"La Vongola Ubriaca", indirizzo:"Scali delle Ancore, 3", tipo:["Pesce"], zona:"Venezia", prezzo:"€€", budget:25, atmosfera:[], serata:["serata lunga"], pratico:["serve prenotare","parcheggio vicino"], particolare:[], chiuso:["mercoledì"], pasti:["pranzo","cena"], tardi:false, orari:"dom–mar 12–14 19–22; mer chiuso; gio–sab 12–14 19–22", nota:"Voto 4,6 su 348 recensioni; a cena chiuso mer.", link:"https://www.google.com/maps/place/La+Vongola+Ubriaca/data=!4m2!3m1!1s0x12d5e9003d2902f3:0xa25e8bfb272377da"},
      {nome:"Trattoria il Deserto", indirizzo:"Via Provinciale Pisana, 527", tipo:["Cucina toscana"], zona:"Fuori città", atmosfera:["all'aperto"], serata:["veloce","serata lunga"], pratico:["serve prenotare","parcheggio vicino"], particolare:[], chiuso:["domenica","sabato"], pasti:["pranzo","cena"], tardi:true, orari:"dom chiuso; lun–ven 12–15 19–23:30; sab 12–15", nota:"Voto 4,5 su 6505 recensioni; a cena chiuso dom, sab.", link:"https://www.google.com/maps/place/Trattoria+il+Deserto/data=!4m2!3m1!1s0x12d5eb937aaa4d1b:0x8afcd20362a20bb2"},
      {nome:"Trattoria La Cuciniera", indirizzo:"Via Guglielmo Oberdan, 70", tipo:["Pesce"], zona:"Centro", prezzo:"€€", budget:25, atmosfera:["all'aperto"], serata:["serata lunga"], pratico:["serve prenotare"], particolare:[], chiuso:["lunedì"], pasti:["pranzo","cena"], tardi:false, orari:"dom 12:30–15 20–22:30; lun chiuso; mar–sab 12–14:30 20–22:30", nota:"Voto 4,4 su 465 recensioni; a cena chiuso lun.", link:"https://www.google.com/maps/place/Trattoria+La+Cuciniera/data=!4m2!3m1!1s0x12d5e96359778bc1:0xff5849ea45dec532"},
      {nome:"Osteria La Corte del Bardo", indirizzo:"Scali Finocchietti, 21", tipo:["Cucina toscana"], zona:"Venezia", prezzo:"€€", budget:35, atmosfera:[], serata:["serata lunga"], pratico:["serve prenotare"], particolare:["vegetariano"], chiuso:["martedì"], pasti:["cena"], tardi:true, orari:"dom–lun 19:30–02; mar chiuso; mer–sab 19:30–02", nota:"Voto 4,4 su 93 recensioni; a cena chiuso mar.", link:"https://www.google.com/maps/place/OSTERIA+LA+CORTE+DEL+BARDO/data=!4m2!3m1!1s0x12d5e9004c739701:0x3d3c8c35cdb20638"},
      {nome:"Trattoria L'antica Venezia", indirizzo:"Piazza Dei Domenicani, 15", tipo:["Pesce"], zona:"Venezia", prezzo:"€€", budget:35, atmosfera:[], serata:["serata lunga"], pratico:["serve prenotare"], particolare:[], chiuso:["domenica","lunedì"], pasti:["pranzo","cena"], tardi:false, orari:"dom 12:30–14:30; lun chiuso; mar–sab 12:30–14:30 20–22:30", nota:"Voto 4,3 su 470 recensioni; a cena chiuso dom, lun.", link:"https://www.google.com/maps/place/Trattoria+L'antica+Venezia/data=!4m2!3m1!1s0x12d5ebd59eeca777:0x7d5c32b0f21d5298"},
      {nome:"L’ Antica Pizzeria Da Michele Livorno", indirizzo:"Viale Italia, 103", tipo:["Pizza"], zona:"Lungomare", prezzo:"€", budget:15, atmosfera:[], serata:[], pratico:["parcheggio vicino"], particolare:[], chiuso:[], pasti:["pranzo","cena"], tardi:true, orari:"dom–sab 11:45–00", nota:"Voto 4,7 su 956 recensioni; a cena aperto tutti i giorni.", link:"https://www.google.com/maps/place/L%E2%80%99+Antica+Pizzeria+Da+Michele+Livorno/data=!4m2!3m1!1s0x12d5e9004ab227ab:0x2b4be22381a722d0"},
      {nome:"Pizzeria 5 Impasti Livorno", indirizzo:"Via de Larderel, 44", tipo:["Pizza"], zona:"Centro", prezzo:"€", budget:15, atmosfera:["all'aperto"], serata:["veloce"], pratico:["serve prenotare"], particolare:["vegetariano"], chiuso:["lunedì"], pasti:["cena"], tardi:true, orari:"dom 19–23; lun chiuso; mar–sab 19–23", nota:"Voto 4,7 su 786 recensioni; a cena chiuso lun.", link:"https://www.google.com/maps/place/Pizzeria+5+Impasti+Livorno/data=!4m2!3m1!1s0x12d5e9e0b46e68db:0x3dbe547dcae411e2"},
      {nome:"Sabor a Mi - Pizzeria", indirizzo:"Piazza la Giovine Italia, 17/20", tipo:["Pizza"], zona:"Centro", prezzo:"€", budget:15, atmosfera:["all'aperto"], serata:["veloce","serata lunga"], pratico:["serve prenotare","parcheggio vicino"], particolare:["vegetariano"], chiuso:["martedì"], pasti:["cena"], tardi:true, orari:"dom 17:30–23:30; lun 17:30–22:30; mar chiuso; mer–gio 17:30–22:30; ven–sab 17:30–23:30", nota:"Voto 4,6 su 617 recensioni; a cena chiuso mar.", link:"https://www.google.com/maps/place/Sabor+a+Mi+-+Pizzeria/data=!4m2!3m1!1s0x12d5e9e5b4e56641:0xdfb41058bb58b54d"},
      {nome:"Chez Ugo", indirizzo:"Scali del Monte Pio, 35", tipo:["Pizza"], zona:"Venezia", prezzo:"€€", budget:25, atmosfera:["all'aperto"], serata:["serata lunga"], pratico:["serve prenotare"], particolare:["vegetariano","senza glutine"], chiuso:[], pasti:["pranzo","cena"], tardi:true, orari:"dom–sab 12–15 18:30–00", nota:"Pizze creative con opzioni senza glutine in un locale confortevole dotato di tavoli all'aperto sul canale.", link:"https://www.google.com/maps/place/Chez+Ugo/data=!4m2!3m1!1s0x12d5e97fc4f89747:0xc8f134e5cd01ff14"},
      {nome:"Vivere di pizza", indirizzo:"Via dell'Ardenza, 45", tipo:["Pizza"], zona:"Centro", prezzo:"€€", budget:25, atmosfera:[], serata:["veloce","serata lunga"], pratico:["serve prenotare","parcheggio vicino"], particolare:[], chiuso:["lunedì"], pasti:["cena"], tardi:true, orari:"dom 18:30–23; lun chiuso; mar–mer 18:30–23; gio 18:30–23:30; ven–sab 19–23:30", nota:"Voto 4,8 su 603 recensioni; a cena chiuso lun.", link:"https://www.google.com/maps/place/Vivere+di+pizza/data=!4m2!3m1!1s0x12d5eb32b55a9965:0xb5b9b6fd224550fc"},
      {nome:"Pizzeria Bianco e Nero", indirizzo:"Viale Giosuè Carducci, 75", tipo:["Pizza"], zona:"Centro", prezzo:"€", budget:15, atmosfera:["all'aperto"], serata:["veloce","serata lunga"], pratico:["serve prenotare","parcheggio vicino"], particolare:["vegetariano"], chiuso:["martedì"], pasti:["cena"], tardi:true, orari:"dom–lun 17–00; mar chiuso; mer–sab 17–00", nota:"Voto 4,2 su 1013 recensioni; a cena chiuso mar.", link:"https://www.google.com/maps/place/Pizzeria+Bianco+e+Nero/data=!4m2!3m1!1s0x12d5ebd9b557c109:0x6237a4583abecd92"},
      {nome:"Pizza 50 special", indirizzo:"Via Benedetto Brin, 3", tipo:["Pizza"], zona:"Centro", prezzo:"€€", budget:25, atmosfera:[], serata:[], pratico:[], particolare:[], chiuso:["lunedì"], pasti:["cena"], tardi:true, orari:"dom 19–23; lun chiuso; mar–sab 19–23", nota:"Voto 4,6 su 181 recensioni; a cena chiuso lun.", link:"https://www.google.com/maps/place/Pizza+50+special/data=!4m2!3m1!1s0x12d5e99c58b52d6f:0x215284de0170bae3"},
      {nome:"Spicchio di Luna - Pizza e Torta", indirizzo:"Via Basilicata, 9", tipo:["Pizza"], zona:"Centro", prezzo:"€€", budget:20, atmosfera:[], serata:["veloce"], pratico:["serve prenotare","parcheggio vicino"], particolare:["musica dal vivo","vegetariano"], chiuso:[], pasti:["cena"], tardi:true, orari:"dom–sab 18–23", nota:"Voto 4,7 su 288 recensioni; a cena aperto tutti i giorni.", link:"https://www.google.com/maps/place/Spicchio+di+Luna+-+Pizza+e+Torta/data=!4m2!3m1!1s0x12d5e924987c7963:0xbb74afe477c5974d"},
      {nome:"Pulciné - Pizza In Brace Gourmet", indirizzo:"Viale Italia, 191", tipo:["Pizza"], zona:"Lungomare", prezzo:"€€", budget:25, atmosfera:[], serata:["veloce","serata lunga"], pratico:["serve prenotare"], particolare:["vegetariano"], chiuso:["lunedì"], pasti:["cena"], tardi:true, orari:"dom 19:30–23:30; lun chiuso; mar–sab 19:30–23:30", nota:"Voto 4,3 su 1270 recensioni; a cena chiuso lun.", link:"https://www.google.com/maps/place/Pulcin%C3%A9+-+Pizza+In+Brace+Gourmet/data=!4m2!3m1!1s0x12d5e9a0fc478c0d:0x38f98ef9393b3f7b"},
      {nome:"MOVIDA Gourmet", indirizzo:"Via Leonardo Cambini, 2a", tipo:["Pizza"], zona:"Centro", prezzo:"€", budget:15, atmosfera:[], serata:["veloce"], pratico:[], particolare:[], chiuso:["lunedì"], pasti:["cena"], tardi:true, orari:"dom 19–23; lun chiuso; mar–sab 19–23", nota:"Voto 4,9 su 90 recensioni; a cena chiuso lun.", link:"https://www.google.com/maps/place/MOVIDA+Gourmet/data=!4m2!3m1!1s0x12d5e9196d5d05fd:0x83ede68c46ecd684"},
      {nome:"Era ora", indirizzo:"Piazza dei Legnami, 4", tipo:["Pizza"], zona:"Venezia", prezzo:"€", budget:15, atmosfera:[], serata:["veloce","serata lunga"], pratico:["serve prenotare","parcheggio vicino"], particolare:[], chiuso:[], pasti:["cena"], tardi:true, orari:"dom 19–00; lun–gio 19–23; ven–sab 19–00", nota:"Voto 4,3 su 1043 recensioni; a cena aperto tutti i giorni.", link:"https://www.google.com/maps/place/Era+ora/data=!4m2!3m1!1s0x12d5eb691b8c3057:0x4c16a8443e5bf3f5"},
      {nome:"Pizzeria Sarda", indirizzo:"Piazza della Vittoria, 34", tipo:["Pizza"], zona:"Centro", prezzo:"€", budget:15, atmosfera:["all'aperto"], serata:["veloce","serata lunga"], pratico:["serve prenotare","parcheggio vicino"], particolare:[], chiuso:["martedì"], pasti:["cena"], tardi:true, orari:"dom–lun 18:30–00; mar chiuso; mer–sab 18:30–00", nota:"Focacce, pizze e dolci artigianali tra arredi rustici di legno in un locale informale aperto negli anni 70.", link:"https://www.google.com/maps/place/Pizzeria+Sarda/data=!4m2!3m1!1s0x12d5e9651629f36f:0xcb4cd491134a7ae8"},
      {nome:"Sushi One Superior Livorno", indirizzo:"Via Antonio Bacchelli, 30", tipo:["Sushi"], zona:"Centro", prezzo:"€€", budget:25, atmosfera:[], serata:[], pratico:["serve prenotare","parcheggio vicino"], particolare:["vegetariano"], chiuso:[], pasti:["pranzo","cena"], tardi:true, orari:"dom–sab 12–15 19–23:30", nota:"Voto 4,6 su 1563 recensioni; a cena aperto tutti i giorni.", link:"https://www.google.com/maps/place/Sushi+One+Superior+Livorno/data=!4m2!3m1!1s0x12d5e9ae26920f3b:0x96be70950f2993c"},
      {nome:"Royal Sushi Livorno", indirizzo:"Via Fabio Filzi, 31", tipo:["Sushi"], zona:"Centro", prezzo:"€€", budget:35, atmosfera:["romantico"], serata:["veloce"], pratico:["serve prenotare","parcheggio vicino"], particolare:["vegetariano"], chiuso:[], pasti:["pranzo","cena"], tardi:true, orari:"dom–sab 12–15 19–23:30", nota:"Voto 4,6 su 1055 recensioni; a cena aperto tutti i giorni.", link:"https://www.google.com/maps/place/Royal+Sushi+Livorno/data=!4m2!3m1!1s0x12d5eb8354e5225b:0x36d9c67fe8ea0d65"},
      {nome:"Sushino Livorno - Tropical Experience", indirizzo:"Borgo dei Cappuccini, 36", tipo:["Sushi"], zona:"Centro", prezzo:"€€", budget:35, atmosfera:[], serata:[], pratico:[], particolare:[], chiuso:[], pasti:["pranzo","cena"], tardi:true, orari:"dom 12:30–15 19:30–23:30; lun–mar 19:30–23:30; mer 19:30–23; gio–sab 12:30–15 19:30–23", nota:"Voto 4,7 su 438 recensioni; a cena aperto tutti i giorni.", link:"https://www.google.com/maps/place/Sushino+Livorno+-+Tropical+Experience/data=!4m2!3m1!1s0x83cc86c3cfed4963:0x8ce5f10ef08207f7"},
      {nome:"Sushi Yoki", indirizzo:"Piazza Francesco Ferrucci, 17", tipo:["Sushi"], zona:"Centro", prezzo:"€€", budget:25, atmosfera:["all'aperto"], serata:["serata lunga"], pratico:["serve prenotare"], particolare:[], chiuso:[], pasti:["pranzo","cena"], tardi:true, orari:"dom–mar 12–15 19–23:30; mer 12–15 19–23; gio–sab 12–15 19–23:30", nota:"Voto 4,3 su 522 recensioni; a cena aperto tutti i giorni.", link:"https://www.google.com/maps/place/SUSHI+YOKI/data=!4m2!3m1!1s0x12d5eb3ebc7e3fa9:0x7934d4632a086a2a"},
      {nome:"Osaka Livorno", indirizzo:"Viale Ippolito Nievo, 8", tipo:["Sushi"], zona:"Centro", prezzo:"€€", budget:25, atmosfera:[], serata:["serata lunga"], pratico:["serve prenotare","parcheggio vicino"], particolare:["vegetariano"], chiuso:[], pasti:["pranzo","cena"], tardi:true, orari:"dom–sab 12–15 19–23", nota:"Voto 4,1 su 1451 recensioni; a cena aperto tutti i giorni.", link:"https://www.google.com/maps/place/Osaka+Livorno/data=!4m2!3m1!1s0x12d5ebdfd861019d:0x4c6afd6d6e1b8769"},
      {nome:"Sakura", indirizzo:"Via Alessandro Pieroni, 23", tipo:["Sushi"], zona:"Venezia", prezzo:"€", budget:15, atmosfera:["all'aperto"], serata:["serata lunga"], pratico:["serve prenotare"], particolare:["vegetariano"], chiuso:[], pasti:["pranzo","cena"], tardi:true, orari:"dom–sab 12–15 19:30–23:30", nota:"Sushi, sashimi e zuppe serviti su tovagliette di bambù in un locale minimal con arredi di legno scuro.", link:"https://www.google.com/maps/place/Sakura/data=!4m2!3m1!1s0x12d5e97ef5eef2e9:0x3dc1c06552c0ebfb"},
      {nome:"ZEN Livorno", indirizzo:"Via Borra, 45", tipo:["Sushi"], zona:"Venezia", prezzo:"€€", budget:25, atmosfera:["romantico","all'aperto"], serata:["serata lunga"], pratico:["serve prenotare","parcheggio vicino"], particolare:["vegetariano"], chiuso:[], pasti:["pranzo","cena"], tardi:true, orari:"dom 12:30–15 19:30–23:30; lun 19:30–23:30; mar–sab 12:30–15 19:30–23:30", nota:"Voto 4,4 su 467 recensioni; a cena aperto tutti i giorni.", link:"https://www.google.com/maps/place/ZEN+Livorno/data=!4m2!3m1!1s0x12d5e97e29c7af25:0x90f75c3ddb78ce9f"},
      {nome:"Borgo - burger in livorno since 2014", indirizzo:"Via delle Vele, 7", tipo:["Hamburger"], zona:"Centro", prezzo:"€", budget:15, atmosfera:[], serata:["veloce","serata lunga"], pratico:["serve prenotare","parcheggio vicino"], particolare:["vegetariano"], chiuso:["martedì"], pasti:["cena"], tardi:true, orari:"dom–lun 19–23; mar chiuso; mer–sab 19–23", nota:"Voto 4,3 su 1186 recensioni; a cena chiuso mar.", link:"https://www.google.com/maps/place/Borgo+-+burger+in+livorno+since+2014/data=!4m2!3m1!1s0x12d5e982a45fa43b:0x7dc70975761ebb33"},
      {nome:"I'm Burger", indirizzo:"Via Alessandro Pieroni, 29", tipo:["Hamburger"], zona:"Venezia", prezzo:"€", budget:15, atmosfera:["all'aperto"], serata:["veloce","serata lunga"], pratico:[], particolare:["vegetariano"], chiuso:[], pasti:["pranzo","cena"], tardi:false, orari:"dom–sab 12–14:30 19–22:30", nota:"Voto 4,4 su 935 recensioni; a cena aperto tutti i giorni.", link:"https://www.google.com/maps/place/I'm+Burger/data=!4m2!3m1!1s0x12d5e97e8c564b29:0x3483b8d7072d71e0"},
      {nome:"Paninoteca Skip Livorno", indirizzo:"Via Grande, 251", tipo:["Hamburger"], zona:"Centro", prezzo:"€", budget:15, atmosfera:["all'aperto"], serata:["veloce","serata lunga"], pratico:[], particolare:["vegetariano"], chiuso:[], pasti:["pranzo","cena"], tardi:true, orari:"dom–gio 12–03; ven–sab 12–05", nota:"Voto 4,4 su 280 recensioni; a cena aperto tutti i giorni.", link:"https://www.google.com/maps/place/Paninoteca+Skip+Livorno/data=!4m2!3m1!1s0x12d5e9aa10fb3c3d:0xa27caf5e460d5efe"},
      {nome:"Bad Elf pub", indirizzo:"Scali delle Ancore, 1", tipo:["Hamburger","Aperitivo"], zona:"Venezia", prezzo:"€", budget:15, atmosfera:["all'aperto"], serata:["veloce","serata lunga","aperitivo"], pratico:["serve prenotare"], particolare:["musica dal vivo","vegetariano"], chiuso:["lunedì"], pasti:["cena"], tardi:true, orari:"dom 18:30–00; lun chiuso; mar–gio 18:30–01; ven–sab 18:30–02", nota:"Birre, anche britanniche e artigianali, hamburger ed eventi musicali in un locale dagli arredi attuali.", link:"https://www.google.com/maps/place/Bad+Elf+pub/data=!4m2!3m1!1s0x12d5e97e6516fb69:0xf6ad1e83700f5ad7"},
      {nome:"Aldo's Burger", indirizzo:"Piazza Alfredo Sforzini, 25", tipo:["Hamburger"], zona:"Fuori città", prezzo:"€", budget:15, atmosfera:["all'aperto"], serata:["veloce","serata lunga"], pratico:["parcheggio vicino"], particolare:["vegetariano"], chiuso:["domenica"], pasti:["pranzo","cena"], tardi:true, orari:"dom chiuso; lun–sab 11:30–14:30 18:30–23", nota:"Voto 4,5 su 290 recensioni; a cena chiuso dom.", link:"https://www.google.com/maps/place/Aldo's+Burger/data=!4m2!3m1!1s0x12d5e91f051616df:0xf562f00989a112a7"},
      {nome:"Quo Vadis", indirizzo:"Piazza dell'Arsenale, 2", tipo:["Hamburger","Aperitivo"], zona:"Centro", prezzo:"€", budget:15, atmosfera:[], serata:["aperitivo"], pratico:[], particolare:[], chiuso:["mercoledì"], pasti:["pranzo","cena"], tardi:true, orari:"dom–lun 07–02; mar 07–01; mer chiuso; gio 07–01; ven–sab 07–02", nota:"Voto 4,4 su 637 recensioni; a cena chiuso mer.", link:"https://www.google.com/maps/place/Quo+Vadis/data=!4m2!3m1!1s0x12d5e982155618c3:0x64e1641c7b1ee7e7"},
      {nome:"La Casina di Alice", indirizzo:"Via Leonardo Cambini, 14", tipo:["Vegetariano","Cucina toscana"], zona:"Centro", prezzo:"€€", budget:25, atmosfera:["romantico","all'aperto"], serata:["serata lunga"], pratico:["serve prenotare"], particolare:["vegetariano"], chiuso:[], pasti:["pranzo","cena"], tardi:true, orari:"dom 12:30–15 19:30–23; lun–mar 19:30–23; mer 12:30–15 19:30–23; gio 12:39–15 19:30–23; ven–sab 12:30–15 19:30–23", nota:"Versioni vegane creative di piatti classici toscani, oltre a birre artigianali e dessert.", link:"https://www.google.com/maps/place/La+Casina+di+Alice/data=!4m2!3m1!1s0x12d5e970662f57c5:0x8f26f8644197d707"},
      {nome:"Davvero", indirizzo:"Piazza della Vittoria, 9", tipo:["Cucina toscana"], zona:"Centro", prezzo:"€€", budget:30, atmosfera:[], serata:[], pratico:["serve prenotare","parcheggio vicino"], particolare:["vegetariano"], chiuso:["domenica","lunedì","martedì"], pasti:["pranzo","cena"], tardi:true, orari:"dom 12:30–16; lun–mar chiuso; mer–sab 19:45–23:30", nota:"Cucina tipica casalinga con l'utilizzo di alimenti biologici a km0.", link:"https://www.google.com/maps/place/Davvero/data=!4m2!3m1!1s0x12d5e9f6cefcf53b:0x981d4af2927b934"},
      {nome:"Tailored Cocktail Bar", indirizzo:"piazza dei Domenicani, 19", tipo:["Aperitivo"], zona:"Venezia", prezzo:"€", budget:15, atmosfera:["all'aperto"], serata:["aperitivo"], pratico:["parcheggio vicino"], particolare:[], chiuso:["domenica","lunedì"], pasti:["cena"], tardi:true, orari:"dom–lun chiuso; mar–gio 19–00; ven–sab 19–02:30", nota:"Voto 4,6 su 169 recensioni; a cena chiuso dom, lun.", link:"https://www.google.com/maps/place/Tailored+Cocktail+Bar/data=!4m2!3m1!1s0x12d5ebc985fb4a11:0x91d4f4579bf450b6"},
      {nome:"Botanic Drink & Food Livorno", indirizzo:"Via Leonardo Cambini, 1", tipo:["Aperitivo"], zona:"Centro", prezzo:"€", budget:6, atmosfera:["all'aperto"], serata:["veloce","aperitivo"], pratico:[], particolare:["musica dal vivo"], chiuso:["lunedì"], pasti:["pranzo","cena"], tardi:true, orari:"dom 17–01; lun 07–15; mar–gio 07–01; ven–sab 07–02", nota:"Voto 4,7 su 200 recensioni; a cena chiuso lun.", link:"https://www.google.com/maps/place/Botanic+Drink+%26+Food+Livorno/data=!4m2!3m1!1s0x12d5e915d171c323:0x5bb6dcc3e7512798"},
      {nome:"Il Barroccino", indirizzo:"P.za Felice Cavallotti, 12", tipo:["Aperitivo"], zona:"Venezia", prezzo:"€", budget:15, atmosfera:["all'aperto"], serata:["aperitivo"], pratico:["parcheggio vicino"], particolare:["musica dal vivo"], chiuso:["lunedì"], pasti:["cena"], tardi:true, orari:"dom 18–00; lun chiuso; mar–gio 18–23; ven–sab 18–00", nota:"Voto 4,8 su 290 recensioni; a cena chiuso lun.", link:"https://www.google.com/maps/place/Il+Barroccino/data=!4m2!3m1!1s0x12d5e9d4971c7bb1:0x30203c1f373a1da7"},
      {nome:"Sketch", indirizzo:"Via Leonardo Cambini, 3", tipo:["Aperitivo"], zona:"Centro", prezzo:"€", budget:15, atmosfera:["all'aperto"], serata:["aperitivo"], pratico:[], particolare:["musica dal vivo"], chiuso:[], pasti:["cena"], tardi:true, orari:"dom–sab 17–01", nota:"Voto 4,5 su 218 recensioni; a cena aperto tutti i giorni.", link:"https://www.google.com/maps/place/Sketch/data=!4m2!3m1!1s0x12d5e97060fcfdd3:0xfc652198a58abac5"},
      {nome:"Frankie Pub", indirizzo:"Via de Larderel, 27", tipo:["Aperitivo"], zona:"Centro", prezzo:"€€", budget:20, atmosfera:["all'aperto"], serata:["veloce","aperitivo"], pratico:[], particolare:["musica dal vivo"], chiuso:["domenica","lunedì"], pasti:["cena"], tardi:true, orari:"dom–lun chiuso; mar–gio 18–01:30; ven–sab 18–02:30", nota:"Aperitivi, bistrot e cocktail bar. Voto 4,6 su 239 recensioni; a cena chiuso dom, lun.", link:"https://www.google.com/maps/place/Frankie+Pub+-+Aperitivi%2C+Bistrot+%26+Cocktail+Bar./data=!4m2!3m1!1s0x12d5e97d45cecbeb:0x11985640a8875907"},
      {nome:"Ex Victor Aperitivo Cocktail Livorno", indirizzo:"Via Cosimo del Fante, 15", tipo:["Aperitivo"], zona:"Centro", prezzo:"€", budget:15, atmosfera:["all'aperto"], serata:["veloce","aperitivo"], pratico:["parcheggio vicino"], particolare:[], chiuso:["domenica"], pasti:["cena"], tardi:false, orari:"dom chiuso; lun–sab 18–22", nota:"Voto 4,3 su 285 recensioni; a cena chiuso dom.", link:"https://www.google.com/maps/place/Ex+Victor+Aperitivo+Cocktail+Livorno/data=!4m2!3m1!1s0x12d5e97cfe2e1a2b:0xf79d200c4b05616a"},
      {nome:"Elektro Fusion", indirizzo:"Via Marco Mastacchi, 39", tipo:["Aperitivo"], zona:"Centro", prezzo:"€", budget:15, atmosfera:[], serata:["aperitivo"], pratico:["parcheggio vicino"], particolare:[], chiuso:["domenica","lunedì","martedì","mercoledì","giovedì"], pasti:["cena"], tardi:true, orari:"dom–gio chiuso; ven–sab 18:30–00", nota:"Voto 5,0 su 52 recensioni (poche); aperto solo venerdì e sabato.", link:"https://www.google.com/maps/place/Elektro+Fusion/data=!4m2!3m1!1s0x12d5eba91f3daadb:0xf76f833d179b21ee"},
      {nome:"Il Cardell'INO in Città", indirizzo:"Via Leonardo Cambini, 12", tipo:["Aperitivo"], zona:"Centro", prezzo:"€€", budget:25, atmosfera:["all'aperto"], serata:["veloce","serata lunga","aperitivo"], pratico:["serve prenotare"], particolare:["vegetariano"], chiuso:[], pasti:["cena"], tardi:true, orari:"dom–gio 18–01; ven–sab 18–02", nota:"Voto 4,7 su 61 recensioni; a cena aperto tutti i giorni.", link:"https://www.google.com/maps/place/Il+Cardell'INO+in+Citt%C3%A0/data=!4m2!3m1!1s0x12d5e9ad013630bb:0xd7ca0985a1ef13a0"},
      {nome:"Il punto gelato 4 mori", indirizzo:"Piazza Giuseppe Micheli, 7", tipo:["Dolce"], zona:"Centro", atmosfera:[], serata:[], pratico:[], particolare:[], chiuso:[], pasti:["pranzo","cena"], tardi:true, orari:"dom–sab 11:30–00:30", nota:"Voto 4,8 su 112 recensioni; aperto tutti i giorni fino a mezzanotte e mezza.", link:"https://www.google.com/maps/place/Il+punto+gelato+4+mori/data=!4m2!3m1!1s0x12d5e9003f942689:0x49c6ddf1c93688ee"},
      {nome:"Caprilli", indirizzo:"Via dei Funaioli, 2", tipo:["Dolce"], zona:"Centro", atmosfera:[], serata:[], pratico:[], particolare:[], chiuso:[], pasti:["pranzo","cena"], tardi:true, orari:"dom–sab 12–00", nota:"Voto 4,5 su 1228 recensioni; aperto tutti i giorni fino a mezzanotte.", link:"https://www.google.com/maps/place/Caprilli/data=!4m2!3m1!1s0x12d5e99fb2636a57:0xbc20d3ac0b7daeac"},
      {nome:"Gelateria Caprilli", indirizzo:"P.za Cavour, 24", tipo:["Dolce"], zona:"Centro", atmosfera:[], serata:[], pratico:[], particolare:[], chiuso:[], pasti:["pranzo","cena"], tardi:true, orari:"dom–sab 12–00", nota:"Voto 4,4 su 151 recensioni; aperto tutti i giorni fino a mezzanotte.", link:"https://www.google.com/maps/place/Gelateria+Caprilli/data=!4m2!3m1!1s0x12d5e901685d0b6f:0x1c58f452353206b8"},
      {nome:"New Lal Qila", indirizzo:"Via Magenta, 72", tipo:["Etnico"], zona:"Centro", prezzo:"€", budget:15, atmosfera:[], serata:["serata lunga"], pratico:["serve prenotare"], particolare:["vegetariano"], chiuso:[], pasti:["pranzo","cena"], tardi:true, orari:"dom 11:30–15 19–23; lun 19–23; mar 11:40–15 19–23; mer 11:45–15 19–23; gio 11:40–15 19–23; ven 11:30–15 19–23; sab 11:45–15 19–23", nota:"Cucina indiana. Voto 4,8 su 1074 recensioni; a cena aperto tutti i giorni.", link:"https://www.google.com/maps/place/New+Lal+Qila/data=!4m2!3m1!1s0x12d5e97b20f3606d:0xec6d17370ab2bb3c"},
      {nome:"India Gate", indirizzo:"P.za del Cisternone, 7", tipo:["Etnico"], zona:"Centro", prezzo:"€", budget:15, atmosfera:[], serata:["serata lunga"], pratico:["serve prenotare","parcheggio vicino"], particolare:["vegetariano"], chiuso:[], pasti:["pranzo","cena"], tardi:true, orari:"dom–lun 11–15 18–23:30; mar 18–23:30; mer–sab 11–15 18–23:30", nota:"Cucina indiana. Voto 4,7 su 1124 recensioni; a cena aperto tutti i giorni.", link:"https://www.google.com/maps/place/India+Gate/data=!4m2!3m1!1s0x12d5e9627e11f221:0x17784c7f0433a8a3"},
      {nome:"Ristorante Cinese La Giada", indirizzo:"Viale Giosuè Carducci, 114", tipo:["Etnico"], zona:"Centro", prezzo:"€", budget:15, atmosfera:[], serata:["serata lunga"], pratico:["parcheggio vicino"], particolare:["vegetariano"], chiuso:[], pasti:["pranzo","cena"], tardi:true, orari:"dom–sab 11–15 18–00", nota:"Voto 4,2 su 564 recensioni; a cena aperto tutti i giorni.", link:"https://www.google.com/maps/place/Ristorante+Cinese+La+Giada/data=!4m2!3m1!1s0x12d5ebe0498b3c5f:0x57a14268de76d0f6"},
      {nome:"Nihao", indirizzo:"Via de Larderel, 13/15", tipo:["Etnico"], zona:"Centro", prezzo:"€", budget:15, atmosfera:[], serata:["veloce","serata lunga"], pratico:["parcheggio vicino"], particolare:["vegetariano"], chiuso:[], pasti:["pranzo","cena"], tardi:true, orari:"dom–sab 11–15 17:30–00", nota:"Voto 4,2 su 308 recensioni; a cena aperto tutti i giorni.", link:"https://www.google.com/maps/place/Nihao/data=!4m2!3m1!1s0x12d5e97d412a977b:0x2e4d8d1cee368695"},
      {nome:"Ristorante Cinese Al Mare", indirizzo:"Corso Giuseppe Mazzini, 341", tipo:["Etnico"], zona:"Centro", prezzo:"€", budget:15, atmosfera:[], serata:["veloce","serata lunga"], pratico:[], particolare:[], chiuso:[], pasti:["pranzo","cena"], tardi:true, orari:"dom–lun 11–14:45 17:30–22:50; mar 11–14:45 17:30–00; mer–sab 11–14:45 17:30–22:50", nota:"Voto 4,2 su 210 recensioni; a cena aperto tutti i giorni.", link:"https://www.google.com/maps/place/Ristorante+Cinese+Al+Mare+Di+You+Donglan/data=!4m2!3m1!1s0x12d5e99d873675d9:0x8811b90e18aac122"},
      {nome:"La Fortuna", indirizzo:"Via Grande, 235", tipo:["Etnico"], zona:"Centro", prezzo:"€€", budget:25, atmosfera:[], serata:["serata lunga"], pratico:["parcheggio vicino"], particolare:[], chiuso:[], pasti:["pranzo","cena"], tardi:true, orari:"dom 11–15 18–23:30; lun–sab 11–15 18–00", nota:"Voto 4,0 su 516 recensioni; a cena aperto tutti i giorni.", link:"https://www.google.com/maps/place/La+Fortuna/data=!4m2!3m1!1s0x12d5e978b35d8241:0x53cd5c872e750434"},
      {nome:"Chef Ayhan Turkish Kebab & Pizza", indirizzo:"Via dei Funaioli, 45", tipo:["Etnico"], zona:"Centro", prezzo:"€", budget:6, atmosfera:[], serata:["veloce","serata lunga"], pratico:[], particolare:["vegetariano"], chiuso:[], pasti:["pranzo","cena"], tardi:true, orari:"dom–sab 12–02", nota:"Voto 4,7 su 311 recensioni; a cena aperto tutti i giorni.", link:"https://www.google.com/maps/place/Chef+Ayhan+Turkish+Kebab+%26+Pizza/data=!4m2!3m1!1s0x12d5e99e54aec737:0x3eac5cfa59e7a1ef"},
      {nome:"MED (2) İstanbul Casa del Kebap & Pizza", indirizzo:"Via Grande, 147", tipo:["Etnico"], zona:"Venezia", prezzo:"€", budget:6, atmosfera:["all'aperto"], serata:["veloce","serata lunga"], pratico:[], particolare:["vegetariano"], chiuso:[], pasti:["pranzo","cena"], tardi:true, orari:"dom–lun 11–00; mar 11–23; mer–sab 11–00", nota:"Voto 4,8 su 99 recensioni; a cena aperto tutti i giorni.", link:"https://www.google.com/maps/place/MED+(2)+%C4%B0stanbul+Casa+del+Kebap+%26+Pizza/data=!4m2!3m1!1s0x12d5e9d86b4b1cf1:0x615460e4df01768f"},
      {nome:"Med (1) İstanbul Casa del Kebab & Pizza", indirizzo:"Via P. A. del Corona, 149", tipo:["Etnico"], zona:"Centro", prezzo:"€", budget:6, atmosfera:["all'aperto"], serata:["veloce","serata lunga"], pratico:[], particolare:[], chiuso:[], pasti:["pranzo","cena"], tardi:true, orari:"dom–mar 11–00; mer–gio 11–23:30; ven–sab 11–00", nota:"Voto 4,7 su 217 recensioni; a cena aperto tutti i giorni.", link:"https://www.google.com/maps/place/Med+(1)+%C4%B0stanbul+Casa+del+Kebab+%26+Pizza/data=!4m2!3m1!1s0x12d5e9a7885f905f:0xfb05d72f0af84d95"},
      {nome:"Bona me Grill Kebab Pizza", indirizzo:"Via S. Giovanni, 64", tipo:["Etnico"], zona:"Venezia", prezzo:"€", budget:6, atmosfera:["all'aperto"], serata:["veloce","serata lunga"], pratico:[], particolare:["vegetariano"], chiuso:[], pasti:["pranzo","cena"], tardi:true, orari:"dom–sab 11–00", nota:"Voto 4,7 su 182 recensioni; a cena aperto tutti i giorni.", link:"https://www.google.com/maps/place/Bona+me+Grill+Kebab+Pizza/data=!4m2!3m1!1s0x12d5e9bd11c2ed43:0x5ef677e69034bcb1"},
      {nome:"Calavera Restaurant - Livorno", indirizzo:"C.C Porta a Mare, Via Edda Fagni", tipo:["Etnico"], zona:"Centro", prezzo:"€€", budget:20, atmosfera:[], serata:["veloce","serata lunga"], pratico:["serve prenotare","parcheggio vicino"], particolare:[], chiuso:[], pasti:["pranzo","cena"], tardi:true, orari:"dom–gio 12–15 18:30–22:30; ven–sab 12–15 18:30–23", nota:"Tacos, burritos, fajitas, sangria e menù limited edition per la tua experiencia mexicana.", link:"https://www.google.com/maps/place/Calavera+Restaurant+-+Livorno/data=!4m2!3m1!1s0x12d5e927cb8fd139:0xc7767aa03632864f"},
      {nome:"Bar Dar Lalla", indirizzo:"Via Santa Giulia, 10", tipo:["Etnico"], zona:"Venezia", prezzo:"€", budget:15, atmosfera:["all'aperto"], serata:["veloce","serata lunga"], pratico:[], particolare:[], chiuso:["mercoledì"], pasti:["pranzo","cena"], tardi:true, orari:"dom–mar 08:30–23:30; mer chiuso; gio 08:30–23:30; ven–sab 08:30–00:30", nota:"Ristorante arabo, marocchino e tunisino. Voto 5,0 su 100 recensioni; a cena chiuso mer.", link:"https://www.google.com/maps/place/Bar+Dar+Lalla+ristorante+arabo+marocchino+tunisino/data=!4m2!3m1!1s0x12d5e900633e96c5:0x6aa6aa75c9818b7b"},
      {nome:"Osteria Ardenza", indirizzo:"Via Antonio Pacinotti, 55", tipo:["Cucina toscana","Pesce"], zona:"Fuori città", prezzo:"€€", budget:35, atmosfera:["all'aperto"], serata:["serata lunga"], pratico:["serve prenotare","parcheggio vicino"], particolare:["vegetariano"], chiuso:["lunedì","martedì"], pasti:["pranzo","cena"], tardi:true, orari:"dom 12:30–14:30 19–22:30; lun chiuso; mar 09–17; mer–sab 19–23", nota:"Voto 4,5 su 253 recensioni; a cena chiuso lun, mar.", link:"https://www.google.com/maps/place/Osteria+Ardenza/data=!4m2!3m1!1s0x12d5e97440042c69:0xfc6b8517f1b37c89"},
      {nome:"Pizzeria Ardenza", indirizzo:"Via Uberto Mondolfi, 99", tipo:["Pizza"], zona:"Fuori città", prezzo:"€", budget:15, atmosfera:[], serata:["veloce","serata lunga"], pratico:["serve prenotare"], particolare:[], chiuso:["martedì"], pasti:["cena"], tardi:true, orari:"dom–lun 16–23; mar chiuso; mer–sab 16–23", nota:"Voto 4,1 su 299 recensioni; a cena chiuso mar.", link:"https://www.google.com/maps/place/Pizzeria+Ardenza/data=!4m2!3m1!1s0x12d5e91fb70ee641:0xebf22aa89e31967c"},
      {nome:"Cusin del Mar", indirizzo:"Via del Littorale, 164", tipo:["Pesce"], zona:"Fuori città", prezzo:"€€€", budget:55, atmosfera:["romantico"], serata:[], pratico:["serve prenotare","parcheggio vicino"], particolare:["menu degustazione","vegetariano"], chiuso:[], pasti:["pranzo","cena"], tardi:false, orari:"dom 12:30–14 19:30–21:30; lun–gio 19–21:30; ven 19–21:45; sab 12:30–14 19:30–21:30", nota:"Menù degustazione di pesce \"Stella di Mare\" servito portata dopo portata.", link:"https://www.google.com/maps/place/Cusin+del+Mar/data=!4m2!3m1!1s0x12d5e90046c4afe3:0x5e6df90b4083d471"},
      {nome:"Ristorante Andana Livorno", indirizzo:"Via del Molo Mediceo, 22", tipo:["Pesce"], zona:"Centro", prezzo:"€€€", budget:45, atmosfera:["all'aperto"], serata:["serata lunga"], pratico:["serve prenotare","parcheggio vicino"], particolare:[], chiuso:[], pasti:["pranzo","cena"], tardi:true, orari:"dom–sab 08–23", nota:"Voto 4,2 su 672 recensioni; a cena aperto tutti i giorni.", link:"https://www.google.com/maps/place/Ristorante+Andana+Livorno/data=!4m2!3m1!1s0x12d5e9824e26b0a1:0xd508b6b467720428"},
      {nome:"La terrazza da salvatore", indirizzo:"Piazza delle carrozze, 37", tipo:["Cucina toscana","Pizza"], zona:"Fuori città", prezzo:"€", budget:15, atmosfera:[], serata:["veloce","serata lunga"], pratico:["serve prenotare","parcheggio vicino"], particolare:[], chiuso:["martedì"], pasti:["pranzo","cena"], tardi:true, orari:"dom–lun 10–00; mar chiuso; mer–sab 10–00", nota:"Voto 4,2 su 189 recensioni; a cena chiuso mar.", link:"https://www.google.com/maps/place/La+terrazza+da+salvatore/data=!4m2!3m1!1s0x12d5e8cbe4a0f4e5:0xe3b2141b4f62825f"},
      {nome:"Ristorante La Bisteccheria", indirizzo:"Piazza delle Carrozze, 29", tipo:["Cucina toscana"], zona:"Fuori città", prezzo:"€€€", budget:50, atmosfera:["romantico"], serata:["serata lunga"], pratico:["serve prenotare","parcheggio vicino"], particolare:[], chiuso:["lunedì"], pasti:["pranzo","cena"], tardi:true, orari:"dom 12:30–15 19:30–23:30; lun chiuso; mar–sab 12:30–15 19:30–23:30", nota:"Pasta casareccia, pizza e piatti di carne serviti tra lumi di candele in locale rustico con sedie impagliate.", link:"https://www.google.com/maps/place/Ristorante+La+Bisteccheria/data=!4m2!3m1!1s0x12d5e8cbe8ffd959:0x38dbbd1060561581"},
      {nome:"Trattoria Fastidio", indirizzo:"Via Piero Donnini, 68", tipo:["Cucina toscana"], zona:"Centro", prezzo:"€", budget:15, atmosfera:[], serata:[], pratico:["serve prenotare","parcheggio vicino"], particolare:[], chiuso:["domenica","sabato"], pasti:["pranzo","cena"], tardi:false, orari:"dom chiuso; lun–ven 12:15–14:30 19:30–21:30; sab 12:15–14:30", nota:"Voto 4,3 su 494 recensioni; a cena chiuso dom, sab.", link:"https://www.google.com/maps/place/Trattoria+FASTIDIO/data=!4m2!3m1!1s0x12d5ebe1573e46b7:0x7909f7b304711b95"},
      {nome:"La Pina D'Oro", indirizzo:"Via della Pina d'Oro, 10", tipo:["Pesce"], zona:"Venezia", prezzo:"€€", budget:25, atmosfera:[], serata:[], pratico:[], particolare:[], chiuso:["martedì"], pasti:["pranzo","cena"], tardi:false, orari:"dom 12:30–14:30 19–22; lun 19–22; mar chiuso; mer–ven 19–22; sab 12:30–14:30 19–22", nota:"Voto 4,5 su 912 recensioni; a cena chiuso mar.", link:"https://www.google.com/maps/place/La+Pina+D'Oro/data=!4m2!3m1!1s0x12d5e97d687ade33:0xbba71778da685667"},
      {nome:"Osteria La Sgranata", indirizzo:"Via di Salviano, 43a", tipo:["Cucina toscana"], zona:"Centro", prezzo:"€€", budget:35, atmosfera:[], serata:["serata lunga"], pratico:["serve prenotare","parcheggio vicino"], particolare:[], chiuso:["domenica","lunedì","martedì"], pasti:["pranzo","cena"], tardi:true, orari:"dom 13–17; lun–mar chiuso; mer–sab 20–00", nota:"Voto 4,4 su 767 recensioni; a cena chiuso dom, lun, mar.", link:"https://www.google.com/maps/place/Osteria+La+Sgranata/data=!4m2!3m1!1s0x12d5e95dd59c3ec3:0xbc740efeda8a0bd2"},
      {nome:"Ristorante L'Ostriconda", indirizzo:"Viale Italia, 20", tipo:["Pesce"], zona:"Lungomare", prezzo:"€", budget:15, atmosfera:["all'aperto"], serata:["veloce"], pratico:[], particolare:[], chiuso:[], pasti:["pranzo","cena"], tardi:false, orari:"dom 12–14:30 19–22:30; lun 19–22; mar–gio 12–14:30 19–22:30; ven 12–14:30 19–21:30; sab 12–14:30 19–22:30", nota:"Voto 4,0 su 619 recensioni; a cena aperto tutti i giorni.", link:"https://www.google.com/maps/place/Ristorante+L'Ostriconda/data=!4m2!3m1!1s0x12d5e99e86d1e98d:0x824f49f615d56d40"},
      {nome:"Ristorante Oasi del porto", indirizzo:"Viale Italia, 375", tipo:["Cucina toscana"], zona:"Lungomare", prezzo:"€€€", budget:50, atmosfera:["all'aperto"], serata:["veloce","serata lunga"], pratico:["serve prenotare","parcheggio vicino"], particolare:["musica dal vivo"], chiuso:[], pasti:["pranzo","cena"], tardi:true, orari:"dom–sab 07–00", nota:"Voto 4,4 su 1544 recensioni; a cena aperto tutti i giorni.", link:"https://www.google.com/maps/place/Ristorante+%22Oasi+del+porto%22/data=!4m2!3m1!1s0x12d5e9f6550d0a43:0xf82c43b12036caee"},
      {nome:"Surfer Joe Diner", indirizzo:"Terrazza Mascagni, 2", tipo:["Hamburger"], zona:"Lungomare", prezzo:"€", budget:15, atmosfera:["all'aperto","con vista"], serata:["veloce","serata lunga"], pratico:["serve prenotare","parcheggio vicino"], particolare:["musica dal vivo","vegetariano"], chiuso:["lunedì","martedì","mercoledì","giovedì"], pasti:["pranzo","cena"], tardi:true, orari:"dom 10–23; lun–gio 10–17; ven 10–23; sab 10–00", nota:"Burger, pancake e musica rock dal vivo in un diner americano con pavimento a scacchi, divanetti e vista mare.", link:"https://www.google.com/maps/place/Surfer+Joe+Diner/data=!4m2!3m1!1s0x12d5e9a1f791fa45:0x19c08a31e4866296"},
      {nome:"La Bell’Ardenza", indirizzo:"Via Oreste Franchini, 4/6", tipo:["Cucina toscana"], zona:"Fuori città", prezzo:"€€€", budget:45, atmosfera:[], serata:[], pratico:["serve prenotare"], particolare:[], chiuso:[], pasti:["cena"], tardi:false, orari:"dom 19–22:30; lun–gio 19–22; ven–sab 19–22:30", nota:"Voto 4,7 su 51 recensioni; a cena aperto tutti i giorni.", link:"https://www.google.com/maps/place/La+Bell%E2%80%99Ardenza/data=!4m2!3m1!1s0x12d5e9001741de75:0xf73df3c6e02a1839"}
    ] },
  { giorno: 21, titolo: "", presentazione: "Questa scatola è fatta apposta per essere difficile da aprire: devi sciogliere il fiocco, tagliare il nastro, grattare la carta, girare la chiave, staccare il sigillo e far saltare il coperchio, e se sbagli ricomincia da capo. Dentro c'è un buono, ma te lo devi guadagnare.", tipo: "gioco", gioco: "regalo", buono: { titolo: "Scegli il film", testo: "senza lamentele da parte mia", nota: "Valido per una serata film: scegli tu, io non fiato.", firma: "" } },
  { giorno: 22, titolo: "", presentazione: "Anche Ace voleva il suo momento: ecco il suo ritratto fatto di lettere, con la pettorina e quello sguardo dolce. Cambia stile, dettaglio e colori, e salvalo come sfondo se ti serve un cane in più sul telefono.", tipo: "gioco", gioco: "ritratto", id: "ace", nome: "Ace", foto: "media/ace.png", sfondo: "adatta", inverti: false, dett: 110, parola: "ACE" },
  { giorno: 23, titolo: "", presentazione: "Visto che non posso mandarti dei fiori che durino, eccone un mazzo che non appassisce. Ondeggia piano, perde ogni tanto un petalo e, se lo tocchi, ne lascia cadere altri. Cambia i colori, cambia i fiori e salvalo come sfondo: per le giornate in cui hai bisogno di vedere qualcosa di bello.", tipo: "gioco", gioco: "bouquet", dedica: "" },     // dedica: una frase che compare in basso sulla cartolina (es. "Per te")
  // CASELLA 24 (la Vigilia): la lettera finale, da scrivere. Funziona come la lettera della casella 17: finché "testo" è vuoto compare "La lettera è ancora da scrivere".
  { giorno: 24, titolo: "", presentazione: "L'ultima casella. Tocca il sigillo quando sei tranquillo e hai un momento solo tuo: ti ho scritto due righe, come l'altra volta.", tipo: "gioco", gioco: "lettera", sigillo: "🎄", invito: "L'ultima casella è per te: tocca il sigillo ✉️",
    destinatario: "Caro Babi,",
    testo: `Ad una settimana esatta dall'altra letterina te ne arriva un'altra altrettanto sintetica. Spero di essere riuscito a trasmettere un po' di bellezza e divertimento, perché qua dentro ho provato a mettere un po' di tutto ciò che spero ti piaccia, e ti sia utile.

Per quando leggerai questa letterina saremo (si spera) sdraiati insieme (o in chiamata) sul divano nella casa nuova. Nel caso ci troviamo in questa posizione (altrimenti devi immaginartelo) vorrei che tu ti guardassi intorno e apprezzassi in modo oggettivo e senza svalutarti dove sei arrivato.

Hai fatto cose che molti non si sognano nemmeno al doppio della tua età e le hai fatte con fatica e costanza.

Non immagino momento migliore per augurarti anche se in anticipo un buon Natale.`,
    firma: "Il tuo amore, Luca"
  },
];
