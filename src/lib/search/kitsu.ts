// Web novel search using kitsu.io. Only the text you search for is sent.
// Kitsu's pictures cannot be downloaded from another site, so these books get a drawn cover.
import type { Format } from '../data/types';

export interface KitsuResult {
  key: string;
  title: string;
  author: string;
  year?: number;
  format: Format;
  chapters?: number;
}

// Kitsu answers in "JSON:API" form: the novels in `data`, and the people who wrote them
// in `included`, linked by their id.
interface Linked {
  type?: unknown;
  id?: unknown;
  attributes?: Record<string, unknown>;
  relationships?: Record<string, { data?: unknown }>;
}

// Staff roles that mean "the person who wrote it".
const WRITER_ROLE = /story|original|author|writer/i;

function text(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

function links(item: Linked | undefined, name: string): Linked[] {
  const data = item?.relationships?.[name]?.data;
  return Array.isArray(data) ? data : data ? [data as Linked] : [];
}

function authorOf(novel: Linked, find: (link: Linked) => Linked | undefined): string {
  const people = links(novel, 'staff').flatMap((link) => {
    const staff = find(link);
    const person = find(links(staff, 'person')[0] ?? {});
    const name = text(person?.attributes?.name);
    return name ? [{ role: text(staff?.attributes?.role) ?? '', name }] : [];
  });
  const writers = people.filter((person) => WRITER_ROLE.test(person.role));
  // A Set keeps each name only once.
  return [...new Set((writers.length ? writers : people).map((person) => person.name))].join(', ');
}

/** Japanese novels are light novels; Korean, Chinese and the rest, web novels. */
function formatOf(titles: unknown): Format {
  const keys = titles && typeof titles === 'object' ? Object.keys(titles) : [];
  return keys.some((key) => key.startsWith('ja')) && !keys.some((key) => /^(ko|zh)/.test(key))
    ? 'lightNovel'
    : 'webNovel';
}

export function parseKitsuResults(json: unknown): KitsuResult[] {
  const answer = json as { data?: unknown; included?: unknown } | null;
  if (!Array.isArray(answer?.data)) throw new Error('Unexpected answer from Kitsu');
  const included: Linked[] = Array.isArray(answer.included) ? answer.included : [];
  const find = (link: Linked) =>
    included.find((item) => item.type === link.type && item.id === link.id);

  return (answer.data as Linked[]).flatMap((novel): KitsuResult[] => {
    const a = novel?.attributes;
    if (typeof novel?.id !== 'string' || !a) return [];
    if (a.ageRating === 'R18' || a.nsfw === true) return [];
    const titles = a.titles as Record<string, unknown> | undefined;
    const title = text(titles?.en) ?? text(a.canonicalTitle);
    if (!title) return [];
    const year = Number(/^(\d{4})-/.exec(text(a.startDate) ?? '')?.[1]);
    const chapters = a.chapterCount;
    return [
      {
        key: `kitsu:${novel.id}`,
        title,
        author: authorOf(novel, find),
        year: Number.isInteger(year) ? year : undefined,
        format: formatOf(titles),
        chapters: Number.isInteger(chapters) && (chapters as number) > 0 ? (chapters as number) : undefined,
      },
    ];
  });
}

export async function searchKitsu(query: string, signal?: AbortSignal): Promise<KitsuResult[]> {
  const params = new URLSearchParams({
    'filter[text]': query,
    'filter[subtype]': 'novel',
    'page[limit]': '20',
    include: 'staff.person',
  });
  const response = await fetch(`https://kitsu.io/api/edge/manga?${params}`, {
    headers: { Accept: 'application/vnd.api+json' },
    signal,
  });
  if (!response.ok) throw new Error(`Kitsu answered ${response.status}`);
  return parseKitsuResults(await response.json());
}
