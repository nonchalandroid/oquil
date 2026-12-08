import React from 'react';
import paths from './brand-paths.json';

export function BrandSymbols() {
  return <svg className="brand-symbols" aria-hidden="true" focusable="false"><defs>
    {Object.entries(paths).map(([name, shapes]) => <symbol id={`brand-${name}`} key={name} viewBox="0 0 24 24">
      {shapes.map((d, i) => <path key={i} d={d} />)}
    </symbol>)}
  </defs></svg>;
}

export function BrandIcon({ name }) {
  return <svg className="brand-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><use href={`#brand-${name}`} /></svg>;
}

export function Icon({ name = 'external', className = '' }) {
  const paths = {
    mail: 'M3 6h18v12H3z M3 7l9 6 9-6',
    external: 'M7 17 17 7m-6 0h6v6',
    plus: 'M12 7v10m-5-5h10',
    down: 'm6 10 6 6 6-6',
    up: 'm6 14 6-6 6 6',
    story: 'M5 6h5m-5 6h14M5 18h10',
    record: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 7a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm4-3 1 1',
    timeline: 'M5 6h6m2 6h6M5 18h6m1-14v16',
    press: 'M5 5h14v14H5z M8 9h8m-8 4h8m-8 3h4',
  };
  return <svg className={`icon ${className}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d={paths[name]} /></svg>;
}
