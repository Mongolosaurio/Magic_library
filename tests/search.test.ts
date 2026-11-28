import { describe, expect, it } from 'vitest';
import { fetchCoverFrom, parseAniListResults } from '../src/lib/search/aniList';
import { parseKitsuResults } from '../src/lib/search/kitsu';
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

// A trimmed real answer from graphql.anilist.co for "solo leveling" (November 2026).
const aniListSample = {
  data: {
    Page: {
      media: [
        {
          id: 105398,
          title: { english: 'Solo Leveling', romaji: 'Na Honjaman Level Up' },
          format: 'MANGA',
          countryOfOrigin: 'KR',
          startDate: { year: 2018 },
          chapters: 201,
          coverImage: { large: 'https://s4.anilist.co/file/anilistcdn/media/manga/cover/medium/bx105398-b673Vt5ZSuz3.jpg' },
          staff: {
            edges: [
              { role: 'Art (chs 1-179)', node: { name: { full: 'Seong-Rak Jang' } } },
              { role: 'Story (chs 1-92)', node: { name: { full: 'So-Ryeong Gi' } } },
              { role: 'Original Story', node: { name: { full: 'Chu-Gong' } } },
              { role: 'Story (chs 93-201)', node: { name: { full: 'Hyeon-Gun' } } },
              { role: 'Lettering (English)', node: { name: { full: 'Abigail Blackman' } } },
            ],
          },
        },
        {
          id: 201652,
          title: { english: 'The Privilege of the Second Life is Power Leveling', romaji: 'Insaeng 2-hoechaui Teukgwoneun Pokpung Rebereop' },
          format: 'MANGA',
          countryOfOrigin: 'KR',
          startDate: { year: 2024 },
          chapters: null,
          coverImage: { large: 'https://s4.anilist.co/file/anilistcdn/media/manga/cover/medium/bx201652-Y5UtAmjHjAQL.jpg' },
          staff: {
            edges: [
              { role: 'Story', node: { name: { full: 'Yi Cheng' } } },
              { role: 'Art', node: { name: { full: 'Hetao' } } },
            ],
          },
        },
      ],
    },
  },
};

function media(fields: Record<string, unknown>) {
  return { data: { Page: { media: [{ id: 1, title: { english: 'T' }, ...fields }] } } };
}

describe('AniList results', () => {
  it('reads the real sample', () => {
    expect(parseAniListResults(aniListSample)).toEqual([
      {
        key: 'anilist:105398',
        title: 'Solo Leveling',
        author: 'So-Ryeong Gi, Chu-Gong, Hyeon-Gun',
        year: 2018,
        format: 'manhwa',
        chapters: 201,
        coverUrl: 'https://s4.anilist.co/file/anilistcdn/media/manga/cover/medium/bx105398-b673Vt5ZSuz3.jpg',
      },
      {
        key: 'anilist:201652',
        title: 'The Privilege of the Second Life is Power Leveling',
        author: 'Yi Cheng',
        year: 2024,
        format: 'manhwa',
        chapters: undefined,
        coverUrl: 'https://s4.anilist.co/file/anilistcdn/media/manga/cover/medium/bx201652-Y5UtAmjHjAQL.jpg',
      },
    ]);
  });

  it('maps format and country to our formats', () => {
    const format = (f: string, c: string) => parseAniListResults(media({ format: f, countryOfOrigin: c }))[0].format;
    expect(format('MANGA', 'JP')).toBe('manga');
    expect(format('ONE_SHOT', 'JP')).toBe('manga');
    expect(format('MANGA', 'KR')).toBe('manhwa');
    expect(format('MANGA', 'CN')).toBe('manhua');
    expect(format('MANGA', 'TW')).toBe('manhua');
    expect(format('MANGA', 'FR')).toBe('manga');
    expect(format('NOVEL', 'JP')).toBe('lightNovel');
    expect(format('NOVEL', 'KR')).toBe('webNovel');
  });

  it('copes with missing fields', () => {
    const [result] = parseAniListResults(
      media({ title: { english: null, romaji: 'Romaji only' }, format: 'MANGA', countryOfOrigin: 'JP', startDate: { year: null } }),
    );
    expect(result).toEqual({
      key: 'anilist:1',
      title: 'Romaji only',
      author: '',
      year: undefined,
      format: 'manga',
      chapters: undefined,
      coverUrl: undefined,
    });
  });

  it('uses all staff when no writer is named, each name once', () => {
    const staff = {
      edges: [
        { role: 'Art', node: { name: { full: 'A' } } },
        { role: 'Art (colour)', node: { name: { full: 'A' } } },
        { role: 'Lettering', node: { name: { full: 'B' } } },
      ],
    };
    expect(parseAniListResults(media({ staff }))[0].author).toBe('A, B');
  });

  it('skips bad entries and covers from other sites', () => {
    const results = parseAniListResults({
      data: {
        Page: {
          media: [
            { id: 'x', title: { english: 'Bad id' } },
            { id: 2, title: {} },
            { id: 3, title: { english: 'Ok' }, coverImage: { large: 'https://evil.example/cover.jpg' } },
          ],
        },
      },
    });
    expect(results.map((r) => [r.key, r.coverUrl])).toEqual([['anilist:3', undefined]]);
  });

  it('rejects an unexpected answer', () => {
    expect(() => parseAniListResults({})).toThrow();
    expect(() => parseAniListResults(null)).toThrow();
    expect(() => parseAniListResults({ data: { Page: { media: 'nope' } } })).toThrow();
  });

  it('refuses covers from other sites', async () => {
    expect(await fetchCoverFrom('https://evil.example/cover.jpg')).toBeUndefined();
    expect(await fetchCoverFrom('http://s4.anilist.co/file/cover.jpg')).toBeUndefined();
    expect(await fetchCoverFrom('https://s4.anilist.co.evil.example/cover.jpg')).toBeUndefined();
  });
});

// Trimmed real answers from kitsu.io (November 2026): a Korean web novel without
// staff, and a Japanese novel whose writer comes in `included`.
const kitsuSample = {
  data: [
    {
      id: '55196',
      type: 'manga',
      attributes: {
        canonicalTitle: 'Omniscient Reader’s Viewpoint',
        titles: { en: 'Omniscient Reader’s Viewpoint', ko_kr: '전지적 독자 시점', zh_cn: '全知读者' },
        startDate: '2018-01-06',
        chapterCount: 551,
        ageRating: 'R',
        subtype: 'novel',
      },
      relationships: { staff: { data: [] } },
    },
    {
      id: '22276',
      type: 'manga',
      attributes: {
        canonicalTitle: 'Moribito Series',
        titles: { en: 'The Guardian of the Spirit', en_jp: 'Moribito Series', ja_jp: '守り人シリーズ' },
        startDate: '1996-07-01',
        chapterCount: null,
        ageRating: null,
        subtype: 'novel',
      },
      relationships: { staff: { data: [{ type: 'mediaStaff', id: '122181' }] } },
    },
  ],
  included: [
    {
      id: '122181',
      type: 'mediaStaff',
      attributes: { role: 'Story' },
      relationships: { person: { data: { type: 'people', id: '6392' } } },
    },
    { id: '6392', type: 'people', attributes: { name: 'Nahoko Uehashi' } },
  ],
};

describe('Kitsu results', () => {
  it('reads web novels and light novels, with their writers', () => {
    expect(parseKitsuResults(kitsuSample)).toEqual([
      {
        key: 'kitsu:55196',
        title: 'Omniscient Reader’s Viewpoint',
        author: '',
        year: 2018,
        format: 'webNovel',
        chapters: 551,
      },
      {
        key: 'kitsu:22276',
        title: 'The Guardian of the Spirit',
        author: 'Nahoko Uehashi',
        year: 1996,
        format: 'lightNovel',
        chapters: undefined,
      },
    ]);
  });

  it('leaves out adult and broken entries, and uses the main title without an English one', () => {
    const results = parseKitsuResults({
      data: [
        { id: '1', attributes: { canonicalTitle: 'Adult', ageRating: 'R18' } },
        { id: '2', attributes: { canonicalTitle: 'Only main', titles: {} } },
        { id: '3', attributes: { titles: {} } },
        { attributes: { canonicalTitle: 'No id' } },
        null,
      ],
    });
    expect(results.map((result) => result.title)).toEqual(['Only main']);
    expect(results[0]).toMatchObject({ format: 'webNovel', year: undefined });
  });

  it('rejects an unexpected answer', () => {
    expect(() => parseKitsuResults({ errors: [] })).toThrow();
    expect(() => parseKitsuResults(null)).toThrow();
  });
});
