<script lang="ts">
  import { flip } from 'svelte/animate';
  import { dragHandleZone, type DndEvent } from 'svelte-dnd-action';
  import { createRow, deleteBookcase, renameContainer, reorderRows } from '../data/containers';
  import { DEFAULT_BOOKCASE_ID, type Bookcase, type LibraryData, type Row } from '../data/types';
  import { FLIP_MS } from '../dnd';
  import { t } from '../i18n';
  import { artUrl } from '../paint/art';
  import { askName, confirmAction, notify, open, showBookcase } from '../ui.svelte';
  import ShelfRow from './ShelfRow.svelte';

  let { data, bookcase }: { data: LibraryData; bookcase: Bookcase } = $props();

  type RowTab = { id: string; row: Row };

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

  async function rename() {
    const newName = await askName($t('rename'), name);
    if (newName) await renameContainer('bookcase', bookcase.id, newName);
  }

  async function remove() {
    if (!(await confirmAction($t('confirmDeleteBookcase', { name })))) return;
    if (await deleteBookcase(bookcase.id)) notify('relocated');
    showBookcase(DEFAULT_BOOKCASE_ID);
  }
</script>

<section
  aria-label={name}
  style:--wood-image={bookcase.woodArt ? artUrl(bookcase.woodArt) : 'none'}
>
  <div class="crown">
    <h2>{name}</h2>
    <div class="actions">
      <button onclick={addRow}>+ {$t('addRow')}</button>
      <button onclick={rename}>{$t('rename')}</button>
      <button onclick={() => open({ type: 'appearance', bookcaseId: bookcase.id })}>{$t('appearance')}</button>
      {#if bookcase.id !== DEFAULT_BOOKCASE_ID}
        <button onclick={remove}>{$t('delete')}</button>
      {/if}
    </div>
  </div>

  <div
    class="rows"
    use:dragHandleZone={{ items: rows, type: 'rows', flipDurationMs: FLIP_MS }}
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
    padding: 0 10px 10px;
    border-radius: 4px;
    background: var(--wood) var(--wood-image) repeat;
    background-size: 64px;
    box-shadow:
      0 0 0 4px var(--wood-dark),
      0 12px 0 4px #0006;
  }

  .crown {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 14px 2px 10px;
  }

  h2 {
    overflow-wrap: anywhere;
    color: #fff;
    text-shadow: 2px 2px 0 #000;
  }

  .rows {
    min-height: 80px;
    background: var(--back);
    box-shadow: 0 0 0 4px var(--wood-dark);
  }
</style>
