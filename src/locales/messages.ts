import type { Locale } from "./types";

/** Tutte le chiavi devono esistere in it e en. */
export const messages: Record<
  Locale,
  {
    metaTitle: string;
    metaDescription: string;
    appTitle: string;
    appIntro: string;
    formLabel: string;
    formPlaceholder: string;
    generate: string;
    errorPhraseNoTokens: string;
    errorPhraseNoLetters: string;
    errorWordNoLetters: string;
    errorWordGenerationFailed: string;
    errorExportFailed: string;
    exportErrorBrowserOnly: string;
    exportErrorNoCanvas: string;
    exportErrorSvgLoad: string;
    exportErrorBlob: string;
    skippedLabel: string;
    glifsAria: string;
    glifsHeading: string;
    wordSingular: string;
    wordPlural: string;
    showWordsOnGlyphs: string;
    formatLabel: string;
    formatPng: string;
    formatJpeg: string;
    download: string;
    exportInProgress: string;
    footer: string;
    licenseLink: string;
    language: string;
    langIt: string;
    langEn: string;
    rulesTitle: string;
    rulesGridTitle: string;
    rulesGridBody: string;
    rulesWordTitle: string;
    rulesWordBody: string;
    rulesChargeTitle: string;
    rulesChargeBody: string;
    rulesDotsTitle: string;
    rulesDotsBody: string;
    rulesGroundTitle: string;
    rulesGroundBody: string;
    rulesNullTitle: string;
    rulesNullBody: string;
    rulesSentenceTitle: string;
    rulesSentenceBody: string;
    rulesToolTitle: string;
    rulesToolBody: string;
    svgCoupler: string;
    svgParticle: string;
    svgGround: string;
    svgNullModifier: string;
  }
> = {
  it: {
    metaTitle: "Generatore Khod — Daggerheart Motherboard",
    metaDescription:
      "Genera glifi Khod da testo latino in Next.js e TypeScript. Basato sulla logica di KohdToSVG.",
    appTitle: "Generatore Khod",
    appIntro:
      "Costruzione ispirata al frame Motherboard di Daggerheart. Ogni parola separata da uno spazio diventa un glifo; la frase mostra il coupler iniziale e i glifi affiancati. Geometria dal port TypeScript di ",
    formLabel: "Testo — solo a–z per parola; accenti e altri simboli vengono ignorati",
    formPlaceholder: "Es. hope motherboard",
    generate: "Genera glifi",
    errorPhraseNoTokens: "Inserisci almeno una parola.",
    errorPhraseNoLetters: "Nessuna parola contiene lettere a–z.",
    errorWordNoLetters:
      "Nessuna lettera a–z nel testo. Il Khod T9 supporta solo l’alfabeto latino minuscolo.",
    errorWordGenerationFailed: "Errore durante la generazione",
    errorExportFailed: "Esportazione non riuscita.",
    exportErrorBrowserOnly: "Esportazione disponibile solo nel browser.",
    exportErrorNoCanvas: "Canvas non disponibile.",
    exportErrorSvgLoad: "Impossibile caricare l’immagine SVG.",
    exportErrorBlob: "Creazione del file non riuscita.",
    skippedLabel: "Caratteri ignorati:",
    glifsAria: "Anteprima glifi",
    glifsHeading: "Glifi",
    wordSingular: "parola",
    wordPlural: "parole",
    showWordsOnGlyphs: "Parole sui glifi",
    formatLabel: "Formato",
    formatPng: "PNG, sfondo trasparente",
    formatJpeg: "JPEG, sfondo bianco",
    download: "Download",
    exportInProgress: "Esportazione in corso…",
    footer: "Khod è un linguaggio creato per Daggerheart; implementazione derivata da KohdToSVG, licenza ",
    licenseLink: "CC BY-SA 4.0",
    language: "Lingua",
    langIt: "Italiano",
    langEn: "English",
    rulesTitle: "Regole per la scrittura Khod — Motherboard",
    rulesGridTitle: "Griglia nodale T9.",
    rulesGridBody:
      "Nove nodi in 3×3, come un tastierino telefonico: ogni nodo raggruppa 2–3 lettere ABC, DEF, … YZ.",
    rulesWordTitle: "Parola = glifo.",
    rulesWordBody:
      "Le lettere si leggono seguendo la traccia che collega i nodi nell’ordine. Tracciati preferibilmente ortogonali, stile schema elettrico.",
    rulesChargeTitle: "Carica.",
    rulesChargeBody:
      "Il glifo inizia dal lato “carica”, con traccia a zigzag da resistor che immette nel primo nodo della parola.",
    rulesDotsTitle: "Lettera sul nodo.",
    rulesDotsBody:
      "Dopo aver lasciato un nodo, i punti sulla traccia indicano quale lettera usi su quel tasto: 1 punto = prima lettera del gruppo, 2 = seconda, 3 = terza.",
    rulesGroundTitle: "Terra.",
    rulesGroundBody:
      "Il glifo termina con il simbolo di terra: linea verticale e segmenti orizzontali decrescenti, collegato all’ultimo nodo usato.",
    rulesNullTitle: "Modificatore nulla.",
    rulesNullBody:
      "Se la parola non “riempie” visivamente tutta la griglia 3×3, si aggiunge in un angolo remoto un cerchio con croce per fissare posizione e scala del glifo.",
    rulesSentenceTitle: "Frase.",
    rulesSentenceBody:
      "Una frase inizia con un coupler, barre orizzontali impilate. Tra un glifo e l’altro un bus orizzontale suggerisce la continuità del circuito. Se la parola successiva è una particella riconosciuta, ad es. e, o, ma, and…, sul bus compare un rombo segnaposto.",
    rulesToolTitle: "Questo strumento.",
    rulesToolBody:
      "Accetta solo a–z; uno spazio separa le parole. Articoli, punteggiatura e il lessico completo del manuale, tipo pronomi o operatori logici, non sono disegnati automaticamente: il rombo sul bus è solo un’indicazione grafica per alcune congiunzioni comuni.",
    svgCoupler: "Coupler iniziale frase",
    svgParticle: "Particella",
    svgGround: "Terra",
    svgNullModifier: "Modificatore nulla",
  },
  en: {
    metaTitle: "Khod Generator — Daggerheart Motherboard",
    metaDescription:
      "Generate Khod glyphs from Latin text in Next.js and TypeScript. Based on KohdToSVG logic.",
    appTitle: "Khod Generator",
    appIntro:
      "Layout inspired by the Daggerheart Motherboard frame. Each space-separated word becomes a glyph; the sentence shows the opening coupler and glyphs side by side. Geometry from the TypeScript port of ",
    formLabel: "Text — lowercase a–z only per word; accents and other symbols are ignored",
    formPlaceholder: "e.g. hope motherboard",
    generate: "Generate glyphs",
    errorPhraseNoTokens: "Enter at least one word.",
    errorPhraseNoLetters: "No word contains letters a–z.",
    errorWordNoLetters:
      "No a–z letters in this text. Khod T9 only supports lowercase Latin letters.",
    errorWordGenerationFailed: "Generation failed",
    errorExportFailed: "Export failed.",
    exportErrorBrowserOnly: "Export is only available in the browser.",
    exportErrorNoCanvas: "Canvas is not available.",
    exportErrorSvgLoad: "Could not load the SVG image.",
    exportErrorBlob: "Could not create the file.",
    skippedLabel: "Ignored characters:",
    glifsAria: "Glyph preview",
    glifsHeading: "Glyphs",
    wordSingular: "word",
    wordPlural: "words",
    showWordsOnGlyphs: "Words on glyphs",
    formatLabel: "Format",
    formatPng: "PNG, transparent background",
    formatJpeg: "JPEG, white background",
    download: "Download",
    exportInProgress: "Exporting…",
    footer: "Khod is a language created for Daggerheart; implementation derived from KohdToSVG, license ",
    licenseLink: "CC BY-SA 4.0",
    language: "Language",
    langIt: "Italiano",
    langEn: "English",
    rulesTitle: "Khod writing rules — Motherboard",
    rulesGridTitle: "T9 node grid.",
    rulesGridBody:
      "Nine nodes in a 3×3 layout like a phone keypad: each node groups 2–3 letters ABC, DEF, … YZ.",
    rulesWordTitle: "Word = glyph.",
    rulesWordBody:
      "Read letters along the trace that connects nodes in order. Prefer orthogonal traces in a schematic style.",
    rulesChargeTitle: "Charge.",
    rulesChargeBody:
      'The glyph starts at the “charge” side, with a zigzag resistor-like trace into the first node of the word.',
    rulesDotsTitle: "Letter on a node.",
    rulesDotsBody:
      "After leaving a node, dots on the trace show which letter on that key you use: 1 dot = first letter in the group, 2 = second, 3 = third.",
    rulesGroundTitle: "Ground.",
    rulesGroundBody:
      "The glyph ends with a ground symbol: vertical line and decreasing horizontal segments, tied to the last node used.",
    rulesNullTitle: "Null modifier.",
    rulesNullBody:
      "If the word does not visually fill the whole 3×3 grid, a circle with a cross is added in a remote corner to fix position and scale.",
    rulesSentenceTitle: "Sentence.",
    rulesSentenceBody:
      "A sentence starts with a coupler: stacked horizontal bars. Between glyphs a horizontal bus suggests circuit continuity. If the next word is a recognized particle, e.g. e, o, ma, and…, a diamond marker appears on the bus.",
    rulesToolTitle: "This tool.",
    rulesToolBody:
      "Accepts a–z only; a space separates words. Articles, punctuation, and the full manual lexicon such as pronouns or logic operators are not drawn automatically: the bus diamond is only a graphic hint for some common conjunctions.",
    svgCoupler: "Sentence start coupler",
    svgParticle: "Particle",
    svgGround: "Ground",
    svgNullModifier: "Null modifier",
  },
};

export type MessageKey = keyof typeof messages.it;
