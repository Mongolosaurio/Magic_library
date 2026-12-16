<script lang="ts">
  import { onDestroy } from 'svelte';
  import type { BookDetails, Place } from '../data/types';
  import { t } from '../i18n';
  import { fetchCoverFrom, searchAniList } from '../search/aniList';
  import { searchKitsu, type KitsuResult } from '../search/kitsu';
  import { fetchCover, searchBooks, type SearchResult } from '../search/openLibrary';
  import { close, open } from '../ui.svelte';
  import Modal from './Modal.svelte';

  /** Without a place, what you pick goes on the "want to read" list instead of a shelf. */
  let { place }: { place?: Place } = $props();

  /** Opens the form for what was found. */
  function fill(prefill: Partial<BookDetails>, coverMissing: boolean) {
    if (place) open({ type: 'bookForm', place, prefill, coverMissing });
    else {
      const { title, author, year, cover, format, unit, total } = prefill;
      open({ type: 'wantedForm', prefill: { title, author, year, cover, format, unit, total }, coverMissing });
    }
  }

  // Where to search: Open Library for books, AniList for manga and manhwa, Kitsu for web novels.
  type Source = 'books' | 'comics' | 'novels';
  /** A result from AniList or Kitsu. Kitsu has no cover we can download. */
  type Comic = KitsuResult & { coverUrl?: string };
  let source = $state<Source>('books');
  let query = $state('');
  let results = $state<SearchResult[]>([]);
  let comics = $state<Comic[]>([]);
  let status = $state<'idle' | 'searching' | 'done' | 'error' | 'offline' | 'picking'>('idle');
  let request: AbortController | undefined;
  let closed = false;

  onDestroy(() => {
    closed = true;
    request?.abort();
  });

  function chooseSource(next: Source) {
    source = next;
    request?.abort();
    results = [];
    comics = [];
    status = 'idle';
  }

  async function search(event: SubmitEvent) {
    event.preventDefault();
    if (!query.trim()) return;
    request?.abort();
    const current = (request = new AbortController());
    results = [];
    comics = [];
    if (!navigator.onLine) {
      status = 'offline';
      return;
    }
    status = 'searching';
    try {
      if (source === 'books') {
        const found = await searchBooks(query.trim(), current.signal);
        if (current.signal.aborted) return;
        results = found;
      } else {
        const ask = source === 'comics' ? searchAniList : searchKitsu;
        const found: Comic[] = await ask(query.trim(), current.signal);
        if (current.signal.aborted) return;
        comics = found;
      }
      status = 'done';
    } catch (error) {
      if (current.signal.aborted) return;
      console.error(error);
      status = 'error';
    }
  }

  async function pick(result: SearchResult) {
    status = 'picking';
    const cover = result.coverId ? await fetchCover(result.coverId) : undefined;
    // The dialog may have been closed while the cover was downloading.
    if (closed) return;
    const { title, author, year } = result;
    fill(
      { title, author, ...(year !== undefined && { year }), ...(cover && { cover }) },
      result.coverId !== undefined && !cover,
    );
  }

  async function pickComic(result: Comic) {
    status = 'picking';
    const cover = result.coverUrl ? await fetchCoverFrom(result.coverUrl) : undefined;
    if (closed) return;
    const { title, author, year, format, chapters } = result;
    // Comics and novels are counted in chapters; the total is known for finished ones.
    const prefill: Partial<BookDetails> = {
      title,
      author,
      format,
      unit: 'chapter',
      ...(year !== undefined && { year }),
      ...(chapters !== undefined && { total: chapters }),
      ...(cover && { cover }),
    };
    fill(prefill, result.coverUrl !== undefined && !cover);
  }
</script>

<Modal title={$t('searchOnline')} onclose={place ? close : () => open({ type: 'wanted' })}>
  <div class="stack">
    <fieldset>
      <legend>{$t('searchSource')}</legend>
      <label class="check">
        <input type="radio" name="source" checked={source === 'books'} onchange={() => chooseSource('books')} />{$t('searchBooks')}
      </label>
      <label class="check">
        <input type="radio" name="source" checked={source === 'comics'} onchange={() => chooseSource('comics')} />{$t('searchComics')}
      </label>
      <label class="check">
        <input type="radio" name="source" checked={source === 'novels'} onchange={() => chooseSource('novels')} />{$t('searchNovels')}
      </label>
    </fieldset>
    <form class="bar" onsubmit={search}>
      <!-- svelte-ignore a11y_autofocus -->
      <input type="search" bind:value={query} placeholder={$t('searchPlaceholder')} aria-label={$t('searchPlaceholder')} required autofocus />
      <button class="primary" disabled={status === 'picking'}>{$t('search')}</button>
    </form>
    <p class="muted">{$t(({ books: 'searchPrivacy', comics: 'searchPrivacyAniList', novels: 'searchPrivacyKitsu' } as const)[source])}</p>
    <div aria-live="polite">
      {#if status === 'searching' || status === 'picking'}
        <p>{$t('searching')}</p>
      {:else if status === 'offline'}
        <p>{$t('offline')}</p>
      {:else if status === 'error'}
        <p>{$t('searchError')}</p>
      {:else if status === 'done' && results.length === 0 && comics.length === 0}
        <p>{$t('noResults')}</p>
      {/if}
    </div>
    <ul>
      {#each results as result (result.key)}
        <li>
          <button onclick={() => pick(result)} disabled={status === 'picking'}>
            <strong>{result.title}</strong>
            <span>{[result.author, result.year].filter(Boolean).join(' · ')}</span>
          </button>
        </li>
      {/each}
      {#each comics as result (result.key)}
        <li>
          <button onclick={() => pickComic(result)} disabled={status === 'picking'}>
            <strong>{result.title}</strong>
            <span>{[result.author, result.year, $t(`format_${result.format}`)].filter(Boolean).join(' · ')}</span>
          </button>
        </li>
      {/each}
    </ul>
    <div class="actions">
      {#if place}
        <button onclick={() => open({ type: 'bookForm', place })}>+ {$t('addBook')}</button>
      {:else}
        <button onclick={() => open({ type: 'wantedForm' })}>+ {$t('addWanted')}</button>
      {/if}
    </div>
  </div>
</Modal>

<style>
  .bar { display: flex; gap: 8px; }
  fieldset { display: flex; flex-wrap: wrap; gap: 6px 16px; margin: 0; border: 3px solid var(--wood-dark); }
  .check { display: flex; gap: 8px; align-items: center; }
  .check input { width: auto; min-height: 0; }
  ul { display: grid; gap: 6px; margin: 0; padding: 0; list-style: none; }
  li button { display: grid; width: 100%; text-align: left; }
  p { margin: 0; }
</style>
