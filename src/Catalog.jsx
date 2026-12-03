import React, { useEffect, useRef } from 'react';
import { useSiteContent } from './SiteContent.jsx';
import { Icon } from './Icons.jsx';
import { PlatformLinks } from './Streaming.jsx';

function ReleaseDisclosure({ release }) {
  const panel = useRef(null);
  const animation = useRef(null);
  useEffect(() => () => animation.current?.cancel(), []);
  const onToggle = event => {
    animation.current?.cancel();
    if (event.currentTarget.open && !window.matchMedia('(prefers-reduced-motion: reduce)').matches && panel.current?.animate) {
      animation.current = panel.current.animate([{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 260, easing: 'ease-out' });
    }
  };
  return <details className="release-platforms" name="catalog-platforms" onToggle={onToggle}>
    <summary><img className="release-cover" src={release.cover.thumb || release.cover.src} alt={`Capa de ${release.title}`} width={release.cover.width} height={release.cover.height} loading="lazy" decoding="async" /><span className="release-title">{release.title}</span><span className="release-action">Ouvir<Icon name="plus" className="stream-toggle" /></span></summary>
    <nav className="release-links" ref={panel} aria-label={`Ouvir ${release.title}`}><PlatformLinks links={release.links} /></nav>
    <a className="text-link release-share" href={`/${release.slug}/`} aria-label={`Link para compartilhar ${release.title}`}>Link para compartilhar <Icon /></a>
  </details>;
}

export default function Catalog() {
  const { releases, archive, site } = useSiteContent();
  return <section className="section catalog" aria-labelledby="catalogo-titulo">
    <div className="section-inner" id="catalogo">
      <header className="catalog-head" data-enter=""><div><p className="section-kicker">02 / Música</p><h2 className="section-title" id="catalogo-titulo">{site.catalogTitle}</h2></div></header>
      <div className="release-list">{releases.map(release => <article className="release" key={release.title} data-enter=""><ReleaseDisclosure release={release} /></article>)}</div>
      <div className="archive" id="trajetoria"><header className="archive-heading" data-enter=""><p className="section-kicker">Arquivo / {archive[0]?.year} — {archive.at(-1)?.year}</p><h3>{site.archiveTitle}</h3><p className="archive-caption" style={{ whiteSpace: "pre-line" }}>{site.archiveCaption}</p><span className="archive-count">{archive.length.toString().padStart(2, '0')} lançamentos no arquivo</span></header>
        <ol className="archive-timeline" aria-label="Cronologia dos lançamentos">{archive.map((release, index) => <li className="archive-row" key={release.title} data-enter=""><time className="archive-year" dateTime={release.year}>{release.year}</time><div><span className="archive-chapter">Capítulo {(index + 1).toString().padStart(2, '0')}</span><h4>{release.title}</h4></div></li>)}</ol>
      </div>
    </div>
  </section>;
}
