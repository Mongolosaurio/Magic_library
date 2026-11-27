<!-- The doors open and the books are shown larger. -->
<script lang="ts">
  import { moveBook } from '../data/books';
  import { deleteVidriera } from '../data/containers';
  import { moveItem, setVidrieraWidth } from '../data/moves';
  import type { Book, LibraryData } from '../data/types';
  import { t } from '../i18n';
  import { CASE_WIDTH } from '../layout/sizes';
  import { bookcaseStyle } from '../theme/materials';
  import { close, confirmAction, notify, open, ui } from '../ui.svelte';
  import BookSpine from './BookSpine.svelte';
  import Modal from './Modal.svelte';

  let { data, id }: { data: LibraryData; id: string } = $props();

  const vidriera = $derived(data.vidrieras.find((item) => item.id === id));
  const books = $derived(data.books.filter((book) => book.vidrieraId === id));
  const bookcase = $derived.by(() => {
    const row = data.rows.find((item) => item.id === vidriera?.rowId);
    return data.bookcases.find((item) => item.id === row?.bookcaseId);
  });

  /** How long the doors take to move, in milliseconds. */
  const DOORS_MS = 450;
  let closing = $state(false);

  /** The doors close before the window does. */
  function shut() {
    if (closing) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return close();
    closing = true;
    const opened = ui.dialog;
    setTimeout(() => {
      // Unless something else was opened meanwhile.
      if (ui.dialog === opened) close();
    }, DOORS_MS);
  }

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

  async function remove() {
    if (!(await confirmAction($t('confirmDeleteVidriera', { name: vidriera?.name ?? '' })))) return;
    close();
    await deleteVidriera(id);
  }
</script>

{#if vidriera}
  <Modal title={vidriera.name} onclose={shut}>
    <div class="stack">
      <div class="cabinet" class:closing style={bookcaseStyle(bookcase)} style:--doors="{DOORS_MS}ms">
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
          <button onclick={() => open({ type: 'nameStyle', kind: 'vidriera', id })}>{$t('nameAndStyle')}</button>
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

  /* Two glass doors. They are hidden once open, so the books can be clicked. */
  .door {
    position: absolute;
    top: 0;
    bottom: 0;
    z-index: 1;
    width: 50%;
    visibility: hidden;
    border: 4px solid var(--frame, var(--wood-light));
    background:
      linear-gradient(115deg, transparent 30%, rgb(255 255 255 / 30%) 30% 42%, transparent 42%),
      color-mix(in srgb, var(--glass) 30%, transparent);
    pointer-events: none;
    animation: open-door var(--doors) ease-in-out 0.1s backwards;
  }

  /* A golden knob next to the middle. */
  .door::after {
    position: absolute;
    top: 50%;
    width: 8px;
    height: 8px;
    background: #f4c95d;
    box-shadow: 0 0 0 2px #7a5815;
    content: '';
  }

  .left { left: 0; transform-origin: left; --angle: -105deg; }
  .right { right: 0; transform-origin: right; --angle: 105deg; }
  .left::after { right: 6px; }
  .right::after { left: 6px; }

  .closing .door { animation: close-door var(--doors) ease-in-out forwards; }

  @keyframes open-door {
    from { visibility: visible; transform: rotateY(0deg); }
    99% { visibility: visible; }
    to { visibility: hidden; transform: rotateY(var(--angle)); }
  }

  @keyframes close-door {
    from { visibility: visible; transform: rotateY(var(--angle)); }
    to { visibility: visible; transform: rotateY(0deg); }
  }
</style>
