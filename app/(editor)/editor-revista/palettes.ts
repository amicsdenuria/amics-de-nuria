import type { CSSProperties } from 'react';

export const palettes = {
  pi: { name: 'Verd pi', ink: '#172f28', paper: '#fffcf4', accent: '#a53d25', highlight: '#f0a477' },
  avet: { name: 'Avet', ink: '#234232', paper: '#fafbf3', accent: '#56591f', highlight: '#d8d194' },
  molsa: { name: 'Molsa', ink: '#354031', paper: '#f5f7ea', accent: '#465c34', highlight: '#cddc93' },
  oliva: { name: 'Oliva', ink: '#45452b', paper: '#f9f7e9', accent: '#765222', highlight: '#e9c17b' },
  petroli: { name: 'Blau petroli', ink: '#124c50', paper: '#faf8ef', accent: '#9b452d', highlight: '#ffc48e' },
  llac: { name: 'Blau estany', ink: '#153849', paper: '#fffcf4', accent: '#9c431d', highlight: '#f0a477' },
  pissarra: { name: 'Pissarra', ink: '#354656', paper: '#f5f8fa', accent: '#38607b', highlight: '#b8d5ef' },
  cobalt: { name: 'Cobalt', ink: '#24486d', paper: '#f4f8ff', accent: '#374e8d', highlight: '#a5dcf4' },
  vespre: { name: 'Blau vespre', ink: '#242e50', paper: '#f8f7fd', accent: '#635783', highlight: '#c9baf9' },
  tinta: { name: 'Tinta', ink: '#252624', paper: '#fffefa', accent: '#565d57', highlight: '#c6d2c7' },
  alberginia: { name: 'Albergínia', ink: '#442e52', paper: '#fbf7fb', accent: '#684280', highlight: '#e4b7f5' },
  pruna: { name: 'Pruna', ink: '#562742', paper: '#fdf6fa', accent: '#922e65', highlight: '#f1a4c5' },
  vi: { name: 'Vi negre', ink: '#511f30', paper: '#fff8f6', accent: '#932742', highlight: '#f8acb7' },
  granat: { name: 'Granat', ink: '#6f2d36', paper: '#fff7f4', accent: '#9c393b', highlight: '#ffd0b6' },
  rosa: { name: 'Rosa vell', ink: '#704650', paper: '#fff7f8', accent: '#914350', highlight: '#ffd4da' },
  argila: { name: 'Argila', ink: '#552823', paper: '#fffcf4', accent: '#8a421e', highlight: '#f0a477' },
  coure: { name: 'Coure', ink: '#703e2a', paper: '#fcf5ec', accent: '#9c4628', highlight: '#f7be8e' },
  ocre: { name: 'Ocre', ink: '#634616', paper: '#fff8e6', accent: '#845e19', highlight: '#f8d783' },
} as const;

export type PaletteId = keyof typeof palettes;

export function paletteStyle(id: PaletteId): CSSProperties {
  const { ink, paper, accent, highlight } = palettes[id];
  return { '--ink': ink, '--paper': paper, '--accent': accent, '--highlight': highlight } as CSSProperties;
}
