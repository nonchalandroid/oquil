import { defaultPalette, isColor } from './palette.mjs';
const https = value => {
  try { return new URL(value).protocol === 'https:'; }
  catch { return false; }
};

export function validateContent(content) {
  if (content.palette != null && !Object.keys(defaultPalette).every(key => isColor(content.palette[key]))) {
    throw new Error('Use uma cor hexadecimal válida para fundo, destaque e luz ambiente.');
  }
  const { releases, archive, press, platforms, site, seo } = content;
  const slugs = releases.map(item => item.slug);
  if (!slugs.length || new Set(slugs).size !== slugs.length || slugs.some(slug =>
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || ['admin', 'assets'].includes(slug))) {
    throw Error('Cada lançamento precisa de um link curto válido e exclusivo, como quase-indo.');
  }
  if (!slugs.includes(site.featured)) throw Error('Escolha um lançamento para o destaque da abertura.');
  if (releases.some(item => !item.title.trim() || !item.links.length || !item.cover.src)) {
    throw Error('Cada lançamento precisa de título, capa e pelo menos uma plataforma.');
  }
  if (!seo.title.trim() || !seo.description.trim() || !seo.shareTitle.trim() || !seo.shareDescription.trim()) {
    throw Error('Preencha o título e a descrição do site e do compartilhamento em SEO.');
  }
  const addresses = [
    site.instagram, site.genius, content.spotifyArtistUrl,
    ...press.map(item => item.href),
    ...platforms.flatMap(item => [item.href, ...(item.profileHref ? [item.profileHref] : [])]),
    ...releases.flatMap(item => item.links.map(link => link.href)),
  ];
  if (addresses.some(value => !https(value))) throw Error('Os endereços precisam começar com https://.');
  if (!/^[A-Za-z0-9]{22}$/.test(site.playlistId)) throw Error('Informe o ID de 22 caracteres da playlist.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(site.email)) throw Error('Informe um e-mail de contato válido.');
  if (archive.some(item => !item.title.trim() || !/^\d{4}$/.test(item.year))) throw Error('Preencha o título e o ano de cada item da trajetória.');
  if (!site.biography.trim()) throw Error('Preencha a biografia.');
  for (const image of [
    site.heroPhoto, site.mobilePhoto, site.signature, site.label, site.closingPhoto, seo.image,
    ...releases.map(item => item.cover), ...(site.featuredCover?.src ? [site.featuredCover] : []),
  ]) {
    if (!/^assets\/[a-z0-9/_-]+\.webp$/i.test(image.src) || !Number.isInteger(image.width) ||
        !Number.isInteger(image.height) || image.width <= 0 || image.height <= 0) {
      throw Error('Confira as imagens e as dimensões dos arquivos.');
    }
  }
}
