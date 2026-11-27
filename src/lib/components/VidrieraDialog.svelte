<!-- The doors open and the books are shown larger. -->
<script lang="ts">
  import { moveBook } from '../data/books';
  import { deleteVidriera, renameContainer } from '../data/containers';
  import { moveItem, setVidrieraWidth } from '../data/moves';
  import type { Book, LibraryData } from '../data/types';
  import { t } from '../i18n';
  import { CASE_WIDTH } from '../layout/sizes';
  import { bookcaseStyle } from '../theme/materials';
  import { askName, close, confirmAction, notify, open, ui } from '../ui.svelte';
  import BookSpine from './BookSpine.svelte';
  import Modal from './Modal.svelte';

  let { data, id }: { data: LibraryData; id: string } = $props();

  const vidriera = $derived(data.vidrieras.find((item) => item.id === id));
  const books = $derived(data.books.filter((book) => book.vidrieraId === id));
  const bookcase = $derived.by(() => {
    const row = data.rows.find((item) => item.id === vidriera?.rowId);
    return data.bookcases.find((item) => item.id === row?.bookcaseId);
  });

  async function takeOut(book: Book) {
    if (!vidriera) return;
    const place = { rowId: vidriera.rowId, vidrieraId: '' };
    // Just to the right of the vidriera if possible, else wherever there is room.
    if (await moveItem('book', book.id, place, vidriera.x + vidriera.width)) return;
    if (await moveBook(book.id, place)) notify('relocated');
  }

  async function resize(event: Event & { currentTarget: HTMLInputElement }) {
    const input = event.currentTarget;
    if (await setVidrieraWidth(id, Number(input.value))) return;
    notify('noRoom');
    input.value = String(vidriera?.width);
  }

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
      <div class="cabinet" style={bookcaseStyle(bookcase)}>
        <div class="books">
          {#each books as book (book.id)}
            <div class="slot">
              <button
                class="book"
                style:width="{book.spineWidth * 1.4}px"
                style:height="{book.spineHeight * 1.4}px"
                aria-label={book.title}
                onclick={() => open({ type: 'bookDetail', bookId: book.id })}
              >
                <span class="larger"><BookSpine {book} /></span>
              </button>
              {#if ui.editing}
                <button class="out" onclick={() => takeOut(book)} aria-label="{$t('takeOut')}: {book.title}">
                  {$t('takeOut')}
                </button>
              {/if}
            </div>
          {:else}
            <p class="muted">{$t('emptyVidriera')}</p>
          {/each}
        </div>
        <div class="door left" aria-hidden="true"></div>
        <div class="door right" aria-hidden="true"></div>
      </div>
      {#if ui.editing}
        <label>
          {$t('caseWidth')}
          <input type="range" {...{ min: CASE_WIDTH.min, max: CASE_WIDTH.max }} step="4" value={vidriera.width} onchange={resize} />
        </label>
      {/if}
      <div class="actions">
        <button
          class="primary"
          onclick={() => vidriera && open({ type: 'bookForm', place: { rowId: vidriera.rowId, vidrieraId: id } })}
        >+ {$t('addBook')}</button>
        <button
          onclick={() => vidriera && open({ type: 'search', place: { rowId: vidriera.rowId, vidrieraId: id } })}
        >{$t('searchOnline')}</button>
        {#if ui.editing}
          <button onclick={() => open({ type: 'move', kind: 'vidriera', id })}>{$t('move')}</button>
          <button onclick={rename}>{$t('rename')}</button>
          <button onclick={remove}>{$t('delete')}</button>
        {/if}
      </div>
    </div>
  </Modal>
{/if}

<style>
  .cabinet {
    position: relative;
    border: 6px solid var(--frame, var(--wood-light));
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

  .slot {
    display: grid;
    justify-items: center;
    gap: 6px;
  }

  .book {
    position: relative;
    padding: 0;
    background: none;
    box-shadow: none;
  }

  /* Placed at the top corner so that, enlarged, it fills the button exactly. */
  .larger {
    position: absolute;
    top: 0;
    left: 0;
    transform: scale(1.4);
    transform-origin: top left;
  }

  .out {
    min-height: 28px;
    padding: 2px 6px;
    font-size: 0.75rem;
  }

  .door {
    position: absolute;
    top: 0;
    bottom: 0;
    width: 50%;
    border: 4px solid var(--frame, var(--wood-light));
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
