const escape = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#x27;',
})[char]);

export function applySiteMetadata(template, { seo, site, releases }) {
  const coverUrl = new URL(seo.image.src, 'https://oquil.com.br/').href;
  const tags = {
    description: seo.description,
    'og:title': seo.shareTitle,
    'og:description': seo.shareDescription,
    'og:image': coverUrl,
    'og:image:width': seo.image.width,
    'og:image:height': seo.image.height,
    'og:image:alt': seo.imageAlt,
    'twitter:title': seo.shareTitle,
    'twitter:description': seo.shareDescription,
    'twitter:image': coverUrl,
    'twitter:image:alt': seo.imageAlt,
  };
  const featured = releases.find(release => release.slug === site.featured) || releases[0];
  return template
    .replace(/<title>.*?<\/title>/, () => `<title>${escape(seo.title)}</title>`)
    .replace(/<meta [^>]+>/g, tag => {
      const name = tag.match(/\b(?:name|property)="([^"]+)"/)?.[1];
      return Object.hasOwn(tags, name) ? tag.replace(/content="[^"]*"/, () => `content="${escape(tags[name])}"`) : tag;
    })
    .replace(/(<script type="application\/ld\+json">)(.*?)(<\/script>)/, (_, start, raw, end) => {
      const schema = JSON.parse(raw);
      const person = schema['@graph'].find(item => item['@type'] === 'Person');
      person.image = coverUrl;
      person.sameAs = [...new Set([site.instagram, site.genius, ...person.sameAs.filter(url => !/instagram\.com|genius\.com/.test(url))])];
      schema['@graph'].find(item => item['@type'] === 'WebPage').name = seo.title;
      Object.assign(schema['@graph'].find(item => item['@type'] === 'MusicRecording'), {
        '@id': `https://oquil.com.br/${featured.slug}/`,
        name: featured.title,
        url: featured.links.find(link => link.label === 'Spotify')?.href || `https://oquil.com.br/${featured.slug}/`,
        image: new URL(featured.cover.src, 'https://oquil.com.br/').href,
      });
      return start + JSON.stringify(schema).replaceAll('<', '\\u003c') + end;
    });
}
