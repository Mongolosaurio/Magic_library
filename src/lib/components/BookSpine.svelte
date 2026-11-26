<script lang="ts">
  import type { BookDetails } from '../data/types';
  import { artUrl } from '../paint/art';
  import { gemArt, runeArt, sprite } from '../theme/pixel';
  import { readableOn } from '../theme/spines';

  let { book }: { book: BookDetails } = $props();

  const decoration = $derived.by(() => {
    const colors = { x: book.accentColor, w: '#ffffff' };
    if (book.spinePattern === 'runes') return sprite(runeArt, colors);
    if (book.spinePattern === 'gems') return sprite(gemArt, colors);
    return 'none';
  });
</script>

<div
  class="spine {book.spineArt ? 'painted' : book.spinePattern}"
  style:width="{book.spineWidth}px"
  style:height="{book.spineHeight}px"
  style:--spine={book.spineColor}
  style:--trim={book.accentColor}
  style:--decoration={decoration}
  style:--art={book.spineArt ? artUrl(book.spineArt) : 'none'}
  title={book.author ? `${book.title} — ${book.author}` : book.title}
>
  {#if !(book.spineArt && book.hideSpineTitle)}
    <span style:color={book.spineArt ? undefined : readableOn(book.spineColor)}>{book.title}</span>
  {/if}
</div>

<style>
  .spine {
    display: flex;
    flex: none;
    justify-content: center;
    padding: 13px 0;
    overflow: hidden;
    background-color: var(--spine);
    box-shadow:
      inset 4px 0 0 rgb(255 255 255 / 22%),
      inset -4px 0 0 rgb(0 0 0 / 35%),
      0 0 0 2px #120b08;
    cursor: pointer;
    user-select: none;
    -webkit-user-select: none;
    -webkit-touch-callout: none;
  }

  .plain {
    background-image: linear-gradient(var(--trim), var(--trim)), linear-gradient(var(--trim), var(--trim));
    background-position: 0 8px, 0 calc(100% - 8px);
    background-size: 100% 3px;
    background-repeat: no-repeat;
  }

  .bands {
    background-image: repeating-linear-gradient(
      var(--spine) 0 6px, var(--trim) 6px 10px, #0007 10px 13px, var(--spine) 13px 34px
    );
  }

  .bands span { background: var(--spine); }

  .runes, .gems {
    background-image: var(--decoration);
    background-position: center 6px;
    background-size: 12px auto;
    background-repeat: no-repeat;
  }

  .runes { padding: 34px 0 4px; }

  /* Gems sit at both ends of the spine. */
  .gems {
    padding: 19px 0;
    background-image: var(--decoration), var(--decoration);
    background-position: center 6px, center calc(100% - 2px);
  }

  .painted {
    background: var(--art) center / 100% 100% no-repeat;
    box-shadow: 0 0 0 2px #120b08;
    image-rendering: pixelated;
  }

  .painted span {
    color: #fff;
    text-shadow: 1px 1px 0 #000, -1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000;
  }

  span {
    overflow: hidden;
    font-size: 12px;
    line-height: 1.1;
    white-space: nowrap;
    text-overflow: ellipsis;
    writing-mode: vertical-rl;
  }
</style>
