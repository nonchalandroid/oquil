import { build } from 'esbuild';
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import { applySiteMetadata } from './site-metadata.mjs';
import { validateContent } from '../src/validateContent.mjs';
const root = path.resolve(import.meta.dirname, '..');
await mkdir(path.join(root, '.build'), { recursive: true });
const common = { bundle: true, minify: true, define: { 'process.env.NODE_ENV': '"production"' }, absWorkingDir: root };
await build({ ...common, entryPoints: ['src/server.jsx'], outfile: '.build/server.cjs', platform: 'node', format: 'cjs' });
const { default: { html, releasePages } } = await import(pathToFileURL(path.join(root, '.build/server.cjs')).href);
const trackingId = (name, pattern) => {
  const id = process.env[name]?.trim() || '';
  if (id && !pattern.test(id)) throw new Error(`ID inválido em ${name}`);
  return id;
};
const trackingIds = {
  ga4: trackingId('OQUIL_GA4_ID', /^G-[A-Z0-9]+$/),
  googleAds: trackingId('OQUIL_GOOGLE_ADS_ID', /^AW-\d+$/),
  metaPixel: trackingId('OQUIL_META_PIXEL_ID', /^\d+$/),
  clarity: trackingId('OQUIL_CLARITY_ID', /^[a-zA-Z0-9]+$/),
};
const js = (await build({ ...common, define: { ...common.define, __TRACKING_IDS__: JSON.stringify(trackingIds) }, entryPoints: ['src/client.jsx'], outfile: 'app.js', platform: 'browser', format: 'esm', target: ['es2020'], write: false, legalComments: 'eof' })).outputFiles[0].contents;
const css = (await build({ absWorkingDir: root, entryPoints: ['src/site.css'], minify: true, outfile: 'site.css', write: false, legalComments: 'eof' })).outputFiles[0].contents;
const hash = bytes => createHash('sha256').update(bytes).digest('hex').slice(0, 12);
await writeFile(path.join(root, 'assets/app.js'), js);
await writeFile(path.join(root, 'assets/site.css'), css);
const template = await readFile(path.join(root, 'src/document.html'), 'utf8');
const content = JSON.parse(await readFile(path.join(root, 'src/content.json'), 'utf8'));
validateContent(content);
const page = applySiteMetadata(template, content).replace('__APP_HTML__', html).replace('__JS_HASH__', hash(js)).replace('__SITE_CSS__', new TextDecoder().decode(css).replaceAll('url(', 'url(assets/')).replaceAll('__ICON_HASH__', hash(await readFile(path.join(root, 'favicon.ico'))));
await writeFile(path.join(root, 'index.html'), page);
const dist = path.join(root, 'dist');
await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });
const sitemapUrls = ['https://oquil.com.br/', ...releasePages.map(({ slug }) => `https://oquil.com.br/${slug}/`)];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls.map(url => `  <url><loc>${url}</loc></url>`).join('\n')}
</urlset>
`;
await writeFile(path.join(root, 'sitemap.xml'), sitemap);
for (const file of ['index.html', 'assets', 'CNAME', 'robots.txt', 'sitemap.xml', 'favicon.ico', 'apple-touch-icon.png', 'site.webmanifest', 'browserconfig.xml']) {
  await cp(path.join(root, file), path.join(dist, file), { recursive: true });
}
for (const { slug, markup } of releasePages) {
  const directory = path.join(dist, slug);
  await mkdir(directory);
  await writeFile(path.join(directory, 'index.html'), markup);
}
const admin = path.join(dist, 'admin');
await mkdir(admin);
await cp(path.join(root, 'src/admin/index.html'), path.join(admin, 'index.html'));
await cp(path.join(root, 'src/admin/preview.html'), path.join(admin, 'preview.html'));
await cp(path.join(root, 'src/admin/admin.css'), path.join(admin, 'admin.css'));
await cp(path.join(root, 'src/admin/config.json'), path.join(admin, 'config.json'));
await build({
  ...common,
  entryPoints: { admin: 'src/admin/Admin.jsx', preview: 'src/admin/Preview.jsx' },
  outdir: admin,
  platform: 'browser',
  format: 'esm',
});
console.log('Página React pré-renderizada. Arquivos públicos: dist/.');

// Invalida também os ícones referenciados por manifestos e atalhos instalados.
const iconVersion = hash(await readFile(path.join(root, 'favicon.ico')));
const manifest = JSON.parse(await readFile(path.join(root, 'site.webmanifest'), 'utf8'));
manifest.icons = manifest.icons.map(icon => ({ ...icon, src: `${icon.src}?v=${iconVersion}` }));
await writeFile(path.join(dist, 'site.webmanifest'), JSON.stringify(manifest, null, 2) + '\n');
const browserConfig = await readFile(path.join(root, 'browserconfig.xml'), 'utf8');
await writeFile(path.join(dist, 'browserconfig.xml'), browserConfig.replace(/src="([^"]+)"/g, (_, src) => `src="${src}?v=${iconVersion}"`));
