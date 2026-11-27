<script lang="ts">
  import { deleteBook } from '../data/books';
  import type { LibraryData } from '../data/types';
  import { language, t } from '../i18n';
  import { close, confirmAction, open, ui } from '../ui.svelte';
  import Cover from './Cover.svelte';
  import Modal from './Modal.svelte';

  let { data, bookId }: { data: LibraryData; bookId: string } = $props();

  const book = $derived(data.books.find((item) => item.id === bookId));

  function formatDate(value: string, locale: string): string {
    const date = new Date(`${value}T00:00:00`);
    return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString(locale, { dateStyle: 'long' });
  }

  async function remove() {
    if (!(await confirmAction($t('confirmDeleteBook', { name: book?.title ?? '' })))) return;
    close();
    await deleteBook(bookId);
  }
</script>

{#if book}
  <Modal title={book.title} onclose={close}>
    <div class="stack">
      <div class="pages">
        <div class="cover"><Cover {book} /></div>
        <dl>
          {#if book.author}<dt>{$t('author')}</dt><dd>{book.author}</dd>{/if}
          {#if book.year !== undefined}<dt>{$t('year')}</dt><dd>{book.year}</dd>{/if}
          {#if book.dateRead}<dt>{$t('dateRead')}</dt><dd>{formatDate(book.dateRead, $language)}</dd>{/if}
          <dt>{$t('rating')}</dt>
          <dd>
            {#if book.rating}
              <span class="stars" aria-label="{book.rating}/5">{'★'.repeat(book.rating)}{'☆'.repeat(5 - book.rating)}</span>
            {:else}
              {$t('noRating')}
            {/if}
          </dd>
          {#if book.notes}<dt>{$t('notes')}</dt><dd class="notes">{book.notes}</dd>{/if}
        </dl>
        <div class="flap" style:background={book.spineColor} style:border-color={book.accentColor} aria-hidden="true"></div>
      </div>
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
  </Modal>
{/if}

<style>
  .pages {
    position: relative;
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 16px;
    padding: 16px;
    overflow: hidden;
    background: #f1e4c3;
    color: #33230f;
    perspective: 900px;
  }

  dl { flex: 1; min-width: 200px; margin: 0; }
  dt { font-weight: 600; color: #7a5326; }
  dd { margin: 0 0 8px; overflow-wrap: anywhere; }
  .notes { white-space: pre-wrap; }
  .stars { color: #a4590b; font-size: 1.3rem; }

  /* The front cover turning open. */
  .flap {
    position: absolute;
    inset: 0;
    border: 10px double;
    transform-origin: left;
    pointer-events: none;
    animation: opening 0.9s ease-in forwards;
  }

  @keyframes opening {
    to { transform: rotateY(-105deg); visibility: hidden; }
  }

  @media (prefers-reduced-motion: reduce) {
    .flap { display: none; }
  }
</style>
