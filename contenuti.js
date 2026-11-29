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
                       Facoltativo: invito: "Cosa facciamo?" (testo prima di tirare a sorte)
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
  sbloccaTutto: true,                // PROVA: true = tutte le caselle aperte subito. METTI false PRIMA DI REGALARLO!
  messaggioFinale: ""  // compare dopo che apri l'ultima casella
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
  { giorno: 1, titolo: "", tipo: "gioco", gioco: "cuori", vite: 3, obiettivo: 20 },
  { giorno: 2, titolo: "", tipo: "gioco", gioco: "orda", obiettivoSecondi: 180, faccia: "" },
  { giorno: 3, titolo: "", tipo: "gioco", gioco: "albero" },
  { giorno: 4, titolo: "", tipo: "gioco", gioco: "camino" },
  { giorno: 5, titolo: "" },
  { giorno: 6, titolo: "", tipo: "gioco", gioco: "estrazione", invito: "Ci annoiamo? Tira a sorte!", voci: [
    { icona: "🏠", testo: "Casetta di pan di zenzero" },
    { icona: "🍪", testo: "Biscotti di Natale da decorare" },
    { icona: "🍷", testo: "Vin brulé o punch analcolico" },
    { icona: "🕯️", testo: "Candele da fare in casa" },
    { icona: "🎨", testo: "Palline di Natale da dipingere" },
    { icona: "💌", testo: "Biglietti di auguri fatti a mano" },
    { icona: "✂️", testo: "Collage di cartoncini tagliati", nota: "forme irregolari di carta colorata, sovrapposte" },
    { icona: "✨", testo: "Passeggiata a vedere le luminarie" },
    { icona: "🧩", testo: "Puzzle guardando un film" },
    { icona: "🎲", testo: "Gioco da tavolo o carte" },
    { icona: "🎶", testo: "Playlist di Natale fatta in due", nota: "una canzone a testa, a turno" },
    { icona: "📸", testo: "Fotografie finte da cartolina" }
  ] },
  { giorno: 7, titolo: "" },
  { giorno: 8, titolo: "" },
  { giorno: 9, titolo: "" },
  { giorno: 10, titolo: "" },
  { giorno: 11, titolo: "" },
  { giorno: 12, titolo: "" },
  { giorno: 13, titolo: "" },
  { giorno: 14, titolo: "" },
  { giorno: 15, titolo: "" },
  { giorno: 16, titolo: "" },
  { giorno: 17, titolo: "" },
  { giorno: 18, titolo: "" },
  { giorno: 19, titolo: "" },
  { giorno: 20, titolo: "" },
  { giorno: 21, titolo: "" },
  { giorno: 22, titolo: "" },
  { giorno: 23, titolo: "" },
  { giorno: 24, titolo: "" },
];
