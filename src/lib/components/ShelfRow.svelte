<script lang="ts">
  import { flip } from 'svelte/animate';
  import { dndzone, dragHandle, type DndEvent } from 'svelte-dnd-action';
  import { arrangeRow, createVidriera, deleteRow, renameContainer } from '../data/containers';
  import { DEFAULT_ROW_ID, type LibraryData, type Row } from '../data/types';
  import { FLIP_MS, rowItems, TOUCH_DELAY_MS, trackDrag, type Item } from '../dnd';
  import { t } from '../i18n';
  import { askName, confirmAction, open, ui } from '../ui.svelte';
  import BookSpine from './BookSpine.svelte';
  import Vidriera from './Vidriera.svelte';

  let { data, row }: { data: LibraryData; row: Row } = $props();

  const name = $derived(
    row.name || $t(row.id === DEFAULT_ROW_ID ? 'defaultRow' : 'untitledRow'),
  );
  let items = $derived(rowItems(data, row.id));
  const place = $derived({ rowId: row.id, vidrieraId: '' });

  function consider(event: CustomEvent<DndEvent<Item>>) {
    items = event.detail.items;
    trackDrag(event);
  }

  async function finalize(event: CustomEvent<DndEvent<Item>>) {
    items = event.detail.items;
    ui.draggingVidriera = false;
    await arrangeRow(row.id, items.map(({ kind, id }) => ({ kind, id })));
  }

  async function addVidriera() {
    const vidrieraName = await askName($t('addVidriera'));
    if (vidrieraName) await createVidriera(row.id, vidrieraName);
  }

  async function rename() {
    const newName = await askName($t('rename'), name);
    if (newName) await renameContainer('row', row.id, newName);
  }

  async function remove() {
    if (await confirmAction($t('confirmDeleteRow', { name }))) await deleteRow(row.id);
  }
</script>

<div class="row">
  <div class="heading">
    <span class="grip" use:dragHandle aria-label="{$t('dragRow')}: {name}" title={$t('dragRow')}>≡</span>
    <h3>{name}</h3>
    <div class="actions">
      <button onclick={() => open({ type: 'bookForm', place })}>+ {$t('addBook')}</button>
      <button onclick={() => open({ type: 'search', place })}>{$t('searchOnline')}</button>
      <button onclick={addVidriera}>+ {$t('addVidriera')}</button>
      <button onclick={rename}>{$t('rename')}</button>
      {#if row.id !== DEFAULT_ROW_ID}
        <button onclick={remove}>{$t('delete')}</button>
      {/if}
    </div>
  </div>

  <div class="plank">
    {#if items.length === 0}
      <span class="empty">{$t('emptyRow')}</span>
    {/if}
    <div
      class="items"
      aria-label={name}
      use:dndzone={{
        items,
        type: 'items',
        flipDurationMs: FLIP_MS,
        delayTouchStart: TOUCH_DELAY_MS,
        useCursorForDetection: true,
        dropTargetStyle: { outline: '3px dashed var(--accent)', outlineOffset: '-3px' },
      }}
      onconsider={consider}
      onfinalize={finalize}
    >
      {#each items as item (item.id)}
        <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
        <div
          class="item"
          aria-label={item.kind === 'book' ? item.book.title : item.vidriera.name}
          animate:flip={{ duration: FLIP_MS }}
          onclick={() =>
            open(
              item.kind === 'book'
                ? { type: 'bookDetail', bookId: item.id }
                : { type: 'vidriera', id: item.id },
            )}
          onkeydown={(event) => {
            if (event.key !== 'Enter' || event.target !== event.currentTarget) return;
            // Otherwise the same key press would also press a button in the dialog.
            event.preventDefault();
            event.currentTarget.click();
          }}
        >
          {#if item.kind === 'book'}
            <BookSpine book={item.book} />
          {:else}
            <Vidriera {data} vidriera={item.vidriera} />
          {/if}
        </div>
      {/each}
    </div>
  </div>
</div>

<style>
  .row { background: var(--back); }

  .heading {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    padding: 8px 12px;
  }

  h3 {
    flex: 1;
    min-width: 8ch;
    overflow-wrap: anywhere;
    color: var(--accent);
  }

  .heading button {
    min-height: 32px;
    font-size: 0.85rem;
  }

  .grip {
    padding: 2px 10px;
    font-size: 1.4rem;
    touch-action: none;
    user-select: none;
  }

  .plank {
    position: relative;
    border-bottom: 14px solid var(--wood-light);
    box-shadow: 0 6px 0 var(--wood-dark);
    margin-bottom: 6px;
  }

  .items {
    display: flex;
    align-items: flex-end;
    gap: 6px;
    min-height: 172px;
    padding: 8px 12px 0;
    overflow-x: auto;
  }

  .item { flex: none; }

  .empty {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    color: #cbb9a8;
    pointer-events: none;
  }
</style>
