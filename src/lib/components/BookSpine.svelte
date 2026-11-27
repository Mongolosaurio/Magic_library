<script lang="ts">
  import type { BookDetails } from '../data/types';
  import { fontFamily } from '../fonts/fonts';
  import { artUrl } from '../paint/art';
  import { emblemArt } from '../theme/emblems';
  import { gemArt, runeArt, sprite } from '../theme/pixel';
  import { readableOn } from '../theme/spines';

  let { book }: { book: BookDetails } = $props();

  /** From this width on, long titles use two lines. */
  const TWO_LINES = 34;

  const kind = $derived(book.kind ?? 'book');
  const scroll = $derived(kind === 'paper' || kind === 'bamboo');
  const classes = $derived.by(() => {
    if (book.spineArt) return 'painted';
    if (scroll) return `scroll ${kind}`;
    if (kind === 'worn') return `leather worn ${book.spinePattern}`;
    return `leather ${book.spinePattern} shape-${book.shape ?? 'straight'}`;
  });

  // A number that depends on the title, so that books do not all look alike.
  const seed = $derived([...book.title].reduce((sum, char) => sum + char.codePointAt(0)!, 0));

  const emblem = $derived(
    book.emblem && !book.spineArt
      ? sprite(emblemArt[book.emblem], { x: scroll ? '#8e2f3c' : book.accentColor })
      : undefined,
  );

  const titleColor = $derived.by(() => {
    if (book.titleColor) return book.titleColor;
    if (book.spineArt) return undefined;
    // Scrolls carry a light tag with dark ink.
    return scroll ? '#2c1c0b' : readableOn(book.spineColor);
  });

  const decoration = $derived.by(() => {
    const colors = { x: book.accentColor, w: '#ffffff' };
    if (book.spinePattern === 'runes') return sprite(runeArt, colors);
    if (book.spinePattern === 'gems') return sprite(gemArt, colors);
    return 'none';
  });
</script>

<div
  class="spine {classes}"
  class:two-lines={book.spineWidth >= (scroll ? TWO_LINES + 4 : TWO_LINES)}
  class:glow={book.effect === 'glow'}
  style:width="{book.spineWidth}px"
  style:height="{book.spineHeight}px"
  style:--spine={book.spineColor}
  style:--trim={book.accentColor}
  style:--decoration={decoration}
  style:--art={book.spineArt ? artUrl(book.spineArt) : 'none'}
  style:--magic={book.effectColor ?? book.accentColor}
  style:--grain-x="{seed % 7}px"
  style:--grain-y="{seed % 5}px"
  style:--grain-step="{6 + (seed % 4)}px"
  title={book.author ? `${book.title} — ${book.author}` : book.title}
>
  {#if !(book.spineArt && book.hideSpineTitle)}
    <span
      class="title"
      style:color={titleColor}
      style:font-family={fontFamily(book.titleFont)}
      style:font-size={book.titleSize ? `${book.titleSize}px` : undefined}
    >{book.title}</span>
  {/if}
  {#if emblem}
    <span class="emblem" style:background-image={emblem} aria-hidden="true"></span>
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
    flex-direction: column;
    align-items: center;
    justify-content: space-between;
    gap: 3px;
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

  /* Leather grain and the edge of the pages on top. */
  .spine.leather::before {
    position: absolute;
    inset: 0;
    background:
      linear-gradient(#e9dcb9 0 2px, #6b5a3a 2px 3px, transparent 3px),
      radial-gradient(rgb(0 0 0 / 22%) 1px, transparent 1.5px) var(--grain-x) var(--grain-y) / var(--grain-step) 5px,
      radial-gradient(rgb(255 255 255 / 12%) 1px, transparent 1.5px) var(--grain-y) var(--grain-x) / 11px 9px;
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

  /* ---------- Shapes ---------- */

  .shape-rounded { border-radius: 14px 14px 3px 3px; }

  /* Ridges across the spine, as on old bound books. */
  .shape-raised::after {
    position: absolute;
    inset: 0;
    background:
      linear-gradient(rgb(255 255 255 / 40%) 0 2px, transparent 2px 5px, rgb(0 0 0 / 55%) 5px 8px) 0 22% / 100% 8px no-repeat,
      linear-gradient(rgb(255 255 255 / 40%) 0 2px, transparent 2px 5px, rgb(0 0 0 / 55%) 5px 8px) 0 50% / 100% 8px no-repeat,
      linear-gradient(rgb(255 255 255 / 40%) 0 2px, transparent 2px 5px, rgb(0 0 0 / 55%) 5px 8px) 0 78% / 100% 8px no-repeat;
    content: '';
    pointer-events: none;
  }

  /* A stepped crest on top and a gilded rim. */
  .shape-ornate {
    clip-path: polygon(
      0 10px, 4px 10px, 4px 5px, 9px 5px, 9px 0,
      calc(100% - 9px) 0, calc(100% - 9px) 5px, calc(100% - 4px) 5px, calc(100% - 4px) 10px, 100% 10px,
      100% 100%, 0 100%
    );
  }

  .shape-ornate::after {
    position: absolute;
    inset: 12px 3px 3px;
    border: 2px solid var(--trim);
    content: '';
    pointer-events: none;
  }

  /* ---------- Worn out ---------- */

  .worn {
    filter: saturate(0.6) brightness(0.88);
    clip-path: polygon(
      0 6px, 15% 2px, 28% 7px, 45% 3px, 58% 9px, 72% 1px, 86% 5px, 100% 2px,
      100% 62%, calc(100% - 4px) 65%, 100% 69%, 100% 100%, 0 100%, 0 38%, 3px 35%, 0 31%
    );
  }

  /* Scratches, stains and a torn patch. */
  .worn::after {
    position: absolute;
    inset: 0;
    background:
      linear-gradient(63deg, transparent 48%, rgb(255 240 210 / 45%) 49% 51%, transparent 52%) 0 20% / 100% 34px no-repeat,
      linear-gradient(115deg, transparent 48%, rgb(0 0 0 / 45%) 49% 52%, transparent 53%) 0 68% / 100% 26px no-repeat,
      linear-gradient(#cdb98f, #cdb98f) 100% 82% / 40% 9px no-repeat,
      radial-gradient(ellipse at 20% 80%, rgb(40 20 0 / 55%), transparent 40%),
      radial-gradient(ellipse at 80% 15%, rgb(255 235 190 / 30%), transparent 35%);
    content: '';
    pointer-events: none;
  }

  /* ---------- Scrolls ---------- */

  .scroll {
    justify-content: center;
    padding: 16px 0;
    box-shadow: none;
  }

  /* Knobs, rollers, ribbon and then the rolled paper behind. */
  .paper {
    background:
      linear-gradient(var(--trim), var(--trim)) 50% 0 / 34% 6px no-repeat,
      linear-gradient(var(--trim), var(--trim)) 50% 100% / 34% 6px no-repeat,
      linear-gradient(#8a5a2e 0 3px, #5c3817 3px) 0 5px / 100% 7px no-repeat,
      linear-gradient(#8a5a2e 0 3px, #5c3817 3px) 0 calc(100% - 5px) / 100% 7px no-repeat,
      linear-gradient(var(--spine), var(--spine)) 50% 78% / calc(100% - 4px) 9px no-repeat,
      linear-gradient(90deg, #9c8355, #f4e6bd 30%, #dcc690 65%, #8a7248) 50% 50% / calc(100% - 6px) calc(100% - 22px) no-repeat;
  }

  /* Slats tied with two cords. */
  .bamboo {
    background:
      linear-gradient(var(--spine), var(--spine)) 0 18% / 100% 4px no-repeat,
      linear-gradient(var(--spine), var(--spine)) 0 82% / 100% 4px no-repeat,
      linear-gradient(rgb(0 0 0 / 30%), rgb(0 0 0 / 30%)) 0 34% / 100% 1px no-repeat,
      linear-gradient(rgb(0 0 0 / 30%), rgb(0 0 0 / 30%)) 0 63% / 100% 1px no-repeat,
      repeating-linear-gradient(90deg, #e3c985 0 2px, #c3a45c 2px 6px, #8f7335 6px 7px, #3a2c10 7px 8px);
  }

  /* The title tag of a scroll. */
  .scroll .title {
    flex: 0 1 auto;
    padding: 5px 1px;
    background: #f7ecd0;
    box-shadow: 0 0 0 1px var(--trim), 2px 2px 0 rgb(0 0 0 / 35%);
  }

  .emblem {
    z-index: 1;
    flex: none;
    width: 18px;
    height: 18px;
    background-size: contain;
    background-repeat: no-repeat;
  }

  .two-lines .title {
    /* In vertical writing the width holds the lines side by side. */
    max-width: 2.3em;
    overflow-wrap: anywhere;
    white-space: normal;
  }

  .title {
    z-index: 1;
    flex: 1 1 auto;
    min-height: 0;
    overflow: hidden;
    font-size: 12px;
    line-height: 1.1;
    white-space: nowrap;
    text-overflow: ellipsis;
    writing-mode: vertical-rl;
  }
</style>
