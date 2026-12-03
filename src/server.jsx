import React from 'react';
import { renderToStaticMarkup, renderToString } from 'react-dom/server';
import App from './App.jsx';
import ReleasePage from './ReleasePage.jsx';
import { releases } from './content.json';

export const html = renderToString(<App />);
export const releasePages = releases.map(release => ({
  slug: release.slug,
  markup: "<!doctype html>\n" + renderToStaticMarkup(<ReleasePage release={release} />),
}));
