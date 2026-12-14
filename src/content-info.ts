import type { CollectionEntry } from 'astro:content';

export function publication(article: CollectionEntry<'journal'>) {
  return {
    date: article.data.published.toLocaleDateString('en-GB', { month:'short', day:'numeric', year:'numeric', timeZone:'UTC' }),
    minutes: Math.max(1, Math.ceil((article.body || '').split(/\s+/).length / 200)),
  };
}
