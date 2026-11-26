<script lang="ts">
  import { dragHandle } from 'svelte-dnd-action';
  import { createVidriera, deleteRow, renameContainer } from '../data/containers';
  import { DEFAULT_ROW_ID, type LibraryData, type Row } from '../data/types';
  import { draggable, dragging, heldHeight, preview } from '../drag/drag.svelte';
  import { t } from '../i18n';
  import { ROW_HEIGHT, ROW_WIDTH } from '../layout/sizes';
  import { askName, confirmAction, notify, open } from '../ui.svelte';
  import ShelfBook from './ShelfBook.svelte';
  import Vidriera from './Vidriera.svelte';

  let { data, row }: { data: LibraryData; row: Row } = $props();

  /** Largest enlargement on wide screens. */
  const MAX_SCALE = 1.5;

  let available = $state(ROW_WIDTH);
  const scale = $derived(Math.min(available / ROW_WIDTH, MAX_SCALE));

  const name = $derived(
    row.name || $t(row.id === DEFAULT_ROW_ID ? 'defaultRow' : 'untitledRow'),
  );
  const place = $derived({ rowId: row.id, vidrieraId: '' });

  // While dragging, everything else is drawn where it would end up.
  const shown = $derived(preview(data));
  const held = $derived(dragging()?.id);
  const landing = $derived.by(() => {
    const current = dragging();
    const target = current?.target;
    if (!current || !target?.changes) return;
    if (target.place.rowId !== row.id || target.place.vidrieraId) return;
    const x = target.changes[current.kind === 'book' ? 'books' : 'vidrieras'].get(current.id)!.x!;
    return { x, width: current.width };
  });

  // The thing being dragged stays (invisible) where it was, so the browser keeps
  // sending it the finger movements.
  function here<T extends { id: string; rowId: string }>(now: T[], before: T[]): T[] {
    return [
      ...now.filter((item) => item.rowId === row.id && item.id !== held),
      ...before.filter((item) => item.rowId === row.id && item.id === held),
    ];
  }
  const vidrieras = $derived(here(shown.vidrieras, data.vidrieras));
  const books = $derived(
    here(
      shown.books.filter((book) => !book.vidrieraId || book.id === held),
      data.books.filter((book) => !book.vidrieraId),
    ),
  );

  async function addVidriera() {
    const vidrieraName = await askName($t('addVidriera'));
    if (vidrieraName && (await createVidriera(row.id, vidrieraName)).relocated) notify('relocated');
  }

  async function rename() {
    const newName = await askName($t('rename'), name);
    if (newName) await renameContainer('row', row.id, newName);
  }

  async function remove() {
    if (!(await confirmAction($t('confirmDeleteRow', { name })))) return;
    if (await deleteRow(row.id)) notify('relocated');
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

  <div class="plank" bind:clientWidth={available}>
    <div class="fit" style:width="{ROW_WIDTH * scale}px" style:height="{ROW_HEIGHT * scale}px">
      <div
        class="stage"
        data-row={row.id}
        role="group"
        aria-label={name}
        style:width="{ROW_WIDTH}px"
        style:height="{ROW_HEIGHT}px"
        style:transform="scale({scale})"
      >
        {#if books.length === 0 && vidrieras.length === 0 && !landing}
          <span class="empty">{$t('emptyRow')}</span>
        {/if}
        {#each vidrieras as vidriera (vidriera.id)}
          <div
            class="item"
            class:held={vidriera.id === held}
            style:left="{vidriera.x}px"
            data-item={vidriera.id}
            role="button"
            tabindex="0"
            aria-label={vidriera.name}
            aria-describedby="item-help"
            use:draggable={{ kind: 'vidriera', id: vidriera.id, name: vidriera.name, width: vidriera.width, data }}
            onclick={() => open({ type: 'vidriera', id: vidriera.id })}
            onkeydown={() => {}}
          >
            <Vidriera {data} {vidriera} />
          </div>
        {/each}
        {#each books as book (book.id)}
          <ShelfBook {data} {book} held={book.id === held} />
        {/each}
        {#if landing}
          <div class="landing" style:left="{landing.x}px" style:width="{landing.width}px" style:height="{heldHeight()}px"></div>
        {/if}
      </div>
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
    margin: 0 6px;
    padding-bottom: 12px;
    background: linear-gradient(rgb(0 0 0 / 45%), transparent 22px);
  }

  /* Brackets holding the board. */
  .plank::before {
    position: absolute;
    right: 18px;
    bottom: 0;
    left: 18px;
    height: 12px;
    background:
      linear-gradient(to bottom right, var(--wood) 50%, transparent 50%) left / 16px 12px no-repeat,
      linear-gradient(to bottom left, var(--wood) 50%, transparent 50%) right / 16px 12px no-repeat;
    content: '';
  }

  /* The board the books stand on. */
  .plank::after {
    display: block;
    height: 14px;
    background: var(--wood-light) var(--wood-image, none) repeat;
    background-size: 64px;
    box-shadow:
      inset 0 3px 0 rgb(255 255 255 / 35%),
      inset 0 0 0 20px rgb(255 255 255 / 10%),
      0 4px 0 var(--wood-dark);
    content: '';
  }

  .fit {
    max-width: 100%;
    margin: 0 auto;
  }

  .stage {
    position: relative;
    transform-origin: top left;
  }

  .item {
    position: absolute;
    bottom: 0;
    transition: left 0.15s;
  }

  .held { opacity: 0; }

  /* Where the thing will land. */
  .landing {
    position: absolute;
    bottom: 0;
    border: 3px dashed var(--accent);
    background: color-mix(in srgb, var(--accent) 25%, transparent);
    pointer-events: none;
  }

  .empty {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    color: #cbb9a8;
    pointer-events: none;
  }
</style>
