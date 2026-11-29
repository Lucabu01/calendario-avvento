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
                       Facoltativo: invito: "Cosa facciamo?" (testo prima di tirare a sorte). Chi usa il calendario può aggiungere altre idee alla lista.
                       pagina (facoltativa, per le voci che servono): { tempo, per, ingredienti: [["farina","500 g"],...], passi: [["ciotola","..."],...], consiglio }
                       disegnetti disponibili: farina burro zucchero miele uovo zenzero cannella chiodi anice limone arancia vino succo cera stoppino
                       barattolo profumo colore termometro pallina pennello tavolozza spugna nastro pennarello cartoncino forbici colla busta penna carta
                       caramelle codette cucchiaino ciotola mattarello formine forno sac casetta biscotto pentola tazza versare candela decorata biglietto
                       collage orologio frigo stella pezzi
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
        ["forno", "Cuoci a 180 °C per 10–12 minuti, finché i bordi sono dorati. Lascia raffreddare del tutto: da caldi i pezzi si deformano."],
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
        ["pentola", "Scalda a fuoco basso per 10–15 minuti, mescolando ogni tanto. Non deve bollire: l'alcol evapora e il gusto diventa amaro."],
        ["versare", "Filtra con un colino e versa nelle tazze."],
        ["tazza", "Servi caldo con una fettina d'arancia."]],
      consiglio: "Per il punch analcolico aggiungi il succo di mezzo limone, così non risulta troppo dolce." } },
    { icona: "🕯️", testo: "Candele da fare in casa", pagina: {
      tempo: "circa 1 ora (+ 1 giorno di riposo)", per: "1 candela in barattolo da 200 ml", titoloIngredienti: "Materiali",
      ingredienti: [["cera", "180–200 g di cera di soia in scaglie"], ["stoppino", "1 stoppino con base metallica"], ["barattolo", "1 barattolo di vetro resistente al calore"], ["profumo", "10–15 g di olio profumato per candele (facoltativo)"], ["colore", "colorante per candele (facoltativo)"], ["termometro", "termometro da cucina (facoltativo)"], ["pennarello", "2 matite o stuzzicadenti per tenere dritto lo stoppino"]],
      passi: [
        ["barattolo", "Fissa lo stoppino sul fondo del barattolo con una goccia di colla a caldo o un pezzetto di biadesivo. Tienilo dritto appoggiando due matite sul bordo."],
        ["pentola", "Sciogli la cera a bagnomaria, mai sul fuoco diretto, mescolando finché è tutta liquida (circa 75–80 °C)."],
        ["profumo", "Togli dal fuoco, aspetta che scenda a circa 60 °C e aggiungi profumo e colore. Mescola per 2 minuti."],
        ["versare", "Versa piano nel barattolo, lasciando 1 cm dal bordo."],
        ["orologio", "Lascia solidificare 24 ore senza spostarla. Poi taglia lo stoppino a circa 5 mm."],
        ["candela", "Aspetta qualche giorno prima di accenderla: brucia meglio."]],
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
