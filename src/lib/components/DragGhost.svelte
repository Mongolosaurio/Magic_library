<!-- The copy that follows the mouse or finger, and what screen readers hear. -->
<script lang="ts">
  import type { LibraryData } from '../data/types';
  import { announcement, dragging } from '../drag/drag.svelte';
  import { t } from '../i18n';
  import { bookcaseStyle } from '../theme/materials';
  import BookSpine from './BookSpine.svelte';
  import Vidriera from './Vidriera.svelte';

  let { data }: { data: LibraryData } = $props();

  const current = $derived(dragging());
  const book = $derived(
    current?.kind === 'book' ? data.books.find((item) => item.id === current.id) : undefined,
  );
  const vidriera = $derived(
    current?.kind === 'vidriera'
      ? data.vidrieras.find((item) => item.id === current.id)
      : undefined,
  );
  const bookcase = $derived.by(() => {
    const row = data.rows.find((item) => item.id === vidriera?.rowId);
    return data.bookcases.find((item) => item.id === row?.bookcaseId);
  });
</script>

{#if current?.pointer}
  {@const pointer = current.pointer}
  <div
    class="ghost"
    style={bookcaseStyle(bookcase)}
    aria-hidden="true"
    inert
    style:left="{pointer.x - current.offsetX * pointer.scale}px"
    style:top="{pointer.y - pointer.offsetY}px"
    style:transform="scale({pointer.scale})"
  >
    {#if book}
      <BookSpine {book} />
    {:else if vidriera}
      <Vidriera {data} {vidriera} />
    {/if}
  </div>
{/if}

<div class="hidden" id="item-help">{$t('itemHelp')}</div>
<div class="hidden" aria-live="assertive">{announcement.text}</div>

<style>
  .ghost {
    position: fixed;
    z-index: 20;
    opacity: 0.85;
    transform-origin: top left;
    filter: drop-shadow(6px 8px 0 #0007);
    pointer-events: none;
  }

  .hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
</style>
