// Manga, manhwa, manhua and novel search using anilist.co. Only the text you search for is sent.
import type { Format } from '../data/types';

export interface AniListResult {
  key: string;
  title: string;
  author: string;
  year?: number;
  format: Format;
  chapters?: number;
  coverUrl?: string;
}

// GraphQL is a way to ask a server for exactly the fields you want.
const QUERY = `query ($search: String) {
  Page(perPage: 20) {
    media(search: $search, type: MANGA, isAdult: false, sort: SEARCH_MATCH) {
      id
      title { english romaji }
      format
      countryOfOrigin
      startDate { year }
      chapters
      coverImage { large }
      staff(perPage: 6) { edges { role node { name { full } } } }
    }
  }
}`;

// Covers must come from AniList's own image servers, over https.
const COVER_HOST = /^https:\/\/s\d*\.anilist\.co\//;

// Staff roles that mean "the person who wrote it".
const WRITER_ROLE = /story|original creator|^original|author/i;

/** Turns AniList's format and country into one of our formats. */
export function toFormat(format: unknown, country: unknown): Format {
  if (format === 'NOVEL') return country === 'JP' ? 'lightNovel' : 'webNovel';
  if (country === 'KR') return 'manhwa';
  if (country === 'CN' || country === 'TW') return 'manhua';
  return 'manga';
}

function text(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

function authorOf(staff: unknown): string {
  const edges: unknown[] = Array.isArray((staff as { edges?: unknown })?.edges)
    ? (staff as { edges: unknown[] }).edges
    : [];
  const people = edges.flatMap((edge) => {
    const e = edge as { role?: unknown; node?: { name?: { full?: unknown } } } | null;
    const name = text(e?.node?.name?.full);
    return name ? [{ role: text(e?.role) ?? '', name }] : [];
  });
  const writers = people.filter((person) => WRITER_ROLE.test(person.role));
  const chosen = writers.length > 0 ? writers : people;
  // A Set keeps each name only once.
  return [...new Set(chosen.map((person) => person.name))].join(', ');
}

export function parseAniListResults(json: unknown): AniListResult[] {
  const media = (json as { data?: { Page?: { media?: unknown } } } | null)?.data?.Page?.media;
  if (!Array.isArray(media)) throw new Error('Unexpected answer from AniList');
  return media.flatMap((item): AniListResult[] => {
    if (!Number.isInteger(item?.id)) return [];
    const title = text(item.title?.english) ?? text(item.title?.romaji);
    if (!title) return [];
    const year = item.startDate?.year;
    const chapters = item.chapters;
    const coverUrl = item.coverImage?.large;
    return [
      {
        key: `anilist:${item.id}`,
        title,
        author: authorOf(item.staff),
        year: Number.isInteger(year) ? year : undefined,
        format: toFormat(item.format, item.countryOfOrigin),
        chapters: Number.isInteger(chapters) && chapters > 0 ? chapters : undefined,
        coverUrl: typeof coverUrl === 'string' && COVER_HOST.test(coverUrl) ? coverUrl : undefined,
      },
    ];
  });
}

export async function searchAniList(query: string, signal?: AbortSignal): Promise<AniListResult[]> {
  const response = await fetch('https://graphql.anilist.co', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ query: QUERY, variables: { search: query } }),
    signal,
  });
  if (!response.ok) throw new Error(`AniList answered ${response.status}`);
  return parseAniListResults(await response.json());
}

/** Returns nothing if the cover cannot be downloaded; the book then has a drawn cover. */
export async function fetchCoverFrom(url: string): Promise<Blob | undefined> {
  if (!COVER_HOST.test(url)) return undefined;
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(10_000) });
    if (!response.ok) return undefined;
    const blob = await response.blob();
    return /^image\/(png|jpeg|gif|webp)$/.test(blob.type) ? blob : undefined;
  } catch {
    return undefined;
  }
}
