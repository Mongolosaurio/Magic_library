<script lang="ts">
  import { deleteBook } from '../data/books';
  import type { LibraryData } from '../data/types';
  import { formatDate } from '../dates';
  import { language, t } from '../i18n';
  import { close, confirmAction, open, ui, type Dialog } from '../ui.svelte';
  import Cover from './Cover.svelte';
  import Modal from './Modal.svelte';
  import ProgressNotes from './ProgressNotes.svelte';

  /** `back` is the window to return to when this one closes, if any. */
  let { data, bookId, back }: { data: LibraryData; bookId: string; back?: Dialog } = $props();

  const book = $derived(data.books.find((item) => item.id === bookId));

  function leave() {
    if (back) open(back);
    else close();
  }

  async function remove() {
    if (!(await confirmAction($t('confirmDeleteBook', { name: book?.title ?? '' })))) return;
    // Deleted first, then the window closes: a closed window can no longer tell which book.
    await deleteBook(bookId);
    leave();
  }
</script>

{#if book}
  <Modal title={book.title} onclose={leave} size="large">
    <div class="layout">
      <div class="pages">
        <div class="cover"><Cover {book} /></div>
        <!-- The front cover opens and a few pages turn after it. -->
        {#each [3, 2, 1] as page}
          <div class="turning leaf" style:--order={page} aria-hidden="true"></div>
        {/each}
        <div class="turning flap" style:background={book.spineColor} style:border-color={book.accentColor} aria-hidden="true"></div>
      </div>
      <div class="stack side">
        <dl class="facts">
          {#if book.author}<div><dt>{$t('author')}</dt><dd>{book.author}</dd></div>{/if}
          {#if book.format && book.format !== 'book'}<div><dt>{$t('format')}</dt><dd>{$t(`format_${book.format}`)}</dd></div>{/if}
          {#if book.year !== undefined}<div><dt>{$t('year')}</dt><dd>{book.year}</dd></div>{/if}
          {#if book.dateRead}<div><dt>{$t('dateRead')}</dt><dd>{formatDate(book.dateRead, $language)}</dd></div>{/if}
          <div>
            <dt>{$t('rating')}</dt>
            <dd>
              {#if book.rating}
                <span class="stars" role="img" aria-label="{book.rating}/5">{'★'.repeat(book.rating)}{'☆'.repeat(5 - book.rating)}</span>
              {:else}
                {$t('noRating')}
              {/if}
            </dd>
          </div>
          {#if book.notes}<div class="wide"><dt>{$t('notes')}</dt><dd class="notes">{book.notes}</dd></div>{/if}
        </dl>
        <div class="progress"><ProgressNotes {book} /></div>
        <div class="actions">
          {#if ui.editing}
            <button class="primary" onclick={() => open({ type: 'bookForm', bookId })}>{$t('edit')}</button>
            <button onclick={() => open({ type: 'move', kind: 'book', id: bookId })}>{$t('move')}</button>
            <button onclick={remove}>{$t('delete')}</button>
          {:else}
            <button onclick={() => (ui.editing = true)}>{$t('turnOnEditing')}</button>
          {/if}
        </div>
      </div>
    </div>
  </Modal>
{/if}

<style>
  .layout {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    gap: 20px;
    align-items: start;
  }

  .pages {
    --cover-width: min(320px, 32vw);
    position: relative;
    display: flex;
    justify-content: center;
    padding: 16px;
    overflow: hidden;
    background: #f1e4c3;
    color: #33230f;
    perspective: 900px;
  }

  .side { grid-template-columns: minmax(0, 1fr); align-content: start; }

  /* Short details sit side by side, to leave room for the progress below. */
  .facts {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(170px, 100%), 1fr));
    gap: 12px 20px;
    margin: 0;
    font-size: 1.1rem;
  }

  .wide { grid-column: 1 / -1; }
  .progress { padding-top: 12px; border-top: 4px solid var(--wood); }

  dt { color: var(--muted); font-size: 0.9rem; }
  dd { margin: 0; overflow-wrap: anywhere; }
  /* Long notes scroll on their own, so the progress stays in view. */
  .notes { max-height: 180px; overflow-y: auto; white-space: pre-wrap; }
  .stars { color: var(--accent); font-size: 1.4rem; }

  @media (max-width: 640px) {
    .layout { grid-template-columns: minmax(0, 1fr); gap: 12px; }
    .pages { --cover-width: 160px; }
    .facts { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }

  /*
   * Sheets hinged on the left, lying over the page until they turn away. They are
   * only visible while moving, so with reduced motion they never show.
   */
  .turning {
    position: absolute;
    inset: 0;
    visibility: hidden;
    transform-origin: left;
    pointer-events: none;
  }

  .flap {
    border: 10px double;
    animation: turn 0.8s cubic-bezier(0.5, 0, 0.6, 1) both;
  }

  .leaf {
    background:
      repeating-linear-gradient(transparent 0 13px, rgb(120 85 40 / 22%) 13px 15px) 24px 24px / calc(100% - 48px) calc(100% - 48px) no-repeat,
      linear-gradient(90deg, #c9b183, #f5e9c8 12%, #efe0b8);
    box-shadow: 6px 0 10px rgb(0 0 0 / 25%);
    animation: turn 0.7s cubic-bezier(0.5, 0, 0.6, 1) both;
    animation-delay: calc(var(--order) * 0.16s + 0.15s);
  }

  .cover { animation: appear 0.5s ease-out 0.55s both; }

  @keyframes turn {
    from { visibility: visible; transform: rotateY(0deg); }
    99% { visibility: visible; }
    to { visibility: hidden; transform: rotateY(-115deg); filter: brightness(0.7); }
  }

  @keyframes appear {
    from { opacity: 0; transform: translateX(12px); }
  }
</style>
