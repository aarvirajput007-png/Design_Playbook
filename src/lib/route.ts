import { useEffect, useState } from 'react';

export type Page = 'studio' | 'library' | 'kits' | 'icons' | 'illustrations' | 'styles' | 'calculator' | 'guidelines' | 'iris' | 'discover';
const PAGES: Page[] = ['studio', 'library', 'kits', 'icons', 'illustrations', 'styles', 'calculator', 'guidelines', 'iris', 'discover'];

function read(): Page {
  // first path segment only: #/guidelines/forms is the guidelines page
  const seg = window.location.hash.replace(/^#\/?/, '').split('?')[0].split('/')[0];
  const p = (seg === 'laws' ? 'guidelines' : seg) as Page;
  return PAGES.includes(p) ? p : 'library';
}

export function useRoute(): [Page, (p: Page) => void] {
  const [page, setPage] = useState<Page>(read);
  useEffect(() => {
    const on = () => setPage(read());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return [page, (p) => (window.location.hash = `/${p}`)];
}
