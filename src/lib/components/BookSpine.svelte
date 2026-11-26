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
  class:glow={book.effect === 'glow'}
  style:width="{book.spineWidth}px"
  style:height="{book.spineHeight}px"
  style:--spine={book.spineColor}
  style:--trim={book.accentColor}
  style:--decoration={decoration}
  style:--art={book.spineArt ? artUrl(book.spineArt) : 'none'}
  style:--magic={book.effectColor ?? book.accentColor}
  title={book.author ? `${book.title} — ${book.author}` : book.title}
>
  {#if !(book.spineArt && book.hideSpineTitle)}
    <span class="title" style:color={book.spineArt ? undefined : readableOn(book.spineColor)}>{book.title}</span>
  {/if}
  {#if book.effect === 'sparkles'}
    {#each [0, 1, 2, 3, 4] as i}
      <i aria-hidden="true" style="left: {(i * 37 + 12) % 80}%; top: {i * 19 + 6}%; animation-delay: {i * -0.37}s"></i>
    {/each}
  {/if}
</div>

<style>
  .spine {
    position: relative;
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

  /* Leather grain and the edge of the pages on top (not on painted spines). */
  .spine:not(.painted)::before {
    position: absolute;
    inset: 0;
    background:
      linear-gradient(#e9dcb9 0 2px, #6b5a3a 2px 3px, transparent 3px),
      radial-gradient(rgb(0 0 0 / 22%) 1px, transparent 1.5px) 0 0 / 7px 5px,
      radial-gradient(rgb(255 255 255 / 12%) 1px, transparent 1.5px) 3px 2px / 11px 9px;
    content: '';
    pointer-events: none;
  }

  /* Two gilded lines at each end and a faint label behind the title. */
  .plain { padding: 18px 0; }

  .plain {
    background-image:
      linear-gradient(var(--trim), var(--trim)),
      linear-gradient(var(--trim), var(--trim)),
      linear-gradient(var(--trim), var(--trim)),
      linear-gradient(var(--trim), var(--trim));
    background-position: 0 8px, 0 13px, 0 calc(100% - 8px), 0 calc(100% - 13px);
    background-size: 100% 3px, 100% 1px, 100% 3px, 100% 1px;
    background-repeat: no-repeat;
  }

  .plain .title {
    padding: 4px 2px;
    background: rgb(0 0 0 / 14%);
    box-shadow: 0 0 0 1px var(--trim);
  }

  .bands {
    background-image: repeating-linear-gradient(
      var(--spine) 0 6px, var(--trim) 6px 10px, #0007 10px 13px, var(--spine) 13px 34px
    );
  }

  .bands .title { background: var(--spine); }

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

  .painted .title {
    color: #fff;
    text-shadow: 1px 1px 0 #000, -1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000;
  }

  /* Light around the book. It also shows when motion is reduced. */
  .spine.glow {
    box-shadow:
      inset 0 0 8px var(--magic),
      0 0 0 2px var(--magic),
      0 0 14px 5px var(--magic);
    animation: glow 2.4s ease-in-out infinite;
  }

  @keyframes glow {
    50% {
      box-shadow:
        inset 0 0 4px var(--magic),
        0 0 0 2px var(--magic),
        0 0 6px 2px var(--magic);
    }
  }

  /* Little crosses of light that twinkle. */
  i {
    position: absolute;
    width: 6px;
    height: 6px;
    background:
      linear-gradient(var(--magic), var(--magic)) center / 100% 2px no-repeat,
      linear-gradient(var(--magic), var(--magic)) center / 2px 100% no-repeat;
    filter: drop-shadow(0 0 2px #fff);
    pointer-events: none;
    animation: twinkle 1.8s steps(6) infinite;
  }

  @keyframes twinkle {
    50% { opacity: 0; transform: scale(0.3); }
  }

  .title {
    overflow: hidden;
    font-size: 12px;
    line-height: 1.1;
    white-space: nowrap;
    text-overflow: ellipsis;
    writing-mode: vertical-rl;
  }
</style>
