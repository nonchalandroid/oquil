export const defaultPalette = { background: '#080d0e', accent: '#e7d5aa', glow: '#539485' };
export const isColor = value => /^#[a-f\d]{6}$/i.test(value);

const rgb = hex => hex.slice(1).match(/../g).map(byte => parseInt(byte, 16));
const mix = (a, b, ratio) => a.map((value, index) => Math.round(value + (b[index] - value) * ratio));
const luminance = channels => channels.map(value => {
  const normalized = value / 255;
  return normalized <= .04045 ? normalized / 12.92 : ((normalized + .055) / 1.055) ** 2.4;
}).reduce((total, value, index) => total + value * [.2126, .7152, .0722][index], 0);

export function paletteStyle(palette) {
  if (!palette || !Object.keys(defaultPalette).every(key => isColor(palette[key]))) return undefined;
  const background = mix(rgb(palette.background), [0, 0, 0], .67);
  const surface = mix(background, rgb(palette.glow), .12);
  let accent = rgb(palette.accent);
  while ((luminance(accent) + .05) / (luminance(surface) + .05) < 4.5) {
    accent = mix(accent, [255, 255, 255], .2);
  }
  return {
    '--ink': `rgb(${background})`,
    '--theme-surface': `rgb(${surface})`,
    '--theme-glow': rgb(palette.glow).join(','),
    '--gold-rgb': accent.join(','),
    '--mist': `rgb(${accent})`,
    '--gold': `rgb(${accent})`,
    '--gold-light': `rgb(${mix(accent, [255, 255, 255], .33)})`,
    '--glass-edge': `rgba(${accent},.26)`,
  };
}
