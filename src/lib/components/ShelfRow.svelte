<script lang="ts">
  import { dragHandle } from 'svelte-dnd-action';
  import { createVidriera, deleteRow } from '../data/containers';
  import { DEFAULT_ROW_ID, type LibraryData, type Row } from '../data/types';
  import { draggable, dragging, heldHeight, preview } from '../drag/drag.svelte';
  import { fontFamily } from '../fonts/fonts';
  import { t } from '../i18n';
  import { ROW_HEIGHT, ROW_WIDTH } from '../layout/sizes';
  import { askName, confirmAction, notify, open, ui } from '../ui.svelte';
  import ShelfBook from './ShelfBook.svelte';
  import Vidriera from './Vidriera.svelte';

  let { data, row }: { data: LibraryData; row: Row } = $props();

  // Rows always fill the bookcase. The room decides how wide the bookcase is.
  let available = $state(ROW_WIDTH);
  const scale = $derived(available / ROW_WIDTH);

  const name = $derived(
    row.name || $t(row.id === DEFAULT_ROW_ID ? 'defaultRow' : 'untitledRow'),
  );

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

  async function remove() {
    if (!(await confirmAction($t('confirmDeleteRow', { name })))) return;
    if (await deleteRow(row.id)) notify('relocated');
  }
</script>

<div class="row">
  <div class="plank">
    <div class="space" bind:clientWidth={available}>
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
          <span class="empty">{$t(ui.editing ? 'emptyRow' : 'emptyVidriera')}</span>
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
            aria-describedby={ui.editing ? 'item-help' : undefined}
            use:draggable={{ kind: 'vidriera', id: vidriera.id, name: vidriera.name, width: vidriera.width, data, disabled: !ui.editing }}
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

  <!-- The front of the shelf, with the name plate of the row in its middle. -->
  <div class="board">
    {#if ui.editing}
      <span class="grip" use:dragHandle aria-label="{$t('dragRow')}: {name}" title={$t('dragRow')}>≡</span>
    {/if}
    <h3 style:font-family={fontFamily(row.nameFont)} style:color={row.nameColor}>{name}</h3>
    {#if ui.editing}
      <div class="actions">
        <button onclick={addVidriera}>+ {$t('addVidriera')}</button>
        <button onclick={() => open({ type: 'nameStyle', kind: 'row', id: row.id })}>{$t('nameAndStyle')}</button>
        {#if row.id !== DEFAULT_ROW_ID}
          <button onclick={remove}>{$t('delete')}</button>
        {/if}
      </div>
    {/if}
  </div>
</div>

<style>
  .row {
    /* Width of each side wall, and how far back the board reaches. */
    --wall: 22px;
    --board-depth: 16px;
    background: var(--back);
  }

  /* The back of the shelf: boards, darker in the corners and under the shelf above. */
  .plank {
    position: relative;
    padding: 0 var(--wall);
    background:
      linear-gradient(rgb(0 0 0 / 65%), transparent 38px),
      radial-gradient(ellipse at 50% 70%, rgb(255 214 140 / 9%), transparent 65%),
      linear-gradient(90deg, rgb(0 0 0 / 45%), transparent 12%, transparent 88%, rgb(0 0 0 / 45%)),
      repeating-linear-gradient(90deg, transparent 0 61px, rgb(0 0 0 / 28%) 61px 64px, rgb(255 255 255 / 4%) 64px 66px);
  }

  /* The front edge of the board. The name stays in the middle, tools at the sides. */
  .board {
    position: relative;
    z-index: 1;
    display: grid;
    /* Equal sides, wide enough for the grip, keep the plate in the middle. */
    grid-template-columns: minmax(36px, 1fr) minmax(0, auto) minmax(36px, 1fr);
    align-items: center;
    gap: 8px;
    min-height: 44px;
    padding: 6px 8px 8px;
    background: var(--wood) var(--wood-image, none) repeat;
    background-size: 64px;
    box-shadow:
      inset 0 3px 0 rgb(255 255 255 / 30%),
      inset 0 -5px 0 rgb(0 0 0 / 35%),
      0 6px 8px rgb(0 0 0 / 55%);
  }

  /* The name plate: a dark plaque with a metal rim and a rivet at each end. */
  h3 {
    grid-column: 2;
    min-width: min(180px, 100%);
    padding: 2px 22px;
    overflow-wrap: anywhere;
    background:
      linear-gradient(var(--accent) 0 0) 7px 50% / 4px 4px no-repeat,
      linear-gradient(var(--accent) 0 0) calc(100% - 7px) 50% / 4px 4px no-repeat,
      var(--back);
    box-shadow:
      0 0 0 2px color-mix(in srgb, var(--accent) 70%, black),
      0 0 0 4px rgb(0 0 0 / 55%);
    color: var(--accent);
    font-size: 1.05rem;
    text-align: center;
  }

  .grip {
    grid-area: 1 / 1;
    justify-self: start;
    padding: 0 10px;
    background: var(--panel);
    font-size: 1.4rem;
    touch-action: none;
    user-select: none;
  }

  .actions {
    grid-area: 1 / 3;
    justify-content: flex-end;
  }

  .actions button {
    min-height: 32px;
    font-size: 0.85rem;
  }

  /* On narrow screens the room is better used for books. */
  @media (max-width: 640px) {
    .row { --wall: 6px; }
  }

  /* On narrow screens the buttons go under the name. */
  @media (max-width: 800px) {
    .actions {
      grid-area: 2 / 1 / auto / -1;
      justify-content: center;
    }
  }

  /* Side walls of this shelf. Their lower edge runs along the side of the board,
     from the front corner to the back corner. */
  .plank::before,
  .plank::after {
    position: absolute;
    top: 0;
    bottom: 0;
    width: var(--wall);
    background: var(--wood) var(--wood-image, none) repeat;
    background-size: 64px;
    content: '';
    pointer-events: none;
  }

  .plank::before {
    left: 0;
    box-shadow: inset -14px 0 14px rgb(0 0 0 / 70%), inset 0 0 0 40px rgb(0 0 0 / 15%);
    clip-path: polygon(0 0, 100% 0, 100% calc(100% - var(--board-depth)), 0 100%);
  }

  .plank::after {
    right: 0;
    box-shadow: inset 14px 0 14px rgb(0 0 0 / 70%), inset 0 0 0 40px rgb(0 0 0 / 15%);
    clip-path: polygon(0 0, 100% 0, 100% 100%, 0 calc(100% - var(--board-depth)));
  }

  .fit {
    position: relative;
    max-width: 100%;
    margin: 0 auto;
  }

  /* The top of the board, seen in perspective behind the books. */
  .fit::before {
    position: absolute;
    right: calc(-1 * var(--wall));
    bottom: 0;
    left: calc(-1 * var(--wall));
    height: var(--board-depth);
    background: var(--wood-light) var(--wood-image, none) repeat;
    background-size: 64px;
    box-shadow: inset 0 0 0 40px rgb(255 255 255 / 8%), inset 0 5px 6px rgb(0 0 0 / 50%);
    clip-path: polygon(var(--wall) 0, calc(100% - var(--wall)) 0, 100% 100%, 0 100%);
    content: '';
  }

  .stage {
    position: relative;
    transform-origin: top left;
  }

  .item {
    position: absolute;
    bottom: 0;
    filter: drop-shadow(5px -1px 3px rgb(0 0 0 / 50%));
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
