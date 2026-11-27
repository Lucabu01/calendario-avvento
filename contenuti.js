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
   "gioco"       → gioco: "memory" | "gratta" | "fiocchi" | "tris"  (vedi sotto)

   GIOCHI  (tipo: "gioco")
   -----------------------
   gioco: "memory"   → coppie: ["🎄","🎁","⭐","🦌","🍪","🔔"]   (emoji, 4-8 coppie)
                       oppure immagini: ["media/a.jpg","media/b.jpg","media/c.jpg"]
                       premio: "testo mostrato quando vince"
   gioco: "gratta"   → testo: "messaggio nascosto sotto la patina", premio: "..."
   gioco: "fiocchi"  → secondi: 20, obiettivo: 15  (prendi i fiocchi di neve!), premio: "..."
   gioco: "tris"     → premio: "..."  (tris contro il computer)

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
  messaggioFinale: "Buon Natale, amore mio! 🎄❤️"  // compare dopo che apri l'ultima casella
};

const GIORNI = [
  {
    giorno: 1,
    titolo: "Si comincia!",
    tipo: "messaggio",
    testo: "Buon primo dicembre! 🎄\n\nDa oggi, ogni giorno, una piccola sorpresa solo per te. Questo è un messaggio di prova: sostituiscilo con le tue parole.",
    firma: "Luca"
  },
  {
    giorno: 2,
    titolo: "Un indovinello",
    tipo: "indovinello",
    domanda: "Più è grande e meno si vede, d'inverno ti scalda e non è un camino. Cos'è?",
    risposta: "L'abbraccio!  (risposta di prova)",
    suggerimento: "Ti basto io."
  },
  {
    giorno: 3,
    titolo: "Un nostro ricordo",
    tipo: "foto",
    src: "media/foto-esempio.svg",
    didascalia: "Qui andrà una vostra foto, con una didascalia."
  },
  {
    giorno: 4,
    titolo: "Quanto mi conosci?",
    tipo: "quiz",
    domanda: "Qual è il mio periodo preferito dell'anno?",
    opzioni: ["Estate", "Dicembre", "Autunno"],
    corretta: 1,
    commento: "Ovvio: perché c'è il Natale… e c'è te! (quiz di prova)"
  },
  {
    giorno: 5,
    titolo: "Memory di Natale",
    tipo: "gioco",
    gioco: "memory",
    coppie: ["🎄", "🎁", "⭐", "🦌", "🍪", "🔔"],
    premio: "Bravo! Hai ritrovato tutte le coppie. 🎉"
  },
  {
    giorno: 6,
    titolo: "Un disegno per te",
    tipo: "disegno",
    src: "media/disegno-esempio.svg",
    didascalia: "Qui andrà un disegno (fatto a mano e fotografato, o digitale)."
  },
  {
    giorno: 7,
    titolo: "Buono regalo",
    tipo: "buono",
    testo: "Buono per una cena cucinata da me",
    nota: "Da riscuotere quando vuoi. Valido tutto l'anno."
  },
  {
    giorno: 8,
    titolo: "Gratta e vinci",
    tipo: "gioco",
    gioco: "gratta",
    testo: "Hai vinto un bacio! 💋\n(messaggio di prova)",
    premio: "Il premio si ritira di persona 😘"
  },
  {
    giorno: 9,
    titolo: "Un video",
    tipo: "video",
    src: "",
    didascalia: "Qui andrà un video: metti il file in media/ e scrivi il nome qui."
  },
  {
    giorno: 10,
    titolo: "Perché ti voglio bene",
    tipo: "messaggio",
    testo: "Cose che amo di te:\n\n1. Come ridi\n2. Come mi ascolti\n3. Come ti addormenti sul divano\n\n(testo di prova)"
  },
  {
    giorno: 11,
    titolo: "Tris!",
    tipo: "gioco",
    gioco: "tris",
    premio: "Hai battuto il computer. Campione! 🏆"
  },
  {
    giorno: 12,
    titolo: "Una playlist",
    tipo: "link",
    url: "https://music.apple.com/",
    etichetta: "Apri la playlist",
    testo: "Le canzoni di questo Natale. (Sostituisci il link con la vostra playlist.)"
  },
  {
    giorno: 13,
    titolo: "Quiz su di noi",
    tipo: "quiz",
    domanda: "Dove ci siamo dati il primo bacio?",
    opzioni: ["Sotto la pioggia", "In macchina", "Al cinema", "Non me lo ricordo!"],
    corretta: 0,
    commento: "Risposta di prova: scrivi qui la tua!"
  },
  {
    giorno: 14,
    titolo: "Caccia ai fiocchi",
    tipo: "gioco",
    gioco: "fiocchi",
    secondi: 20,
    obiettivo: 15,
    premio: "Una vera tormenta di neve! ❄️"
  },
  {
    giorno: 15,
    titolo: "Un file per te",
    tipo: "file",
    src: "media/file-esempio.txt",
    nome: "Una letterina",
    descrizione: "Può essere un PDF, un biglietto, una lista, un coupon da stampare…"
  },
  {
    giorno: 16,
    titolo: "Doppia sorpresa",
    blocchi: [
      { tipo: "foto", src: "media/foto-esempio.svg", didascalia: "Foto + messaggio nella stessa casella." },
      { tipo: "messaggio", testo: "Con \"blocchi\" puoi unire più cose in un solo giorno." }
    ]
  },
  {
    giorno: 17,
    titolo: "Indovinello natalizio",
    tipo: "indovinello",
    domanda: "Ha una barba bianca, ma non è un nonno. Arriva di notte, ma non è un ladro. Chi è?",
    risposta: "Babbo Natale! (risposta di prova)"
  },
  {
    giorno: 18,
    titolo: "Memory con le nostre foto",
    tipo: "gioco",
    gioco: "memory",
    coppie: ["🥰", "🍕", "✈️", "🎬", "🐶", "☕", "🎂", "🌅"],
    premio: "Ottimo! (Per usare foto vere: immagini: [\"media/a.jpg\", ...])"
  },
  {
    giorno: 19,
    titolo: "Un messaggio dal futuro",
    tipo: "messaggio",
    testo: "Tra un anno, a quest'ora, saremo ancora qui insieme. Lo so e basta.\n\n(testo di prova)"
  },
  {
    giorno: 20,
    titolo: "Gratta ancora",
    tipo: "gioco",
    gioco: "gratta",
    testo: "Un weekend fuori città! 🚆\n(premio di prova)",
    premio: "Pronti a partire?"
  },
  {
    giorno: 21,
    titolo: "Il giorno più corto",
    tipo: "messaggio",
    testo: "Oggi è il solstizio d'inverno: la notte più lunga dell'anno. Da domani le giornate si allungano, proprio come la lista delle cose belle che facciamo insieme. 🌙"
  },
  {
    giorno: 22,
    titolo: "Buono coccole",
    tipo: "buono",
    testo: "Buono per una serata di coccole e film a scelta tua",
    nota: "Niente lamentele sul film."
  },
  {
    giorno: 23,
    titolo: "Quasi Natale…",
    tipo: "quiz",
    domanda: "Quanti giorni mancano a Natale?",
    opzioni: ["2", "1", "7"],
    corretta: 1,
    commento: "Domani è il grande giorno! 🎅"
  },
  {
    giorno: 24,
    titolo: "Vigilia di Natale",
    blocchi: [
      { tipo: "messaggio", testo: "Siamo arrivati in fondo. Grazie per aver aperto tutte le caselle.\n\nIl regalo più bello sei tu. 🎁", firma: "Luca" },
      { tipo: "gioco", gioco: "fiocchi", secondi: 15, obiettivo: 10, premio: "Buon Natale! 🎄" }
    ]
  }
];
