import React from 'react';
import { createRoot } from 'react-dom/client';
import App from '../App.jsx';
import { SiteContentProvider } from '../SiteContent.jsx';

const root = createRoot(document.getElementById('root'));
window.addEventListener('message', ({ origin, source, data }) => {
  if (origin !== location.origin || source !== window.parent || data?.type !== 'oquil-preview') return;
  root.render(<SiteContentProvider value={data.content}><App /></SiteContentProvider>);
});
