// Cores de cada timer sobre o bloco escuro (Dark da Counter Game House).
// O primeiro é o Amarelo Energia; os seguintes usam tons claros das cores da
// identidade, para continuarem legíveis no fundo escuro.
export const colorPalettes = [
  { border: 'var(--amarelo)', text: 'var(--amarelo)', accent: 'var(--amarelo)' }, // amarelo energia
  { border: '#6CC4F5', text: '#6CC4F5', accent: '#6CC4F5' }, // azul mana claro
  { border: '#FF8A7A', text: '#FF8A7A', accent: '#FF8A7A' }, // vermelho claro
  { border: '#6FDB9B', text: '#6FDB9B', accent: '#6FDB9B' }, // verde claro
  { border: '#C9A7FF', text: '#C9A7FF', accent: '#C9A7FF' }, // lilás
  { border: '#FFB561', text: '#FFB561', accent: '#FFB561' }, // laranja
];

export function getColorPalette(index) {
  return colorPalettes[index % colorPalettes.length];
}
