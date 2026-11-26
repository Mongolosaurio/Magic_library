<!-- The doors open and the books are shown larger. -->
<script lang="ts">
  import { deleteVidriera, renameContainer } from '../data/containers';
  import type { LibraryData } from '../data/types';
  import { t } from '../i18n';
  import { askName, close, confirmAction, open } from '../ui.svelte';
  import BookSpine from './BookSpine.svelte';
  import Modal from './Modal.svelte';

  let { data, id }: { data: LibraryData; id: string } = $props();

  const vidriera = $derived(data.vidrieras.find((item) => item.id === id));
  const books = $derived(data.books.filter((book) => book.vidrieraId === id));

  async function rename() {
    const name = await askName($t('rename'), vidriera?.name);
    if (name) await renameContainer('vidriera', id, name);
  }

  async function remove() {
    if (!(await confirmAction($t('confirmDeleteVidriera', { name: vidriera?.name ?? '' })))) return;
    close();
    await deleteVidriera(id);
  }
</script>

{#if vidriera}
  <Modal title={vidriera.name} onclose={close}>
    <div class="stack">
      <div class="cabinet">
        <div class="books">
          {#each books as book (book.id)}
            <button
              class="book"
              style:width="{book.spineWidth * 1.4}px"
              style:height="{book.spineHeight * 1.4}px"
              aria-label={book.title}
              onclick={() => open({ type: 'bookDetail', bookId: book.id })}
            >
              <span class="larger"><BookSpine {book} /></span>
            </button>
          {:else}
            <p class="muted">{$t('emptyVidriera')}</p>
          {/each}
        </div>
        <div class="door left" aria-hidden="true"></div>
        <div class="door right" aria-hidden="true"></div>
      </div>
      <div class="actions">
        <button
          class="primary"
          onclick={() => vidriera && open({ type: 'bookForm', place: { rowId: vidriera.rowId, vidrieraId: id } })}
        >+ {$t('addBook')}</button>
        <button
          onclick={() => vidriera && open({ type: 'search', place: { rowId: vidriera.rowId, vidrieraId: id } })}
        >{$t('searchOnline')}</button>
        <button onclick={() => open({ type: 'move', kind: 'vidriera', id })}>{$t('move')}</button>
        <button onclick={rename}>{$t('rename')}</button>
        <button onclick={remove}>{$t('delete')}</button>
      </div>
    </div>
  </Modal>
{/if}

<style>
  .cabinet {
    position: relative;
    border: 6px solid var(--wood-light);
    background: var(--back);
    perspective: 700px;
    overflow: hidden;
  }

  .books {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: center;
    gap: 10px;
    min-height: 220px;
    padding: 16px;
  }

  .book {
    padding: 0;
    background: none;
    box-shadow: none;
  }

  .larger {
    display: block;
    transform: scale(1.4);
    transform-origin: top left;
  }

  .door {
    position: absolute;
    top: 0;
    bottom: 0;
    width: 50%;
    border: 4px solid var(--wood-light);
    background: color-mix(in srgb, var(--glass) 35%, transparent);
    pointer-events: none;
    animation: swing 0.8s ease-in forwards;
  }

  .left { left: 0; transform-origin: left; --angle: -100deg; }
  .right { right: 0; transform-origin: right; --angle: 100deg; }

  @keyframes swing {
    to { transform: rotateY(var(--angle)); opacity: 0; visibility: hidden; }
  }

  @media (prefers-reduced-motion: reduce) {
    .door { display: none; }
  }
</style>
