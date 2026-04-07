import type { Locale } from "./types";
import { messages } from "./messages";

export type SvgAriaLabels = {
  coupler: string;
  particle: string;
  ground: string;
  nullModifier: string;
};

export function getSvgAria(locale: Locale): SvgAriaLabels {
  const m = messages[locale];
  return {
    coupler: m.svgCoupler,
    particle: m.svgParticle,
    ground: m.svgGround,
    nullModifier: m.svgNullModifier,
  };
}
