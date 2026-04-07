/**
 * Aspetto schematico Motherboard / Khod: linee e nodi scuri su fondo chiaro
 * (manuale Daggerheart — subroutine costruzione parole e frasi).
 */
export const kohdStyles = {
  ink: "#0a0a0a",
  traceWidth: 2.5,
  nodeStrokeWidth: 2.5,
  subNodeRadius: 3,
  /** Polilinea traccia principale + carica */
  traceAttrs: `fill="none" stroke="#0a0a0a" stroke-width="2.5" stroke-linecap="square" stroke-linejoin="miter"`,
  /** Cerchi nodi T9 (vuoti) */
  nodeAttrs: `fill="none" stroke="#0a0a0a" stroke-width="2.5"`,
  /** Subnodi: punti neri sulla traccia (1ª / 2ª / 3ª lettera sul tasto) */
  subNodeAttrs: `fill="#0a0a0a" stroke="#0a0a0a" stroke-width="1.5"`,
} as const;
