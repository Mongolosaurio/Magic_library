<!-- The doors open and the books are shown larger. -->
<script lang="ts">
  import { moveBook } from '../data/books';
  import { deleteVidriera, setCaseStyle } from '../data/containers';
  import { moveItem, setVidrieraWidth } from '../data/moves';
  import {
    CASE_FRAMES, CASE_GLASSES, CASE_TOPS, type Book, type CaseStyle, type LibraryData,
  } from '../data/types';
  import { t } from '../i18n';
  import { CASE_FRAME, CASE_HEIGHT, CASE_WIDTH } from '../layout/sizes';
  import { CASE_BASE, casePaint, topSize } from '../theme/case';
  import { bookcaseStyle } from '../theme/materials';
  import { activeTheme, themes } from '../theme/themes';
  import { close, confirmAction, notify, open, ui } from '../ui.svelte';
  import BookSpine from './BookSpine.svelte';
  import CaseArt from './CaseArt.svelte';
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
  /** Size of the cabinet on screen, to draw it at 2 screen pixels per pixel. */
  let wide = $state(0);
  let tall = $state(0);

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

  function restyle(choice: keyof CaseStyle, event: Event) {
    const { value } = event.currentTarget as HTMLSelectElement;
    void setCaseStyle(id, { [choice]: value || undefined } as CaseStyle);
  }

  async function remove() {
    if (!(await confirmAction($t('confirmDeleteVidriera', { name: vidriera?.name ?? '' })))) return;
    // Deleted first, then the window closes: a closed window can no longer tell which one.
    await deleteVidriera(id);
    close();
  }
</script>

{#if vidriera}
  <Modal title={vidriera.name} onclose={shut}>
    <div class="stack">
      <!-- The cabinet of the shelf, drawn around the enlarged books. -->
      <div
        class="cabinet"
        style={bookcaseStyle(bookcase)}
        style:--doors="{DOORS_MS}ms"
        style:padding="{topSize(vidriera.top) * 2}px {CASE_FRAME * 2}px {CASE_BASE * 2}px"
        bind:clientWidth={wide}
        bind:clientHeight={tall}
      >
        <CaseArt
          width={Math.max(CASE_WIDTH.min, Math.ceil(wide / 2))}
          height={Math.max(CASE_HEIGHT, Math.ceil(tall / 2))}
          top={vidriera.top}
          paint={casePaint(vidriera, bookcase, themes[$activeTheme])}
          doors={closing ? 'closing' : 'opening'}
        >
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
        </CaseArt>
      </div>
      {#if ui.editing}
        <label>
          {$t('caseWidth')}
          <input type="range" {...{ min: CASE_WIDTH.min, max: CASE_WIDTH.max }} step="4" value={vidriera.width} onchange={resize} />
        </label>
        <div class="looks">
          <label>
            {$t('caseFrame')}
            <select value={vidriera.frame ?? ''} onchange={(event) => restyle('frame', event)}>
              <option value="">{$t('frame_bookcase')}</option>
              {#each CASE_FRAMES as option}
                <option value={option}>{$t(`frame_${option}`)}</option>
              {/each}
            </select>
          </label>
          <label>
            {$t('caseTop')}
            <select value={vidriera.top ?? 'cornice'} onchange={(event) => restyle('top', event)}>
              {#each CASE_TOPS as option}
                <option value={option}>{$t(`top_${option}`)}</option>
              {/each}
            </select>
          </label>
          <label>
            {$t('caseGlass')}
            <select value={vidriera.glass ?? 'clear'} onchange={(event) => restyle('glass', event)}>
              {#each CASE_GLASSES as option}
                <option value={option}>{$t(`glass_${option}`)}</option>
              {/each}
            </select>
          </label>
        </div>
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
    flex: none;
    overflow: hidden;
  }

  /* In front of the back of the cabinet, standing on its floor. */
  .books {
    position: relative;
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: center;
    gap: 10px;
    min-height: 264px;
    padding: 16px 12px 4px;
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

  .books p { align-self: center; }

  .looks {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
    gap: 8px;
  }

  .out {
    min-height: 28px;
    padding: 2px 6px;
    font-size: 0.75rem;
  }
</style>
