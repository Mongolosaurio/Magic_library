<!-- A book standing on a row or inside a vidriera, at its spot, ready to be dragged. -->
<script lang="ts">
  import type { Book, LibraryData } from '../data/types';
  import { draggable } from '../drag/drag.svelte';
  import { t } from '../i18n';
  import { open, ui } from '../ui.svelte';
  import BookSpine from './BookSpine.svelte';

  let { data, book, held }: { data: LibraryData; book: Book; held: boolean } = $props();
</script>

<div
  class="item"
  class:held
  style:left="{book.x}px"
  data-item={book.id}
  role="button"
  tabindex="0"
  aria-label={book.title}
  aria-describedby={ui.editing ? 'item-help' : undefined}
  use:draggable={{ kind: 'book', id: book.id, name: book.title, width: book.spineWidth, data, disabled: !ui.editing }}
  onclick={(event) => {
    event.stopPropagation();
    // A book inside a vidriera opens the vidriera, except when chosen with the keyboard.
    if (book.vidrieraId && event.detail > 0) {
      open({ type: 'vidriera', id: book.vidrieraId });
    } else {
      open({ type: 'bookDetail', bookId: book.id });
    }
  }}
  onkeydown={() => {}}
>
  <BookSpine {book} />
</div>

<style>
  .item {
    position: absolute;
    bottom: 0;
    filter: drop-shadow(5px -1px 3px rgb(0 0 0 / 50%));
    transition: left 0.15s, translate 0.15s ease-out;
    -webkit-touch-callout: none;
  }

  /* Only with a mouse: on touch screens a book would stay lifted after a tap. */
  @media (hover: hover) {
    .item:hover { translate: 0 -7px; }
  }

  .item:focus-visible { translate: 0 -7px; }

  .held { opacity: 0; }
</style>
