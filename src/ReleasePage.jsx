import { paletteStyle } from './palette.mjs';
import { useSiteContent } from './SiteContent.jsx';
import React from 'react';
import { BrandSymbols } from './Icons.jsx';
import { PlatformLinks } from './Streaming.jsx';

export default function ReleasePage({ release }) {
  const { palette } = useSiteContent();
  const url = `https://oquil.com.br/${release.slug}/`;
  const title = `${release.title} | o Quil`;
  const description = `Ouça ${release.title}, de o Quil, na sua plataforma de música.`;
  const cover = `/${release.cover.src}`;

  const recording = {
    '@context': 'https://schema.org',
    '@type': 'MusicRecording',
    name: release.title,
    url,
    image: new URL(cover, url).href,
    byArtist: { '@type': 'Person', name: 'o Quil', url: 'https://oquil.com.br/' },
  };

  return <html lang="pt-BR">
    <head>
      <meta charSet="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <meta name="theme-color" content="#05090a" />
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      <link rel="icon" href="/favicon.ico" />
      <link rel="stylesheet" href="/assets/site.css" />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="o Quil" />
      <meta property="og:url" content={url} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={`https://oquil.com.br${cover}`} />
      <meta property="og:image:alt" content={`Capa de ${release.title}`} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(recording).replaceAll('<', '\\u003c') }} />
      <meta name="twitter:card" content="summary_large_image" />
    </head>
    <body data-custom-palette={palette ? "" : undefined} style={paletteStyle(palette)}>
      <BrandSymbols />
      <main className="release-page">
        <section className="music-window" aria-labelledby="release-page-title">
          <header className="music-window-hero">
            <img className="music-window-backdrop" src={cover} alt="" />
            <div className="music-window-release">
              <img className="music-window-cover" src={cover} alt={`Capa de ${release.title}`} width={release.cover.width} height={release.cover.height} />
              <div>
                <p className="section-kicker">o Quil</p>
                <h1 id="release-page-title">{release.title}</h1>
                <p>Escolha onde ouvir</p>
              </div>
            </div>
          </header>
          <nav className="music-window-links" aria-label={`Plataformas de ${release.title}`}>
            <PlatformLinks links={release.links} />
          </nav>
          <a className="text-link release-page-home" href="/#catalogo">Voltar ao catálogo</a>
        </section>
      </main>
    </body>
  </html>;
}
