// Book search using openlibrary.org. Only the text you search for is sent.
import { downloadCover, searchSignal } from './common';
export interface SearchResult {
  key: string;
  title: string;
  author: string;
  year?: number;
  coverId?: number;
}

export function parseSearchResults(json: unknown): SearchResult[] {
  const docs = (json as { docs?: unknown } | null)?.docs;
  if (!Array.isArray(docs)) throw new Error('Unexpected answer from Open Library');
  return docs.flatMap((doc): SearchResult[] => {
    if (typeof doc?.key !== 'string' || typeof doc.title !== 'string') return [];
    const authors: unknown[] = Array.isArray(doc.author_name) ? doc.author_name : [];
    return [
      {
        key: doc.key,
        title: doc.title,
        author: authors.filter((name) => typeof name === 'string').join(', '),
        year: Number.isInteger(doc.first_publish_year) ? doc.first_publish_year : undefined,
        coverId: Number.isInteger(doc.cover_i) && doc.cover_i > 0 ? doc.cover_i : undefined,
      },
    ];
  });
}

export async function searchBooks(query: string, signal?: AbortSignal): Promise<SearchResult[]> {
  const params = new URLSearchParams({
    q: query,
    fields: 'key,title,author_name,first_publish_year,cover_i',
    limit: '20',
  });
  const response = await fetch(`https://openlibrary.org/search.json?${params}`, { signal: searchSignal(signal) });
  if (!response.ok) throw new Error(`Open Library answered ${response.status}`);
  return parseSearchResults(await response.json());
}

/** Returns nothing if the cover cannot be downloaded; the book then has a drawn cover. */
export function fetchCover(coverId: number): Promise<Blob | undefined> {
  return downloadCover(`https://covers.openlibrary.org/b/id/${coverId}-M.jpg?default=false`);
}
