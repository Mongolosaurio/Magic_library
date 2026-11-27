<!-- The books read, on a ribbon that runs from the oldest (left) to the newest. -->
<script lang="ts">
  import { onMount } from 'svelte';
  import { formatDate } from '../dates';
  import { language, t } from '../i18n';
  import type { ReadBook } from '../stats/stats';
  import BookSpine from './BookSpine.svelte';

  let {
    items,
    focus,
    onpick,
  }: {
    items: ReadBook[];
    /** The book to show and select at the start; without one, the newest end. */
    focus?: string;
    onpick: (bookId: string) => void;
  } = $props();

  let ribbon: HTMLOListElement;

  onMount(() => {
    // One frame later, when the window is on screen and has its size.
    requestAnimationFrame(() => {
      const chosen = ribbon.querySelector<HTMLElement>(`[data-book="${focus}"]`);
      if (chosen) chosen.focus();
      else ribbon.scrollLeft = ribbon.scrollWidth;
    });
  });

  const month = (date: string) =>
    new Date(`${date}T00:00:00`).toLocaleDateString($language, { day: 'numeric', month: 'short' });
</script>

<ol bind:this={ribbon} aria-label={$t('timeline')}>
  {#each items as item, i (item.book.id)}
    <li>
      <span class="year">{items[i - 1]?.year === item.year ? '' : item.year}</span>
      <button
        data-book={item.book.id}
        aria-label="{item.book.title}, {formatDate(item.book.dateRead!, $language)}"
        onclick={() => onpick(item.book.id)}
      ><BookSpine book={item.book} /></button>
      <span class="knot" aria-hidden="true"></span>
      <span class="month" aria-hidden="true">{month(item.book.dateRead!)}</span>
      <span class="name" aria-hidden="true">{item.book.title}</span>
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
