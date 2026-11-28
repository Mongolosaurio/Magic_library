<!-- How far you are in a book: notes of a day and a page or chapter, newest first. -->
<script lang="ts">
  import { addProgress, finishOn, removeProgress } from '../data/books';
  import type { Book } from '../data/types';
  import { formatDate, today } from '../dates';
  import { language, t } from '../i18n';

  let { book }: { book: Book } = $props();

  const unit = $derived(book.unit ?? 'page');
  const notes = $derived(book.progress ?? []);
  // The newest note is the last one (they are kept in date order).
  const latest = $derived(notes.at(-1));
  const percent = $derived(
    latest && book.total ? Math.min(100, Math.round((latest.at / book.total) * 100)) : undefined,
  );

  let date = $state(today());
  let at = $state<number | null>(null);

  async function add(event: SubmitEvent) {
    event.preventDefault();
    if (typeof at !== 'number' || !date) return;
    await addProgress(book.id, { date, at: Math.trunc(at) });
    at = null;
  }
</script>

<section aria-labelledby="progress-title">
  <h3 id="progress-title">{$t('progress')}</h3>

  {#if latest && book.total && percent !== undefined}
    <div class="bar" role="img" aria-label={$t(`progressOf_${unit}`, { at: latest.at, total: book.total, percent })}>
      <span style:width="{percent}%"></span>
    </div>
    <p class="muted">{$t(`progressOf_${unit}`, { at: latest.at, total: book.total, percent })}</p>
    {#if latest.at >= book.total && !book.dateRead}
      <button onclick={() => finishOn(book.id, latest.date)}>
        {$t('markFinished', { date: formatDate(latest.date, $language) })}
      </button>
    {/if}
  {/if}

  <form onsubmit={add}>
    <label>{$t('progressDate')}<input type="date" bind:value={date} required /></label>
    <label>{$t(`progressAt_${unit}`)}<input type="number" bind:value={at} min="0" max="1000000" step="1" required /></label>
    <button class="primary">{$t('addProgress')}</button>
  </form>

  {#if notes.length}
    <ol>
      {#each notes.map((note, index) => ({ note, index })).reverse() as { note, index } (index)}
        <li>
          <span>{formatDate(note.date, $language)}</span>
          <strong>{$t(`short_${unit}`, { at: note.at })}</strong>
          <button
            class="remove"
            aria-label={$t('deleteProgress', { date: formatDate(note.date, $language) })}
            title={$t('deleteProgress', { date: formatDate(note.date, $language) })}
            onclick={() => removeProgress(book.id, index)}
          >×</button>
        </li>
      {/each}
    </ol>
  {:else}
    <p class="muted">{$t('noProgress')}</p>
  {/if}
</section>

<style>
  section { display: grid; gap: 8px; }
  h3 { margin: 0; font-size: 1rem; }
  p { margin: 0; }

  form {
    display: flex;
    flex-wrap: wrap;
    align-items: end;
    gap: 8px;
  }

  form label { flex: 1 1 120px; }

  .bar {
    height: 12px;
    border: 2px solid var(--wood-dark);
    background: color-mix(in srgb, var(--text) 12%, transparent);
  }

  .bar span {
    display: block;
    height: 100%;
    background: var(--accent);
  }

  ol {
    display: grid;
    gap: 2px;
    max-height: 168px;
    margin: 0;
    padding: 0;
    overflow-y: auto;
    list-style: none;
  }

  li {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 2px 4px;
  }

  li span { flex: 1; }
  .remove { min-width: 32px; padding: 2px 8px; }
</style>
