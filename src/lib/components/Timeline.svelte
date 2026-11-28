<!--
  What you read, on a ribbon that runs from the oldest (left) to the newest: finished
  books, and small bookmarks for the notes of how far you were.
-->
<script lang="ts">
  import { onMount } from 'svelte';
  import { formatDate } from '../dates';
  import { language, t } from '../i18n';
  import type { TimelineEntry } from '../stats/stats';
  import BookSpine from './BookSpine.svelte';

  let {
    items,
    focus,
    onpick,
  }: {
    items: TimelineEntry[];
    /** The entry (its key) to show and select at the start; without one, the newest end. */
    focus?: string;
    onpick: (entry: TimelineEntry) => void;
  } = $props();

  let ribbon: HTMLOListElement;

  onMount(() => {
    // One frame later, when the window is on screen and has its size.
    requestAnimationFrame(() => {
      const chosen = [...ribbon.querySelectorAll<HTMLElement>('[data-entry]')].find(
        (element) => element.dataset.entry === focus,
      );
      if (chosen) chosen.focus();
      else ribbon.scrollLeft = ribbon.scrollWidth;
    });
  });

  const month = (date: string) =>
    new Date(`${date}T00:00:00`).toLocaleDateString($language, { day: 'numeric', month: 'short' });

  /** "p. 120", or "ch. 40–150" for several notes. */
  const where = ({ book, from, to }: TimelineEntry) =>
    $t(`short_${book.unit ?? 'page'}`, { at: from === to ? `${from}` : `${from}–${to}` });

  const describe = (entry: TimelineEntry) =>
    $t('progressMark', { title: entry.book.title, at: where(entry), date: formatDate(entry.date, $language) });
</script>

<ol bind:this={ribbon} aria-label={$t('timeline')}>
  {#each items as item, i (item.key)}
    <li class:note={item.to !== undefined}>
      <span class="year">{items[i - 1]?.year === item.year ? '' : item.year}</span>
      {#if item.to === undefined}
        <button
          data-entry={item.key}
          aria-label="{item.book.title}, {formatDate(item.date, $language)}"
          onclick={() => onpick(item)}
        ><BookSpine book={item.book} /></button>
      {:else}
        <!-- Small and without words, so finished books stay the important part. -->
        <button
          data-entry={item.key}
          aria-label={describe(item)}
          title={describe(item)}
          onclick={() => onpick(item)}
        ><span class="bookmark" style:--ink={item.book.spineColor} style:--edge={item.book.accentColor}></span></button>
      {/if}
      <span class="knot" aria-hidden="true"></span>
      {#if item.to === undefined}
        <span class="month" aria-hidden="true">{month(item.date)}</span>
        <span class="name" aria-hidden="true">{item.book.title}</span>
      {/if}
    </li>
  {/each}
</ol>

<style>
  ol {
    display: flex;
    margin: 0;
    padding: 0 0 8px;
    overflow-x: auto;
    list-style: none;
  }

  li {
    display: grid;
    flex: 0 0 96px;
    grid-template-rows: 24px 156px 20px auto 1fr;
    justify-items: center;
    text-align: center;
  }

  /* A few books stand in the middle. */
  li:first-child { margin-left: auto; }
  li:last-child { margin-right: auto; }

  .year { justify-self: start; padding-left: 8px; color: var(--accent); }

  button {
    align-self: end;
    padding: 4px;
    border: 0;
    background: none;
    box-shadow: none;
    cursor: pointer;
  }

  button:focus-visible { outline: 2px solid var(--accent); }

  /* The ribbon, with a knot under each book. */
  .knot {
    position: relative;
    justify-self: stretch;
    background: linear-gradient(transparent 8px, var(--accent) 8px 12px, transparent 12px);
  }

  .knot::before {
    position: absolute;
    top: 4px;
    left: calc(50% - 6px);
    width: 12px;
    height: 12px;
    border: 3px solid var(--accent);
    background: var(--panel);
    content: '';
  }

  /* A progress note: a bookmark ribbon in the colors of its book, and a smaller knot. */
  li.note { flex-basis: 22px; min-width: 0; }
  /* The year may stick out to the right instead of widening the column. */
  .note .year { justify-self: start; padding-left: 0; white-space: nowrap; }
  .note button { padding: 2px; }

  .bookmark {
    display: block;
    width: 10px;
    height: 28px;
    border: 2px solid var(--edge);
    border-bottom: 0;
    background: var(--ink);
    /* A notch cut in the bottom, like a ribbon. */
    clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 78%, 0 100%);
  }

  .note button:hover .bookmark,
  .note button:focus-visible .bookmark { translate: 0 -3px; }

  .note .knot::before {
    top: 7px;
    left: calc(50% - 3px);
    width: 6px;
    height: 6px;
    border-width: 2px;
  }

  .month { color: var(--muted); font-size: 0.85rem; }

  .name {
    display: -webkit-box;
    max-width: 90px;
    overflow: hidden;
    overflow-wrap: anywhere;
    font-size: 0.85rem;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    line-clamp: 2;
  }
</style>
