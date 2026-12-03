import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import published from '../content.json';
import Palette from './Palette.jsx';
import { Field } from './Fields.jsx';
import { clearDraft, convertImage, loadDraft, saveDraft } from './draft.js';
import { connect, publish } from './github.js';
import { validateContent } from '../validateContent.mjs';

const tabs = {
  releases: 'Lançamentos', site: 'Página inicial', archive: 'Trajetória',
  press: 'Imprensa', platforms: 'Plataformas', seo: 'SEO', palette: 'Cores', preview: 'Prévia',
};

function Admin() {
  const [content, setContent] = useState(published);
  const [baseline, setBaseline] = useState(published);
  const [images, setImages] = useState({});
  const [tab, setTab] = useState('releases');
  const [authUrl, setAuthUrl] = useState('');
  const [login, setLogin] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  const [reviewed, setReviewed] = useState(false);
  const [commit, setCommit] = useState('');
  const token = useRef(null);
  const popup = useRef(null);
  const frame = useRef(null);

  useEffect(() => {
    loadDraft().then(draft => {
      if (draft) {
        setContent(draft.content);
        setBaseline(draft.baseline);
        setImages(draft.images);
      }
    }).catch(e => setError(e.message)).finally(() => setReady(true));
    fetch('./config.json').then(response => response.json()).then(config => setAuthUrl(config.authUrl))
      .catch(() => setError('Falha ao carregar a configuração do painel.'));
  }, []);

  useEffect(() => {
    if (!authUrl) return;
    const origin = new URL(authUrl).origin;
    const receive = async event => {
      if (event.origin !== origin || !popup.current || event.source !== popup.current ||
          event.data?.type !== 'oquil-github-login') return;
      popup.current.close();
      popup.current = null;
      if (!event.data.token) {
        setError(event.data.error || 'O login foi interrompido.');
        return;
      }
      try {
        setLogin(await connect(event.data.token));
        token.current = event.data.token;
        setError('');
      } catch (e) { setError(e.message); }
    };
    window.addEventListener('message', receive);
    return () => window.removeEventListener('message', receive);
  }, [authUrl]);

  function openLogin() {
    popup.current = window.open(new URL('/login', authUrl), 'oquil-login', 'popup,width=620,height=740');
    if (!popup.current) setError('Permita a abertura da janela de login do GitHub.');
  }

  function sendPreview() {
    const view = JSON.parse(JSON.stringify(content), (_, value) => typeof value === 'string' && images[value] ? images[value] : value);
    frame.current?.contentWindow.postMessage({ type:'oquil-preview', content:view }, location.origin);
  }

  function update(key, value) {
    setReviewed(false);
    setMessage('');
    setContent(previous => {
      const next = { ...previous, [key]: value };
      if (key === 'releases' && !value.some(item => item.slug === previous.site.featured)) {
        const previousIndex = previous.releases.findIndex(item => item.slug === previous.site.featured);
        const featured = value[previousIndex]?.slug || value[0]?.slug || '';
        next.site = { ...previous.site, featured };
      }
      return next;
    });
  }

  async function upload(file, change) {
    setBusy(true);
    try {
      const { image, data } = await convertImage(file);
      setImages(previous => ({ ...previous, [image.src]: data }));
      change(image);
      setError('');
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }

  async function run(operation) {
    setBusy(true);
    setError('');
    setMessage('');
    try { await operation(); }
    catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }

  function preview() {
    try {
      validateContent(content);
      setError('');
      setTab('preview');
    } catch (e) { setError(e.message); }
  }

  const context = {
    images, upload, releases: content.releases,
    selectFeatured: slug => update('site', { ...content.site, featured: slug, featuredCover: { src:'', width:600, height:600 } }),
  };

  return <main>
    <header><h1>Editor do o Quil</h1><div className="actions">
      <a className="button" href="/">Ver site</a>
      {login ? <button onClick={() => { token.current = null; setLogin(''); }}>Sair de {login}</button>
        : <button disabled={!authUrl} onClick={openLogin}>Entrar com GitHub</button>}
    </div></header>
    {!authUrl && <p>O painel já permite editar e visualizar rascunhos. O login do GitHub aguarda configuração.</p>}
    <div className="tabs" aria-label="Seções do editor">
      {Object.entries(tabs).map(([key, label]) => <button key={key} aria-pressed={tab === key}
        onClick={() => key === 'preview' ? preview() : setTab(key)}>{label}</button>)}
    </div>
    <div className="actions">
      <button disabled={!ready || busy} onClick={() => run(async () => {
        await saveDraft({ content, baseline, images });
        setMessage('Rascunho salvo neste navegador.');
      })}>Salvar rascunho</button>
      <button disabled={!ready || busy} onClick={() => run(async () => {
        if (!window.confirm('Descartar o rascunho e carregar a versão que está no ar?')) return;
        await clearDraft();
        window.location.reload();
      })}>Descartar rascunho</button>
      <button className="primary" disabled={!ready || !login || busy || !reviewed}
        onClick={() => run(async () => {
          validateContent(content);
          const sha = await publish(token.current, content, images, baseline);
          setBaseline(content);
          setCommit(sha);
          setReviewed(false);
          setMessage('Conteúdo enviado. A publicação no domínio começa quando o GitHub Pages concluir o deploy.');
          await saveDraft({ content, baseline:content, images });
        })}>Publicar</button>
    </div>
    {error && <p className="error" role="alert">{error}</p>}
    {message && <p role="status">{message}</p>}
    {commit && <p><a href={`https://github.com/nonchalandroid/oquil/actions?query=sha%3A${commit}`} target="_blank" rel="noreferrer">Acompanhar o deploy no GitHub</a></p>}
    {!ready ? <p>Carregando…</p> : tab === 'preview' ? <>
      <iframe title="Prévia do rascunho" src="./preview.html" ref={frame} onLoad={() => { sendPreview(); setReviewed(true); }} />
    </> : <fieldset disabled={busy}>
      <legend>{tabs[tab]}</legend>
      {tab === 'palette' ? <Palette palette={content.palette} change={value => update('palette', value)}
        featured={content.site.featured} releases={content.releases} images={images} /> :
        <Field name={tab} value={content[tab]} change={value => update(tab, value)} context={context} />}
      {tab === 'platforms' && <Field name="spotifyArtistUrl" value={content.spotifyArtistUrl} change={value => update('spotifyArtistUrl', value)} context={context} />}
    </fieldset>}
  </main>;
}

createRoot(document.getElementById('root')).render(<Admin />);
