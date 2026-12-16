<!-- Reading statistics, counted from the "Date read" and the rating of the books. -->
<script lang="ts">
  import type { Format, LibraryData } from '../data/types';
  import { language, t } from '../i18n';
  import {
    booksOf, currentlyReading, entries, formatsOf, perFormat, perMonth, perYear, ratings,
    timeline, topAuthors, topRated, withFormat,
  } from '../stats/stats';
  import { close, open, type Dialog } from '../ui.svelte';
  import BarChart from './BarChart.svelte';
  import Modal from './Modal.svelte';
  import ReadingCalendar from './ReadingCalendar.svelte';
  import Tabs from './Tabs.svelte';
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
  // svelte-ignore state_referenced_locally
  let tab = $state(view.tab ?? 'summary');
  // svelte-ignore state_referenced_locally
  let calendarYear = $state(view.calendarYear ?? new Date().getFullYear());
  // svelte-ignore state_referenced_locally
  let day = $state(view.day);

  const tabs = $derived([
    { id: 'summary', name: $t('statsSummary') },
    { id: 'charts', name: $t('statsCharts') },
    { id: 'calendar', name: $t('statsCalendar') },
    { id: 'timeline', name: $t('timeline') },
  ]);

  const formats = $derived(formatsOf(data.books));
  const books = $derived(withFormat(booksOf(data, bookcaseId), format || undefined));
  const read = $derived(timeline(books));
  const ribbon = $derived(entries(books));
  const years = $derived(perYear(read));
  const stars = $derived(ratings(books));
  const best = $derived(topRated(books));
  const reading = $derived(currentlyReading(books));
  const authors = $derived(topAuthors(books));
  const kinds = $derived(perFormat(books));
  const mostOfAKind = $derived(Math.max(1, ...kinds.map((kind) => kind.count)));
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

  const decimal = (value: number | undefined) =>
    value?.toLocaleString($language, { maximumFractionDigits: 1 });
  const average = $derived(decimal(stars.average));

  /** `focus` says what was clicked, as "timeline:id", "best:id", "reading:id" or "day:id". */
  function show(bookId: string, focus: string) {
    open({
      type: 'bookDetail',
      bookId,
      back: {
        type: 'statistics', bookcaseId, ...(format && { format }),
        year: shownYear, tab, calendarYear, day, focus,
      },
    });
  }

  /** Selects again the book of the list that was opened. */
  function restore(node: HTMLElement, wanted: boolean) {
    if (wanted) requestAnimationFrame(() => node.focus());
  }

  const focused = (part: string) =>
    view.focus?.startsWith(`${part}:`) ? view.focus.slice(part.length + 1) : undefined;
</script>

<Modal title={$t('statistics')} onclose={close} size="full">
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
      <Tabs {tabs} bind:value={tab} label={$t('statistics')} />

      <div class="stack panel" role="tabpanel" id="panel-summary" aria-labelledby="tab-summary" hidden={tab !== 'summary'}>
        <dl class="totals">
          <div><dt>{$t('books')}</dt><dd>{books.length}</dd></div>
          <div><dt>{$t('readThisYear')}</dt><dd>{read.filter((item) => item.year === thisYear).length}</dd></div>
          <div><dt>{$t('averageRating')}</dt><dd>{average ? `${average} ★` : '–'}</dd></div>
        </dl>

        <section>
          <h3>{$t('currentlyReading')}</h3>
          {#if reading.length}
            <ul class="list">
              {#each reading as item (item.book.id)}
                <li>
                  <button use:restore={focused('reading') === item.book.id} onclick={() => show(item.book.id, `reading:${item.book.id}`)}>
                    <span class="title">{item.book.title}</span>
                    <span class="muted">
                      {$t(`short_${item.book.unit ?? 'page'}`, { at: item.book.total ? `${item.latest.at} / ${item.book.total}` : item.latest.at })}
                      {#if item.percent !== undefined}({item.percent}%){/if}
                    </span>
                    {#if item.percent !== undefined}
                      <span class="progress" aria-hidden="true"><span style:width="{item.percent}%"></span></span>
                    {/if}
                  </button>
                </li>
              {/each}
            </ul>
          {:else}
            <p class="muted">{$t('notReading')}</p>
          {/if}
        </section>

        {#if best.length}
          <section>
            <h3>{$t('topRated')}</h3>
            <ol class="list">
              {#each best as book (book.id)}
                <li>
                  <button use:restore={focused('best') === book.id} onclick={() => show(book.id, `best:${book.id}`)}>
                    <span class="rating" aria-label="{book.rating}/5">{'★'.repeat(book.rating!)}</span>
                    <span class="title">{book.title}</span>
                    {#if book.author}<span class="muted">{book.author}</span>{/if}
                  </button>
                </li>
              {/each}
            </ol>
          </section>
        {/if}
      </div>

      <div class="stack panel" role="tabpanel" id="panel-charts" aria-labelledby="tab-charts" hidden={tab !== 'charts'}>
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
            <!-- Drawn when its tab is shown: a long chart scrolls to its newest end. -->
            {#if tab === 'charts'}
              {#key `${bookcaseId} ${format} ${shownYear}`}
                <BarChart
                  {columns}
                  heading={$t(shownYear === undefined ? 'yearColumn' : 'monthColumn')}
                  onpick={shownYear === undefined ? (value) => (year = value) : undefined}
                />
              {/key}
            {/if}
            {#if shownYear === undefined}
              <p class="muted">{$t('pickYear')}</p>
            {/if}
          </section>
        {/if}

        <section>
          <h3>{$t('ratings')}</h3>
          <ul class="bars">
            {#each stars.stars as star (star.value)}
              <li>
                <span class="rating" aria-label="{star.value}/5">{'★'.repeat(star.value)}</span>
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
        </section>

        {#if authors.length}
          <section>
            <h3>{$t('favoriteAuthors')}</h3>
            <ol class="authors">
              {#each authors as author (author.name)}
                <li>
                  <span class="title">{author.name}</span>
                  <span class="muted">{$t('authorBooks', { count: author.count })}</span>
                  {#if author.average !== undefined}<span class="rating">{decimal(author.average)} ★</span>{/if}
                </li>
              {/each}
            </ol>
          </section>
        {/if}

        {#if kinds.length > 1}
          <section>
            <h3>{$t('formats')}</h3>
            <ul class="bars formats">
              {#each kinds as kind (kind.format)}
                <li>
                  <span>{$t(`format_${kind.format}`)}</span>
                  <span class="track" aria-hidden="true">
                    <span class="bar" style:width="{(kind.count / mostOfAKind) * 100}%"></span>
                  </span>
                  <span>{kind.count}</span>
                </li>
              {/each}
            </ul>
          </section>
        {/if}
      </div>

      <div class="stack panel" role="tabpanel" id="panel-calendar" aria-labelledby="tab-calendar" hidden={tab !== 'calendar'}>
        {#if tab === 'calendar'}
          <ReadingCalendar
            {books}
            bind:year={calendarYear}
            bind:day
            focus={focused('day')}
            onpick={(bookId) => show(bookId, `day:${bookId}`)}
          />
        {/if}
      </div>

      <div class="stack panel" role="tabpanel" id="panel-timeline" aria-labelledby="tab-timeline" hidden={tab !== 'timeline'}>
        {#if !ribbon.length}
          <p class="muted">{$t('timelineEmpty')}</p>
        {:else if tab === 'timeline'}
          {#key `${bookcaseId} ${format}`}
            <Timeline
              items={ribbon}
              focus={focused('timeline')}
              onpick={(entry) => show(entry.book.id, `timeline:${entry.key}`)}
            />
          {/key}
        {/if}
      </div>
    {/if}
  </div>
</Modal>

<style>
  section { display: grid; gap: 8px; min-width: 0; }
  /* Lets the long charts scroll instead of widening the window. */
  .stack { grid-template-columns: minmax(0, 1fr); }
  h3 { margin: 0; color: var(--accent); }
  .heading { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; }

  .totals { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 8px; margin: 0; }
  .totals div { padding: 8px 12px; border: 2px solid var(--wood); }
  .totals dt { color: var(--muted); font-size: 0.85rem; }
  .totals dd { margin: 0; font-size: 1.8rem; }

  .panel { grid-template-columns: minmax(0, 1fr); }
  .panel[hidden] { display: none; }
  p { margin: 0; }

  ul, ol { margin: 0; padding: 0; list-style: none; }
  .rating { color: var(--accent); }
  .bars { display: grid; gap: 4px; }
  .bars li { display: grid; grid-template-columns: 5.5em minmax(0, 1fr) 3ch; align-items: center; gap: 8px; }
  .bars.formats li { grid-template-columns: 8em minmax(0, 1fr) 3ch; }
  .bars li > span:last-child { text-align: right; }
  .track { height: 14px; }
  .bar { display: block; height: 100%; border-radius: 0 4px 4px 0; background: var(--accent); }

  .list, .authors { display: grid; gap: 4px; }
  .list button { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 12px; width: 100%; text-align: left; }
  .title { overflow-wrap: anywhere; min-width: 0; }
  .progress { flex-basis: 100%; height: 8px; border: 2px solid var(--wood); }
  .progress span { display: block; height: 100%; background: var(--accent); }
  .authors li { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 12px; padding: 6px 12px; border: 2px solid var(--wood); }
</style>
