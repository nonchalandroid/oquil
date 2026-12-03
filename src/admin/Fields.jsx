import React from 'react';

const labels = {
  title:'Título', slug:'Link curto', links:'Plataformas da faixa', label:'Nome', href:'Endereço (URL)',
  cover:'Capa', year:'Ano', outlet:'Veículo', date:'Data exibida', datetime:'Data (AAAA-MM-DD)',
  description:'Descrição', profileHref:'Link do perfil', name:'Nome', id:'Identificador',
  spotifyArtistUrl:'Perfil do Spotify', titleAlt:'Título', featured:'Single em destaque',
  heroLocation:'Cidade', heroCountry:'País', heroPhoto:'Foto de abertura',
  mobilePhoto:'Foto de abertura no celular', featuredCover:'Capa do destaque', signature:'Assinatura',
  labelLogo:'Logotipo do selo', biography:'Biografia', navigation:'Menu', catalogTitle:'Título do catálogo',
  archiveTitle:'Título da trajetória', archiveCaption:'Texto da trajetória', storyHeading:'Título da biografia',
  pressHeading:'Título da imprensa', pressIntro:'Abertura da imprensa', closingPhoto:'Foto de encerramento',
  closingHeading:'Título de encerramento', playlistId:'ID da playlist no Spotify', playlistTitle:'Nome da playlist',
  instagram:'Instagram', email:'E-mail de contato', genius:'Genius', copyright:'Direitos autorais',
  footerLocation:'Local no rodapé', shareTitle:'Título de compartilhamento',
  shareDescription:'Descrição de compartilhamento', image:'Imagem de compartilhamento',
  imageAlt:'Descrição acessível da imagem',
};

const templates = {
  releases: { title:'', slug:'', cover:{src:'',width:900,height:900}, links:[] },
  archive: { title:'', year:'' },
  press: { title:'', outlet:'', date:'', datetime:'', href:'', description:'' },
  platforms: { id:'', name:'', href:'', profileHref:'' },
  links: { label:'', href:'', title:'' },
};

export function Field({ name, value, change, context }) {
  const label = labels[name] || name;
  if (name === 'featured') {
    return <label>{label}<select value={value} onChange={event => {
      context.selectFeatured(event.target.value);
    }}>{context.releases.map(item => <option key={item.slug} value={item.slug}>{item.title}</option>)}</select></label>;
  }
  if (Array.isArray(value)) {
    const move = (from, to) => {
      const next = [...value];
      [next[from], next[to]] = [next[to], next[from]];
      change(next);
    };
    return <fieldset><legend>{label}</legend>{value.map((item, index) => {
      const editor = <Field name={String(index + 1)} value={item} context={context}
        change={next => change(value.map((previous, position) => position === index ? next : previous))} />;
      if (!templates[name]) return <React.Fragment key={index}>{editor}</React.Fragment>;
      return <details key={index}><summary>{item.title || item.label || item.name || `Item ${index + 1}`}</summary>
        <div className="item-actions">
          <button disabled={index === 0} onClick={() => move(index, index - 1)}>Subir</button>
          <button disabled={index === value.length - 1} onClick={() => move(index, index + 1)}>Descer</button>
          <button onClick={() => change(value.filter((_, position) => position !== index))}>Remover</button>
        </div>{editor}
      </details>;
    })}{templates[name] && <button onClick={() => change([...value, structuredClone(templates[name])])}>Adicionar item</button>}</fieldset>;
  }
  if (value && typeof value === 'object' && 'src' in value) {
    return <fieldset><legend>{label}</legend>
      <div className="asset">{value.src && <img src={context.images[value.src] || `/${value.src}`} alt="" />}
        <span>{value.src ? `${value.width} × ${value.height}` : 'Sem imagem'}</span></div>
      <label>Enviar imagem<input type="file" accept="image/*" onChange={event => {
        const file = event.target.files[0];
        if (file) context.upload(file, change);
        event.target.value = '';
      }} /></label>
    </fieldset>;
  }
  if (value && typeof value === 'object') {
    return <>{Object.entries(value).map(([key, item]) => <Field key={key}
      name={key === 'label' && typeof item === 'object' ? 'labelLogo' : key}
      value={item} context={context} change={next => change({ ...value, [key]: next })} />)}</>;
  }
  const update = event => change(typeof value === 'number' ? Number(event.target.value) : event.target.value);
  return <label>{label}{['biography','description','archiveCaption','pressIntro','shareDescription'].includes(name)
    ? <textarea className={name} value={value} onChange={update} />
    : <input type={typeof value === 'number' ? 'number' : 'text'} value={value} onChange={update} />}</label>;
}
