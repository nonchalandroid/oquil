import React, { useState } from 'react';
import { defaultPalette, paletteStyle } from '../palette.mjs';

const fields = { background:'Fundo', accent:'Destaque', glow:'Luz ambiente' };

async function colorsFromCover(source) {
  const image = new Image();
  image.src = source;
  await image.decode();
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 48;
  const context = canvas.getContext('2d');
  context.drawImage(image, 0, 0, 48, 48);
  const pixels = context.getImageData(0, 0, 48, 48).data;
  const groups = new Map();
  for (let i = 0; i < pixels.length; i += 4) {
    if (pixels[i + 3] < 160) continue;
    const color = [pixels[i], pixels[i + 1], pixels[i + 2]];
    const key = color.map(value => value >> 5).join(',');
    const group = groups.get(key) || { count:0, sum:[0,0,0] };
    group.count++;
    color.forEach((value, index) => { group.sum[index] += value; });
    groups.set(key, group);
  }
  const samples = [...groups.values()].map(({count, sum}) => ({ count, color:sum.map(value => Math.round(value / count)) }));
  if (!samples.length) throw new Error('A capa não tem pixels visíveis.');
  const score = ({count,color}) => Math.sqrt(count) * (.18 + (Math.max(...color) - Math.min(...color)) / 255);
  const ranked = samples.sort((a, b) => score(b) - score(a));
  const accent = ranked[0].color;
  const glow = ranked.find(({color}) => color.reduce((sum,value,index) => sum + Math.abs(value - accent[index]), 0) > 90)?.color || accent;
  const background = samples.reduce((a,b) => b.count > a.count ? b : a).color;
  const hex = color => '#' + color.map(value => value.toString(16).padStart(2,'0')).join('');
  return { background:hex(background), accent:hex(accent), glow:hex(glow) };
}

export default function Palette({ palette, change, releases, featured, images }) {
  const [selected, setSelected] = useState(featured);
  const [status, setStatus] = useState('');
  const [reading, setReading] = useState(false);
  const [uploaded, setUploaded] = useState(null);
  const colors = palette || defaultPalette;
  const cover = releases.find(release => release.slug === selected)?.cover?.src;
  const coverUrl = uploaded || (cover && (images[cover] || '/' + cover));
  async function suggest() {
    setReading(true);
    setStatus('');
    try {
      change(await colorsFromCover(coverUrl));
      setStatus('Paleta extraída. Ajuste as cores abaixo e confira a prévia.');
    } catch {
      setStatus('Não consegui ler a capa. Escolha outra imagem ou ajuste as cores manualmente.');
    } finally { setReading(false); }
  }
  return <div className="palette-editor">
    <div className="palette-source">
      {coverUrl && <img className="palette-cover" src={coverUrl} alt="Capa de referência" />}
      <div>
        <label>Capa de referência
          <select value={uploaded ? '' : selected} onChange={event => { setSelected(event.target.value); setUploaded(null); }}>
            {uploaded && <option value="">Imagem enviada</option>}
            {releases.map(release => <option key={release.slug} value={release.slug}>{release.title}</option>)}
          </select>
        </label>
        <label>Usar a capa de um single ainda inédito
          <input type="file" accept="image/*" onChange={event => {
            const file = event.target.files?.[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = () => setUploaded(reader.result);
            reader.readAsDataURL(file);
          }} />
        </label>
        <button type="button" onClick={suggest} disabled={!coverUrl || reading}>{reading ? 'Lendo a capa…' : 'Extrair paleta da capa'}</button>
      </div>
    </div>
    {status && <p role="status">{status}</p>}
    <div className="palette-swatches">
      {Object.entries(fields).map(([key,label]) => <label className="palette-swatch" key={key}>
        <input type="color" value={colors[key]} onChange={event => change({...colors,[key]:event.target.value})} />
        <span>{label}<small>{colors[key].toUpperCase()}</small></span>
      </label>)}
    </div>
    <div className="palette-sample" style={paletteStyle(palette)}>
      <span>o Quil</span><strong>O próximo capítulo</strong><span className="palette-sample-link">Ouvir lançamento</span>
    </div>
    <button type="button" disabled={!palette} onClick={() => { change(null); setStatus('Paleta original restaurada no rascunho.'); }}>Restaurar paleta original</button>
  </div>;
}
