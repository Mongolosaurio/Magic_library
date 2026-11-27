<!-- A glass-door section standing on a row. -->
<script lang="ts">
  import type { LibraryData, Vidriera } from '../data/types';
  import { dragging, heldHeight, preview } from '../drag/drag.svelte';
  import { fontFamily } from '../fonts/fonts';
  import { t } from '../i18n';
  import { CASE_FRAME, CASE_HEIGHT, insideWidth } from '../layout/sizes';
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
</script>

<div
  class="vidriera"
  class:receiving
  class:no-room={noRoom}
  style:width="{vidriera.width}px"
  style:height="{CASE_HEIGHT}px"
>
  <div class="plate" style:font-family={fontFamily(vidriera.nameFont)} style:color={vidriera.nameColor}>
    {vidriera.name}
  </div>
  <div class="case">
    <div class="books" style:left="{CASE_FRAME - 5}px" style:width="{insideWidth(vidriera.width)}px">
      {#each books as book (book.id)}
        <ShelfBook {data} {book} held={book.id === held} />
      {/each}
      {#if landing}
        <div class="landing" style:left="{landing.x}px" style:width="{landing.width}px" style:height="{heldHeight()}px"></div>
      {/if}
    </div>
    {#if books.length === 0 && !landing}
      <span class="empty">{$t('emptyVidriera')}</span>
    {/if}
    <div class="glass" aria-hidden="true"></div>
  </div>
</div>

<style>
  .vidriera {
    display: flex;
    flex-direction: column;
    border: 5px solid var(--frame, var(--wood-light));
    border-bottom-width: 0;
    background: var(--frame-dark, var(--wood-dark));
    cursor: pointer;
    user-select: none;
    -webkit-user-select: none;
    transition: width 0.15s;
  }

  .receiving { outline: 3px solid var(--accent); }
  .no-room { outline-color: #ff6b6b; }

  .plate {
    height: 18px;
    overflow: hidden;
    background: var(--frame, var(--wood-light));
    color: #fff;
    font-size: 12px;
    text-align: center;
    text-shadow: 1px 1px 0 #000;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  .case {
    position: relative;
    flex: 1;
    background: color-mix(in srgb, var(--glass) 14%, var(--back));
  }

  .books {
    position: absolute;
    top: 0;
    bottom: 0;
  }

  .landing {
    position: absolute;
    bottom: 0;
    border: 3px dashed var(--accent);
    background: color-mix(in srgb, var(--accent) 25%, transparent);
    pointer-events: none;
  }

  .empty {
    z-index: 1;
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    font-size: 12px;
    color: #fff9;
    pointer-events: none;
  }

  /* Two glass doors with their frames and a shine; clicks pass through. */
  .glass {
    position: absolute;
    inset: 0;
    pointer-events: none;
    background:
      linear-gradient(var(--frame, var(--wood-light)), var(--frame, var(--wood-light))) center / 4px 100% no-repeat,
      linear-gradient(115deg, transparent 20%, rgb(255 255 255 / 20%) 20% 28%, transparent 28% 60%, rgb(255 255 255 / 12%) 60% 64%, transparent 64%),
      color-mix(in srgb, var(--glass) 10%, transparent);
    box-shadow: inset 0 0 0 3px color-mix(in srgb, var(--glass) 45%, transparent);
    transition: opacity 0.2s, background-position 0.5s;
  }

  .vidriera:hover .glass {
    background-position: center, 40px 0, 0 0;
    opacity: 0.75;
  }

  .receiving .glass { opacity: 0.1; }
</style>
