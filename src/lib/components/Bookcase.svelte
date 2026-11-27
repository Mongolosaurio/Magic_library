<script lang="ts">
  import { flip } from 'svelte/animate';
  import { dragHandleZone, type DndEvent } from 'svelte-dnd-action';
  import { createRow, deleteBookcase, reorderRows } from '../data/containers';
  import { DEFAULT_BOOKCASE_ID, type Bookcase, type LibraryData, type Row } from '../data/types';
  import { FLIP_MS } from '../dnd';
  import { fontFamily } from '../fonts/fonts';
  import { rowWithRoom } from '../layout/move';
  import { t } from '../i18n';
  import { bookcaseStyle } from '../theme/materials';
  import { crestArt, sprite } from '../theme/pixel';
  import { askName, confirmAction, notify, open, showBookcase, ui } from '../ui.svelte';
  import ShelfRow from './ShelfRow.svelte';

  let { data, bookcase }: { data: LibraryData; bookcase: Bookcase } = $props();

  type RowTab = { id: string; row: Row };

  const crest = sprite(crestArt, { x: '#000' });

  const name = $derived(bookcase.name || $t('defaultBookcase'));
  let rows = $derived<RowTab[]>(
    data.rows.filter((row) => row.bookcaseId === bookcase.id).map((row) => ({ id: row.id, row })),
  );

  function consider(event: CustomEvent<DndEvent<RowTab>>) {
    rows = event.detail.items;
  }

  async function finalize(event: CustomEvent<DndEvent<RowTab>>) {
    rows = event.detail.items;
    await reorderRows(rows.map((item) => item.id));
  }

  async function addRow() {
    const rowName = await askName($t('addRow'));
    if (rowName) await createRow(bookcase.id, rowName);
  }

  /** Opens the form or the search, aimed at the first row with room. */
  async function addBook(type: 'bookForm' | 'search') {
    const own = data.rows.filter((row) => row.bookcaseId === bookcase.id);
    const rowId = rowWithRoom(data, own) ?? own.at(-1)?.id ?? (await createRow(bookcase.id, ''));
    open({ type, place: { rowId, vidrieraId: '' } });
  }

  async function remove() {
    if (!(await confirmAction($t('confirmDeleteBookcase', { name })))) return;
    if (await deleteBookcase(bookcase.id)) notify('relocated');
    showBookcase(DEFAULT_BOOKCASE_ID);
  }
</script>

<section aria-label={name} style="{bookcaseStyle(bookcase)}; --crest: {crest}">
  <div class="crown">
    <h2
      class="plate-{bookcase.plate ?? 'plain'}"
      style:font-family={fontFamily(bookcase.nameFont)}
      style:color={bookcase.nameColor}
    >{name}</h2>
    <div class="actions">
      <button class="primary" onclick={() => addBook('bookForm')}>+ {$t('addBook')}</button>
      <button onclick={() => addBook('search')}>{$t('searchOnline')}</button>
      {#if ui.editing}
        <button onclick={addRow}>+ {$t('addRow')}</button>
        <button onclick={() => open({ type: 'nameStyle', kind: 'bookcase', id: bookcase.id })}>{$t('nameAndStyle')}</button>
        <button onclick={() => open({ type: 'appearance', bookcaseId: bookcase.id })}>{$t('appearance')}</button>
        {#if bookcase.id !== DEFAULT_BOOKCASE_ID}
          <button onclick={remove}>{$t('delete')}</button>
        {/if}
      {/if}
    </div>
  </div>

  <div
    class="rows"
    use:dragHandleZone={{
      items: rows,
      type: 'rows',
      flipDurationMs: FLIP_MS,
      dragDisabled: !ui.editing,
    }}
    onconsider={consider}
    onfinalize={finalize}
  >
    {#each rows as item (item.id)}
      <div animate:flip={{ duration: FLIP_MS }}>
        <ShelfRow {data} row={item.row} />
      </div>
    {/each}
  </div>
</section>

<style>
  /* The frame is the background of the section, around the dark inside. */
  section {
    position: relative;
    margin-top: 18px;
    padding: 0 14px 14px;
    border-radius: 4px;
    background: var(--wood) var(--wood-image, none) repeat;
    background-size: 64px;
    box-shadow:
      inset 3px 3px 0 rgb(255 255 255 / 18%),
      inset -3px -3px 0 rgb(0 0 0 / 35%),
      0 0 0 4px var(--wood-dark),
      0 12px 0 4px #0006;
  }

  /* Carved crest along the top. */
  section::before {
    position: absolute;
    right: -4px;
    bottom: 100%;
    left: -4px;
    height: 14px;
    background: var(--wood-light) var(--wood-image, none) repeat;
    background-size: 64px;
    box-shadow: inset 0 0 0 40px rgb(255 255 255 / 12%);
    -webkit-mask: var(--crest) bottom center / 64px 14px repeat-x;
    mask: var(--crest) bottom center / 64px 14px repeat-x;
    content: '';
  }

  /* Golden studs in the lower corners. */
  section::after {
    position: absolute;
    right: 3px;
    bottom: 3px;
    left: 3px;
    height: 8px;
    background:
      linear-gradient(#f4c95d, #8a641a) left / 8px 8px no-repeat,
      linear-gradient(#f4c95d, #8a641a) right / 8px 8px no-repeat;
    content: '';
    pointer-events: none;
  }

  .crown {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 14px 2px 10px;
  }

  h2 { overflow-wrap: anywhere; }

  .rows {
    position: relative;
    min-height: 80px;
    padding: 0 22px;
    background: var(--back);
    box-shadow:
      0 0 0 4px var(--wood-dark),
      0 0 0 7px rgb(255 255 255 / 14%);
  }

  /* Side walls of the inside, slanting towards the back. */
  .rows::before,
  .rows::after {
    position: absolute;
    top: 0;
    bottom: 0;
    width: 22px;
    background: var(--wood) var(--wood-image, none) repeat;
    background-size: 64px;
    content: '';
    pointer-events: none;
  }

  .rows::before {
    left: 0;
    box-shadow: inset -14px 0 14px rgb(0 0 0 / 70%), inset 0 0 0 40px rgb(0 0 0 / 15%);
    clip-path: polygon(0 0, 100% 14px, 100% calc(100% - 14px), 0 100%);
  }

  .rows::after {
    right: 0;
    box-shadow: inset 14px 0 14px rgb(0 0 0 / 70%), inset 0 0 0 40px rgb(0 0 0 / 15%);
    clip-path: polygon(0 14px, 100% 0, 100% 100%, 0 calc(100% - 14px));
  }

  /* On narrow screens the room is better used for books. */
  @media (max-width: 640px) {
    .rows { padding: 0 6px; }
    .rows::before, .rows::after { width: 6px; }
  }
</style>
