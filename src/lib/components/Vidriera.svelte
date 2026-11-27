<!-- A glass-door section standing on a row. -->
<script lang="ts">
  import type { LibraryData, Vidriera } from '../data/types';
  import { dragging, heldHeight, preview } from '../drag/drag.svelte';
  import { fontFamily } from '../fonts/fonts';
  import { t } from '../i18n';
  import { CASE_FRAME, insideWidth } from '../layout/sizes';
  import { CASE_BASE, caseHeight, casePaint, topSize } from '../theme/case';
  import { bookcaseStyle } from '../theme/materials';
  import { activeTheme, themes } from '../theme/themes';
  import CaseArt from './CaseArt.svelte';
  import ShelfBook from './ShelfBook.svelte';

  let { data, vidriera }: { data: LibraryData; vidriera: Vidriera } = $props();

  const shown = $derived(preview(data));
  const held = $derived(dragging()?.id);
  const landing = $derived.by(() => {
    const current = dragging();
    const target = current?.target;
    if (!current || target?.place.vidrieraId !== vidriera.id || !target.changes) return;
    return { x: target.changes.books.get(current.id)!.x!, width: current.width };
  });
  /** A book is held over it: the doors open. */
  const receiving = $derived(dragging()?.target?.place.vidrieraId === vidriera.id);
  const noRoom = $derived(receiving && !dragging()?.target?.changes);

  const books = $derived([
    ...shown.books.filter((book) => book.vidrieraId === vidriera.id && book.id !== held),
    // The dragged book stays (invisible) where it was.
    ...data.books.filter((book) => book.vidrieraId === vidriera.id && book.id === held),
  ]);

  const bookcase = $derived.by(() => {
    const row = data.rows.find((item) => item.id === vidriera.rowId);
    return data.bookcases.find((item) => item.id === row?.bookcaseId);
  });
  const paint = $derived(casePaint(vidriera, bookcase, themes[$activeTheme]));
  const height = $derived(caseHeight(vidriera.top));
</script>

<div
  class="vidriera"
  class:receiving
  class:no-room={noRoom}
  style={bookcaseStyle(bookcase)}
  style:width="{vidriera.width}px"
  style:height="{height}px"
>
  <CaseArt width={vidriera.width} {height} top={vidriera.top} {paint}>
    <div
      class="books"
      style:left="{CASE_FRAME}px"
      style:width="{insideWidth(vidriera.width)}px"
      style:top="{topSize(vidriera.top)}px"
      style:bottom="{CASE_BASE}px"
    >
      {#each books as book (book.id)}
        <ShelfBook {data} {book} held={book.id === held} />
      {/each}
      {#if landing}
        <div class="landing" style:left="{landing.x}px" style:width="{landing.width}px" style:height="{heldHeight()}px"></div>
      {/if}
      {#if books.length === 0 && !landing}
        <span class="empty">{$t('emptyVidriera')}</span>
      {/if}
    </div>
  </CaseArt>
  <div class="base" style:height="{CASE_BASE - 2}px">
    <span class="name-plate" style:font-family={fontFamily(vidriera.nameFont)} style:color={vidriera.nameColor}>
      {vidriera.name}
    </span>
  </div>
</div>

<style>
  .vidriera {
    position: relative;
    cursor: pointer;
    user-select: none;
    -webkit-user-select: none;
    transition: width 0.15s;
  }

  .receiving { outline: 3px solid var(--accent); }
  .no-room { outline-color: #ff6b6b; }

  .books { position: absolute; }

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
    font-size: 12px;
    color: #fff9;
    text-align: center;
    pointer-events: none;
  }

  /* The name on its plate, in the middle of the base. */
  .base {
    position: absolute;
    right: 9px;
    bottom: 2px;
    left: 9px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .name-plate {
    --rim: 1px;
    --rivet: 2px;
    --rivet-gap: 3px;
    max-width: 100%;
    padding: 0 9px;
    overflow: hidden;
    font-size: 10px;
    line-height: 12px;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  .vidriera :global(.doors) { opacity: 0.9; }
  .vidriera:hover :global(.doors) { opacity: 0.65; }
  .vidriera.receiving :global(.doors) { opacity: 0.12; }
</style>
