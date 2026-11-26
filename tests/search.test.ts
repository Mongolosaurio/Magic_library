import { describe, expect, it } from 'vitest';
import { parseSearchResults } from '../src/lib/search/openLibrary';

describe('search results', () => {
  it('reads the useful fields', () => {
    const results = parseSearchResults({
      docs: [
        { key: '/works/1', title: 'The Hobbit', author_name: ['J.R.R. Tolkien'], first_publish_year: 1937, cover_i: 12 },
        { key: '/works/2', title: 'Bare' },
        { title: 'No key' },
      ],
    });
    expect(results).toEqual([
      { key: '/works/1', title: 'The Hobbit', author: 'J.R.R. Tolkien', year: 1937, coverId: 12 },
      { key: '/works/2', title: 'Bare', author: '', year: undefined, coverId: undefined },
    ]);
  });

  it('rejects an unexpected answer', () => {
    expect(() => parseSearchResults({})).toThrow();
  });
});
