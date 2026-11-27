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

  /** Largest enlargement on wide screens. */
  const MAX_SCALE = 2;

  let available = $state(ROW_WIDTH);
  let screenHeight = $state(900);
  // On low screens rows grow less, so that about two of them stay in view.
  const tallest = $derived(Math.max(1.25, (screenHeight * 0.33) / ROW_HEIGHT));
  const scale = $derived(Math.min(available / ROW_WIDTH, MAX_SCALE, tallest));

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

<svelte:window bind:innerHeight={screenHeight} />

<div class="row">
  <div class="heading">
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

  /* The back of the shelf: boards, darker in the corners and under the shelf above. */
  .plank {
    position: relative;
    padding-bottom: 14px;
    background:
      linear-gradient(rgb(0 0 0 / 65%), transparent 38px),
      radial-gradient(ellipse at 50% 70%, rgb(255 214 140 / 9%), transparent 65%),
      linear-gradient(90deg, rgb(0 0 0 / 45%), transparent 12%, transparent 88%, rgb(0 0 0 / 45%)),
      repeating-linear-gradient(90deg, transparent 0 61px, rgb(0 0 0 / 28%) 61px 64px, rgb(255 255 255 / 4%) 64px 66px);
  }

  /* Brackets holding the board. */
  .plank::before {
    position: absolute;
    right: 28px;
    bottom: 0;
    left: 28px;
    height: 14px;
    background:
      linear-gradient(to bottom right, var(--wood) 50%, transparent 50%) left / 20px 14px no-repeat,
      linear-gradient(to bottom left, var(--wood) 50%, transparent 50%) right / 20px 14px no-repeat;
    content: '';
  }

  /* The front edge of the board. */
  .plank::after {
    position: relative;
    display: block;
    height: 18px;
    background: var(--wood) var(--wood-image, none) repeat;
    background-size: 64px;
    box-shadow:
      inset 0 3px 0 rgb(255 255 255 / 30%),
      inset 0 -5px 0 rgb(0 0 0 / 35%),
      0 6px 8px rgb(0 0 0 / 55%);
    content: '';
  }

  .fit {
    position: relative;
    max-width: 100%;
    margin: 0 auto;
  }

  /* The top of the board, seen in perspective behind the books. */
  .fit::before {
    position: absolute;
    right: -10px;
    bottom: 0;
    left: -10px;
    height: 16px;
    background: var(--wood-light) var(--wood-image, none) repeat;
    background-size: 64px;
    box-shadow: inset 0 0 0 40px rgb(255 255 255 / 8%), inset 0 5px 6px rgb(0 0 0 / 50%);
    clip-path: polygon(14px 0, calc(100% - 14px) 0, 100% 100%, 0 100%);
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
