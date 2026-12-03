import { paletteStyle } from './palette.mjs';
import React from 'react';
import Story from './Story.jsx';
import Signature from './Signature.jsx';
import Catalog from './Catalog.jsx';
import { FeaturedRelease, PlaylistStreaming, StreamingBanner } from './Streaming.jsx';
import { BrandSymbols, BrandIcon, Icon } from './Icons.jsx';
import { useSiteContent } from './SiteContent.jsx';
import usePageEffects from './usePageEffects.js';

function Wordmark() { const { site } = useSiteContent(); return <a className="wordmark" href="#top" aria-label="o Quil, voltar ao início"><img {...site.signature} alt="o Quil" /></a>; }

function LabelMark({ compact = false }) {
  const { site } = useSiteContent();
  return <div className={`label-lockup${compact ? ' label-lockup-compact' : ''}`} role="img" aria-label="Brutt Gang Entertainment"><img {...site.label} alt="" loading="lazy" decoding="async" /><span className="label-subline" aria-hidden="true">ENTERTAINMENT</span></div>;
}

function Hero() {
  const { releases, site } = useSiteContent();
  const title = (releases.find(release => release.slug === site.featured) || releases[0]).title;
  const split = title.lastIndexOf(" ");
  return <section className="hero" aria-labelledby="release-title">
    <picture className="hero-picture">
      <source media="(max-width: 600px)" srcSet={site.mobilePhoto.src} width={site.mobilePhoto.width} height={site.mobilePhoto.height} />
      <img className="hero-backdrop" fetchPriority="high" loading="eager" {...site.heroPhoto} alt="" decoding="async" />
    </picture>
    <div className="hero-copy"><p className="hero-eyebrow">{site.heroLocation} <span>·</span> {site.heroCountry}</p><h1 id="release-title">{split < 0 ? title : <>{title.slice(0, split)} <span>{title.slice(split + 1)}</span></>}</h1><div className="signature-writing"><Signature /></div><div className="hero-actions"><a className="text-link" href="#catalogo">Explorar catálogo<Icon name="down" /></a></div></div>
    <FeaturedRelease />
    <a className="hero-scroll" href="#sobre" aria-label="Deslizar para a história de o Quil"><Icon name="down" /></a>
  </section>;
}

function ArtistStory() {
  const { site } = useSiteContent();
  return <section className="section intro" aria-labelledby="sobre-titulo"><div className="section-inner" id="sobre">
    <div className="narrative-layout"><header className="narrative-heading"><p className="section-kicker">01 / História</p><h2 className="section-title" id="sobre-titulo">{site.storyHeading[0]} <em>{site.storyHeading[1]}</em></h2></header><div id="artist-story"><Story /></div></div>
    <div className="artist-streaming"><div className="label-identity"><LabelMark /></div><StreamingBanner /></div>
  </div></section>;
}

function Press() {
  const { site, press } = useSiteContent();
  return <section className="section press" aria-labelledby="press-titulo"><div className="section-inner press-layout" id="press"><header data-enter=""><p className="section-kicker">03 / Arquivo</p><h2 className="section-title" id="press-titulo">{site.pressHeading[0]} <em>{site.pressHeading[1]}</em></h2><p className="press-intro">{site.pressIntro}</p></header><div className="press-list">{press.map(item => <article className="press-item" key={item.href} data-enter="">{item.datetime ? <time className="press-date" dateTime={item.datetime}>{item.date}</time> : <span className="press-date">{item.date}</span>}<div><p className="press-outlet">{item.outlet}</p><h3><a href={item.href} target="_blank" rel="noopener noreferrer">{item.title}<Icon /></a></h3><p className="press-description">{item.description}</p></div></article>)}</div></div></section>;
}

export default function App() {
  const { site, palette } = useSiteContent();
  usePageEffects();
  return <div className="site-shell" data-custom-palette={palette ? "" : undefined} style={paletteStyle(palette)}>
    <div id="top" className="top-anchor" aria-hidden="true" />
    <BrandSymbols /><a className="skip-link" href="#conteudo">Ir para o conteúdo</a>
    <header className="nav"><Wordmark /><nav className="nav-links" aria-label="Navegação principal"><a href="#sobre"><span className="nav-number" aria-hidden="true">01</span>{site.navigation[0]}</a><a href="#catalogo"><span className="nav-number" aria-hidden="true">02</span>{site.navigation[1]}</a><a href="#trajetoria"><span className="nav-number" aria-hidden="true">03</span>{site.navigation[2]}</a><a href="#press"><span className="nav-number" aria-hidden="true">04</span>{site.navigation[3]}</a></nav><div className="reading-progress" aria-hidden="true" /></header>
    <main id="conteudo" tabIndex="-1"><Hero /><ArtistStory /><Catalog /><Press />
      <section className="closing" aria-labelledby="closing-title"><img className="closing-image" {...site.closingPhoto} alt="" loading="lazy" decoding="async" /><div className="closing-content" data-enter=""><p className="section-kicker">o Quil</p><h2 id="closing-title">{site.closingHeading[0]}<br /><em>{site.closingHeading[1]}</em></h2><PlaylistStreaming /></div></section>
    </main>
    <footer><div className="section-inner footer-inner"><div className="footer-top"><a className="footer-signature" href="#top" aria-label="o Quil, voltar ao início"><img {...site.signature} alt="Assinatura de o Quil" loading="lazy" decoding="async" /></a><nav className="footer-links" aria-label="Redes e contato"><a href={site.instagram} target="_blank" rel="noopener noreferrer"><BrandIcon name="instagram" /><span>Instagram</span></a><a href={`mailto:${site.email}`}><Icon name="mail" /><span>Contato</span></a><a href={site.genius} target="_blank" rel="noopener noreferrer"><BrandIcon name="genius" /><span>Genius</span></a></nav><a className="text-link" href="#top">Voltar ao topo<Icon name="up" /></a></div><div className="footer-bottom"><span>{site.copyright}</span><LabelMark compact /><span>{site.footerLocation}</span></div></div></footer>
  </div>;
}
