<script lang="ts">
  import { onDestroy } from 'svelte';
  import type { Place } from '../data/books';
  import { t } from '../i18n';
  import { fetchCover, searchBooks, type SearchResult } from '../search/openLibrary';
  import { close, open } from '../ui.svelte';
  import Modal from './Modal.svelte';

  let { place }: { place: Place } = $props();

  let query = $state('');
  let results = $state<SearchResult[]>([]);
  let status = $state<'idle' | 'searching' | 'done' | 'error' | 'offline' | 'picking'>('idle');
  let request: AbortController | undefined;
  let closed = false;

  onDestroy(() => {
    closed = true;
    request?.abort();
  });

  async function search(event: SubmitEvent) {
    event.preventDefault();
    if (!query.trim()) return;
    request?.abort();
    const current = (request = new AbortController());
    results = [];
    if (!navigator.onLine) {
      status = 'offline';
      return;
    }
    status = 'searching';
    try {
      const found = await searchBooks(query.trim(), current.signal);
      if (current.signal.aborted) return;
      results = found;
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
</script>

<Modal title={$t('searchOnline')} onclose={close}>
  <div class="stack">
    <form class="bar" onsubmit={search}>
      <!-- svelte-ignore a11y_autofocus -->
      <input type="search" bind:value={query} placeholder={$t('searchPlaceholder')} aria-label={$t('searchPlaceholder')} required autofocus />
      <button class="primary" disabled={status === 'picking'}>{$t('search')}</button>
    </form>
    <p class="muted">{$t('searchPrivacy')}</p>
    <div aria-live="polite">
      {#if status === 'searching' || status === 'picking'}
        <p>{$t('searching')}</p>
      {:else if status === 'offline'}
        <p>{$t('offline')}</p>
      {:else if status === 'error'}
        <p>{$t('searchError')}</p>
      {:else if status === 'done' && results.length === 0}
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
    </ul>
    <div class="actions">
      <button onclick={() => open({ type: 'bookForm', place })}>+ {$t('addBook')}</button>
    </div>
  </div>
</Modal>

<style>
  .bar { display: flex; gap: 8px; }
  ul { display: grid; gap: 6px; margin: 0; padding: 0; list-style: none; }
  li button { display: grid; width: 100%; text-align: left; }
  p { margin: 0; }
</style>
