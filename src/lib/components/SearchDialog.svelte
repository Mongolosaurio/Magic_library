<script lang="ts">
  import { onDestroy } from 'svelte';
  import type { BookDetails, Place } from '../data/types';
  import { t } from '../i18n';
  import { fetchCoverFrom, searchAniList, type AniListResult } from '../search/aniList';
  import { fetchCover, searchBooks, type SearchResult } from '../search/openLibrary';
  import { close, open } from '../ui.svelte';
  import Modal from './Modal.svelte';

  let { place }: { place: Place } = $props();

  // Where to search: Open Library for books, AniList for manga, manhwa and novels.
  let source = $state<'books' | 'comics'>('books');
  let query = $state('');
  let results = $state<SearchResult[]>([]);
  let comics = $state<AniListResult[]>([]);
  let status = $state<'idle' | 'searching' | 'done' | 'error' | 'offline' | 'picking'>('idle');
  let request: AbortController | undefined;
  let closed = false;

  onDestroy(() => {
    closed = true;
    request?.abort();
  });

  function chooseSource(next: 'books' | 'comics') {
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
        const found = await searchAniList(query.trim(), current.signal);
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
    open({
      type: 'bookForm',
      place,
      prefill: { title, author, ...(year !== undefined && { year }), ...(cover && { cover }) },
      coverMissing: result.coverId !== undefined && !cover,
    });
  }

  async function pickComic(result: AniListResult) {
    status = 'picking';
    const cover = result.coverUrl ? await fetchCoverFrom(result.coverUrl) : undefined;
    if (closed) return;
    const { title, author, year, format, chapters } = result;
    // `unit` and `total` (chapters) are new book fields that are still being added
    // to BookDetails, so the type is widened here and cast when it is passed on.
    const prefill: Partial<BookDetails> & { unit?: 'page' | 'chapter'; total?: number } = {
      title,
      author,
      format,
      unit: 'chapter',
      ...(year !== undefined && { year }),
      ...(chapters !== undefined && { total: chapters }),
      ...(cover && { cover }),
    };
    open({
      type: 'bookForm',
      place,
      prefill: prefill as Partial<BookDetails>,
      coverMissing: result.coverUrl !== undefined && !cover,
    });
  }
</script>

<Modal title={$t('searchOnline')} onclose={close}>
  <div class="stack">
    <fieldset>
      <legend>{$t('searchSource')}</legend>
      <label class="check">
        <input type="radio" name="source" checked={source === 'books'} onchange={() => chooseSource('books')} />{$t('searchBooks')}
      </label>
      <label class="check">
        <input type="radio" name="source" checked={source === 'comics'} onchange={() => chooseSource('comics')} />{$t('searchComics')}
      </label>
    </fieldset>
    <form class="bar" onsubmit={search}>
      <!-- svelte-ignore a11y_autofocus -->
      <input type="search" bind:value={query} placeholder={$t('searchPlaceholder')} aria-label={$t('searchPlaceholder')} required autofocus />
      <button class="primary" disabled={status === 'picking'}>{$t('search')}</button>
    </form>
    <p class="muted">{source === 'books' ? $t('searchPrivacy') : $t('searchPrivacyAniList')}</p>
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
      <button onclick={() => open({ type: 'bookForm', place })}>+ {$t('addBook')}</button>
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
