<!-- A glass-door section standing on a row. -->
<script lang="ts">
  import { flip } from 'svelte/animate';
  import { dndzone, type DndEvent } from 'svelte-dnd-action';
  import { arrangeVidriera } from '../data/books';
  import type { LibraryData, Vidriera } from '../data/types';
  import { bookItems, FLIP_MS, TOUCH_DELAY_MS, type BookItem } from '../dnd';
  import { t } from '../i18n';
  import { open, ui } from '../ui.svelte';
  import BookSpine from './BookSpine.svelte';

  let { data, vidriera }: { data: LibraryData; vidriera: Vidriera } = $props();

  let items = $derived(bookItems(data, vidriera.id));

  function consider(event: CustomEvent<DndEvent<BookItem>>) {
    items = event.detail.items;
  }

  async function finalize(event: CustomEvent<DndEvent<BookItem>>) {
    items = event.detail.items;
    await arrangeVidriera(vidriera.id, items.map((item) => item.id));
  }
</script>

<div class="vidriera">
  <div class="plate">{vidriera.name}</div>
  <div class="case">
    <div
      class="books"
      aria-label={vidriera.name}
      use:dndzone={{
        items,
        type: 'items',
        flipDurationMs: FLIP_MS,
        delayTouchStart: TOUCH_DELAY_MS,
        useCursorForDetection: true,
        dropFromOthersDisabled: ui.draggingVidriera,
        dropTargetStyle: { outline: '3px dashed var(--accent)', outlineOffset: '-3px' },
      }}
      onconsider={consider}
      onfinalize={finalize}
    >
      {#each items as item (item.id)}
        <!-- svelte-ignore a11y_no_static_element_interactions -->
        <div
          aria-label={item.book.title}
          animate:flip={{ duration: FLIP_MS }}
          onkeydown={(event) => {
            if (event.key !== 'Enter') return;
            event.preventDefault();
            event.stopPropagation();
            open({ type: 'bookDetail', bookId: item.id });
          }}
        >
          <BookSpine book={item.book} />
        </div>
      {/each}
    </div>
    {#if items.length === 0}
      <span class="empty">{$t('emptyVidriera')}</span>
    {/if}
    <div class="glass" aria-hidden="true"></div>
  </div>
</div>

<style>
  .vidriera {
    border: 5px solid var(--wood-light);
    border-bottom-width: 0;
    background: var(--wood-dark);
    cursor: pointer;
    user-select: none;
    -webkit-user-select: none;
  }

  .plate {
    max-width: 100%;
    width: 0;
    min-width: 100%;
    padding: 2px 6px;
    overflow: hidden;
    background: var(--wood-light);
    color: #fff;
    font-size: 0.8rem;
    text-align: center;
    text-shadow: 1px 1px 0 #000;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  .case {
    position: relative;
    background: color-mix(in srgb, var(--glass) 14%, var(--back));
  }

  .books {
    display: flex;
    align-items: flex-end;
    gap: 5px;
    min-width: 92px;
    min-height: 150px;
    padding: 6px 12px 0;
  }

  .empty {
    z-index: 1;
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    font-size: 0.8rem;
    color: #fff9;
    pointer-events: none;
  }

  /* Two glass doors with their frames and a shine; clicks pass through. */
  .glass {
    position: absolute;
    inset: 0;
    pointer-events: none;
    background:
      linear-gradient(var(--wood-light), var(--wood-light)) center / 4px 100% no-repeat,
      linear-gradient(115deg, transparent 20%, rgb(255 255 255 / 20%) 20% 28%, transparent 28% 60%, rgb(255 255 255 / 12%) 60% 64%, transparent 64%),
      color-mix(in srgb, var(--glass) 10%, transparent);
    box-shadow: inset 0 0 0 3px color-mix(in srgb, var(--glass) 45%, transparent);
  }
</style>
