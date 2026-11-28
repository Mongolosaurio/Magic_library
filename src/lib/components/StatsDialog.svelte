<!-- Reading statistics, counted from the "Date read" and the rating of the books. -->
<script lang="ts">
  import type { Format, LibraryData } from '../data/types';
  import { language, t } from '../i18n';
  import {
    booksOf, entries, formatsOf, perMonth, perYear, ratings, timeline, topRated, withFormat,
  } from '../stats/stats';
  import { close, open, type Dialog } from '../ui.svelte';
  import BarChart from './BarChart.svelte';
  import Modal from './Modal.svelte';
  import Timeline from './Timeline.svelte';

  type View = Extract<Dialog, { type: 'statistics' }>;

  let { data, view }: { data: LibraryData; view: View } = $props();

  // The window is created anew each time it opens, so these start from `view`.
  // svelte-ignore state_referenced_locally
  let bookcaseId = $state(view.bookcaseId ?? '');
  // svelte-ignore state_referenced_locally
  let format = $state<Format | ''>(view.format ?? '');
  // svelte-ignore state_referenced_locally
  let year = $state(view.year);

  const formats = $derived(formatsOf(data.books));
  const books = $derived(withFormat(booksOf(data, bookcaseId), format || undefined));
  const read = $derived(timeline(books));
  const ribbon = $derived(entries(books));
  const years = $derived(perYear(read));
  const stars = $derived(ratings(books));
  const best = $derived(topRated(books));
  const most = $derived(Math.max(1, ...stars.stars.map((star) => star.count)));
  const thisYear = new Date().getFullYear();
  /** The chosen year, unless the books shown have none in it. */
  const shownYear = $derived(years.some((item) => item.value === year && item.count) ? year : undefined);

  const columns = $derived(
    shownYear === undefined
      ? years.map((item) => ({ ...item, label: String(item.value) }))
      : perMonth(read, shownYear).map((item) => ({
          ...item,
          label: new Date(2000, item.value - 1, 1).toLocaleDateString($language, { month: 'short' }),
        })),
  );

  const average = $derived(
    stars.average?.toLocaleString($language, { maximumFractionDigits: 1 }),
  );

  /** `focus` says what was clicked, as "timeline:id" or "best:id". */
  function show(bookId: string, focus: string) {
    open({
      type: 'bookDetail',
      bookId,
      back: { type: 'statistics', bookcaseId, ...(format && { format }), year: shownYear, focus },
    });
  }

  /** Selects again the book of the list that was opened. */
  function restore(node: HTMLElement, wanted: boolean) {
    if (wanted) requestAnimationFrame(() => node.focus());
  }

  const focused = (part: string) =>
    view.focus?.startsWith(`${part}:`) ? view.focus.slice(part.length + 1) : undefined;
</script>

<Modal title={$t('statistics')} onclose={close} wide>
  <div class="stack">
    {#if data.bookcases.length > 1}
      <label>
        {$t('statsBooksOf')}
        <select bind:value={bookcaseId}>
          <option value="">{$t('allBookcases')}</option>
          {#each data.bookcases as bookcase (bookcase.id)}
            <option value={bookcase.id}>{bookcase.name || $t('defaultBookcase')}</option>
          {/each}
        </select>
      </label>
    {/if}
    {#if formats.length > 1}
      <label>
        {$t('format')}
        <select bind:value={format}>
          <option value="">{$t('allFormats')}</option>
          {#each formats as option}
            <option value={option}>{$t(`format_${option}`)}</option>
          {/each}
        </select>
      </label>
    {/if}

    {#if !books.length}
      <p>{$t('statsEmpty')}</p>
    {:else}
      <dl class="totals">
        <div><dt>{$t('books')}</dt><dd>{books.length}</dd></div>
        <div><dt>{$t('readThisYear')}</dt><dd>{read.filter((item) => item.year === thisYear).length}</dd></div>
        <div><dt>{$t('averageRating')}</dt><dd>{average ? `${average} ★` : '–'}</dd></div>
      </dl>

      {#if books.length > read.length}
        <p class="muted">{$t('undated', { count: books.length - read.length })}</p>
      {/if}

      {#if read.length}
        <section>
          <div class="heading">
            <h3>{shownYear === undefined ? $t('booksOverTime') : $t('booksInYear', { year: shownYear })}</h3>
            {#if shownYear !== undefined}
              <button onclick={() => (year = undefined)}>{$t('allYears')}</button>
            {/if}
          </div>
          {#key `${bookcaseId} ${format} ${shownYear}`}
            <BarChart
              {columns}
              heading={$t(shownYear === undefined ? 'yearColumn' : 'monthColumn')}
              onpick={shownYear === undefined ? (value) => (year = value) : undefined}
            />
          {/key}
          {#if shownYear === undefined}
            <p class="muted">{$t('pickYear')}</p>
          {/if}
        </section>
      {/if}

      <section>
        <h3>{$t('ratings')}</h3>
        <ul class="stars">
          {#each stars.stars as star (star.value)}
            <li>
              <span aria-label="{star.value}/5">{'★'.repeat(star.value)}</span>
              <span class="track" aria-hidden="true">
                <span class="bar" style:width="{(star.count / most) * 100}%"></span>
              </span>
              <span>{star.count}</span>
            </li>
          {/each}
        </ul>
        {#if stars.unrated}
          <p class="muted">{$t('unrated', { count: stars.unrated })}</p>
        {/if}
        {#if best.length}
          <h4>{$t('topRated')}</h4>
          <ol class="best">
            {#each best as book (book.id)}
              <li>
                <button use:restore={focused('best') === book.id} onclick={() => show(book.id, `best:${book.id}`)}>
                  <span aria-label="{book.rating}/5">{'★'.repeat(book.rating!)}</span>
                  <span class="title">{book.title}</span>
                  {#if book.author}<span class="muted">{book.author}</span>{/if}
                </button>
              </li>
            {/each}
          </ol>
        {/if}
      </section>

      {#if ribbon.length}
        <section>
          <h3>{$t('timeline')}</h3>
          {#key `${bookcaseId} ${format}`}
            <Timeline
              items={ribbon}
              focus={focused('timeline')}
              onpick={(entry) => show(entry.book.id, `timeline:${entry.key}`)}
            />
          {/key}
        </section>
      {/if}
    {/if}
  </div>
</Modal>

<style>
  section { display: grid; gap: 8px; min-width: 0; }
  /* Lets the long charts scroll instead of widening the window. */
  .stack { grid-template-columns: minmax(0, 1fr); }
  h3, h4 { margin: 0; color: var(--accent); }
  h4 { font-size: 1rem; }
  .heading { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; }

  .totals { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 8px; margin: 0; }
  .totals div { padding: 8px 12px; border: 2px solid var(--wood); }
  .totals dt { color: var(--muted); font-size: 0.85rem; }
  .totals dd { margin: 0; font-size: 1.8rem; }

  ul, ol { margin: 0; padding: 0; list-style: none; }
  .stars { display: grid; gap: 4px; }
  .stars li { display: grid; grid-template-columns: 5.5em minmax(0, 1fr) 3ch; align-items: center; gap: 8px; }
  .stars li > span:first-child { color: var(--accent); }
  .stars li > span:last-child { text-align: right; }
  .track { height: 14px; }
  .bar { display: block; height: 100%; border-radius: 0 4px 4px 0; background: var(--accent); }

  .best { display: grid; gap: 4px; }
  .best button { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 12px; width: 100%; text-align: left; }
  .best button > span:first-child { color: var(--accent); }
  .best .title { overflow-wrap: anywhere; }
</style>
