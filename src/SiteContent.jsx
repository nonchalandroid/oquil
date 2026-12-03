import React, { createContext, useContext } from 'react';
import published from './content.json';

const SiteContent = createContext(published);
export const SiteContentProvider = SiteContent.Provider;
export const useSiteContent = () => useContext(SiteContent);
