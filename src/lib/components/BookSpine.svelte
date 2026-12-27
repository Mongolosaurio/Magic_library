<!--
  A book seen from the shelf: its spine drawn as pixel art, with the title written on it
  in the lines and size that fit. Used on the shelf, the timeline, windows and the form.
-->
<script lang="ts">
  import { BOOK_FIELDS } from '../data/bookFields';
  import type { BookDetails } from '../data/types';
  import { fontFamily } from '../fonts/fonts';
  import { fontsLoaded, measurer } from '../fonts/measure';
  import { fitTitle } from '../layout/spineTitle';
  import { artUrl, toGrid } from '../paint/art';
  import { restOn } from '../theme/contour';
  import { reliefTones } from '../paint/color';
  import { colorUnder, spineLook, spinePicture, type TitleArea } from '../theme/spine';
  import { readableOn } from '../theme/spines';
  import BookEffect from './BookEffect.svelte';
  import { onScreen } from '../onScreen';

  let { book }: { book: BookDetails & { progress?: unknown[] } } = $props();

  const NORMAL_FONT = "'Pixelify Sans', sans-serif";
  /** Painted spines have no decorations: the title may use almost all of it. */
  const PAINTED: TitleArea = { top: 8, bottom: 8, left: 3, right: 3 };

  /** Books are drawn when they first come near the screen; until then, a plain color. */
  let near = $state(false);
  const picture = $derived(book.spineArt || !near ? undefined : spinePicture(spineLook(book)));
  const area = $derived(picture?.area ?? PAINTED);
  const background = $derived(book.spineArt ? artUrl(book.spineArt) : picture?.url);

  const text = $derived.by(() => {
    // Curly apostrophes are missing from some pixel fonts: straight ones look the same.
    const words = (book.spineText?.trim() || book.title).replace(/\s+/g, ' ').replace(/[’‘]/g, "'");
    return book.titleCapitals ? words.toLocaleUpperCase() : words;
  });
  const family = $derived(fontFamily(book.titleFont) ?? NORMAL_FONT);
  const spacing = $derived(book.titleSpaced ? 0.12 : 0);

  const fit = $derived.by(() => {
    if (!near) return { lines: [], size: 12, across: false };
    // Measured again when fonts finish loading, since sizes change.
    void $fontsLoaded;
    const room = {
      length: book.spineHeight - area.top - area.bottom,
      thickness: book.spineWidth - area.left - area.right,
    };
    return fitTitle(text, room, measurer(family, spacing), {
      preferred: book.titleSize ?? BOOK_FIELDS.titleSize.normal,
      direction: book.titleDirection ?? BOOK_FIELDS.titleDirection.normal,
    });
  });

  const finish = $derived(book.titleFinish ?? BOOK_FIELDS.titleFinish.normal);
  /** Raised letters are made of the same material as what is under them: only the light changes. */
  const relief = $derived.by(() => {
    if (finish !== 'embossed') return undefined;
    return reliefTones(picture?.under ?? (book.spineArt ? colorUnder(toGrid(book.spineArt), PAINTED) : book.spineColor));
  });
  const ink = $derived.by(() => {
    if (book.titleColor) return book.titleColor;
    if (book.spineArt) return '#ffffff';
    if (area.dark) return '#ffffff';
    return area.light ? '#2c1c0b' : readableOn(book.spineColor);
  });
  /** A thin edge around the letters, so they stand out on patterns. Paper needs it only under calligraphy. */
  const edge = $derived(area.light && book.effect !== 'ink' ? 'transparent' : area.light && !book.titleColor ? '#f6ebcf' : readableOn(ink));

  const shown = $derived(near && !(book.spineArt && book.hideSpineTitle) && fit.lines.length > 0);
  /** The bookmark: chosen, or by itself while the book is being read. */
  const ribbon = $derived(
    book.ribbon === 'on' ||
      ((book.ribbon ?? BOOK_FIELDS.ribbon.normal) === 'auto' && !!book.progress?.length && !book.dateRead),
  );
  const RIBBON_WIDTH = 5;
  const ribbonLeft = $derived(Math.round(book.spineWidth * 0.62));
  /** How far down the head of the book is where the ribbon comes out: crystals and crowns are not flat. */
  const ribbonTop = $derived(
    ribbon ? restOn({ width: book.spineWidth, height: book.spineHeight, outline: picture?.outline }, ribbonLeft, RIBBON_WIDTH) : 0,
  );
</script>

{#snippet spine(slice?: 'high' | 'low')}
<div
  class={['spine', slice && `slice ${slice}`]}
  class:painted={!!book.spineArt}
  style:width="{book.spineWidth}px"
  style:height="{book.spineHeight}px"
  style:background-image={background}
  style:background-color={background ? undefined : book.spineColor}
  style:--magic={book.effectColor ?? book.accentColor}
  title={book.author ? `${book.title} — ${book.author}` : book.title}
  aria-hidden={slice ? true : undefined}
>
  {#if shown}
    <span
      class="title {finish}"
      class:across={fit.across}
      class:up={!fit.across && book.titleDirection === 'up'}
      style:top="{area.top}px"
      style:bottom="{area.bottom}px"
      style:left="{area.left}px"
      style:right="{area.right}px"
      style:--ink={ink}
      style:--edge={edge}
      style:--face={relief?.face}
      style:--side={relief?.side}
      style:--around={relief?.around}
      style:font-family={family}
      style:font-size="{fit.size}px"
      style:letter-spacing={spacing ? `${spacing}em` : undefined}
    >
      <span class="lines">
        {#each fit.lines as line, i (i)}<span class="line">{line}</span>{/each}
      </span>
    </span>
  {/if}
  {#if book.effect === 'sparkles'}
    {#each [0, 1, 2, 3, 4] as i}
      <i aria-hidden="true" style="left: {(i * 37 + 12) % 80}%; top: {i * 19 + 6}%; animation-delay: {i * -0.37}s"></i>
    {/each}
  {/if}
</div>
{/snippet}

<div class="book" class:glitching={book.effect === 'glitch'} use:onScreen={() => (near = true)}>
{@render spine()}
{#if near && book.effect === 'glitch'}
  {@render spine('high')}
  {@render spine('low')}
{/if}
{#if near && book.effect && book.effect !== 'sparkles'}
  <BookEffect effect={book.effect} color={book.effectColor ?? book.accentColor} width={book.spineWidth} height={book.spineHeight} {area} outline={picture?.outline} />
{/if}
{#if ribbon}
  <span class="ribbon" style:--ribbon={book.ribbonColor ?? BOOK_FIELDS.ribbonColor.normal} style:left="{ribbonLeft}px" style:width="{RIBBON_WIDTH}px" style:--head="{ribbonTop}px" aria-hidden="true"></span>
{/if}
</div>

<style>
  /* Holds the spine and the ribbon that sticks out of it. */
  .book { position: relative; display: flex; flex: none; isolation: isolate; }

  .spine {
    position: relative;
    flex: none;
    overflow: hidden;
    background-size: 100% 100%;
    background-repeat: no-repeat;
    image-rendering: pixelated;
    cursor: pointer;
    user-select: none;
    -webkit-user-select: none;
    -webkit-touch-callout: none;
  }

  .painted { box-shadow: 0 0 0 2px #120b08; }

  .title {
    position: absolute;
    z-index: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    color: var(--ink);
    line-height: 1.1;
    white-space: pre;
    text-shadow:
      1px 0 0 var(--edge), -1px 0 0 var(--edge), 0 1px 0 var(--edge), 0 -1px 0 var(--edge);
  }

  .lines { display: flex; flex-direction: column; align-items: center; text-align: center; }
  .line { display: block; }

  /* Along the spine: lines read from top to bottom, the first on the right. */
  .title:not(.across) .lines { writing-mode: vertical-rl; }
  .title.up .lines { transform: rotate(180deg); }

  /* Metal and raised letters: light from the top left. Those raised from the cover get their
     colors from its material (see `relief`). */
  .gold { --face: #ffdf7e; --side: #b87a1c; --around: #3a2205; }
  .silver { --face: #eef2f8; --side: #8a93a6; --around: #252a36; }

  .gold, .silver, .embossed {
    color: var(--face);
    text-shadow: none;
    /* First the side of the letters, then a dark line around it all. These are not text
       shadows because some browsers turn those together with letters written downwards. */
    filter:
      drop-shadow(1px 1px 0 var(--side))
      drop-shadow(1px 0 0 var(--around)) drop-shadow(-1px 0 0 var(--around))
      drop-shadow(0 1px 0 var(--around)) drop-shadow(0 -1px 0 var(--around));
  }

  /* A ribbon peeking out of the top, with a notched end. */
  .ribbon {
    position: absolute;
    top: calc(var(--head) - 9px);
    z-index: 1;
    height: 14px;
    background: linear-gradient(90deg, color-mix(in srgb, var(--ribbon), #fff 30%) 0 1px, var(--ribbon) 1px 4px, color-mix(in srgb, var(--ribbon), #000 40%) 4px);
    clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 75%, 0 100%);
    pointer-events: none;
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
    animation: twinkle 1.8s steps(12) infinite;
  }

  @keyframes twinkle {
    50% { opacity: 0; transform: scale(0.3); }
  }
  /* The glitch: the whole book jumps and changes color in bursts, and two copies of it show
     bands pushed to the sides. The timing follows the film drawn around it (its bursts are
     listed in techArt.ts). Without animations it stays as a normal book. */
  .glitching .spine { animation: glitch 2s steps(1) infinite; }
  .glitching .slice { position: absolute; top: 0; left: 0; opacity: 0; pointer-events: none; }
  .glitching .high { animation-name: glitch-high; }
  .glitching .low { animation-name: glitch-low; }
  :global(.scrolling) .glitching .spine { animation-play-state: paused; }

  @keyframes glitch {
    0%, 23%, 57%, 63%, 83% { transform: none; filter: none; }
    10% { transform: translateX(-2px); filter: hue-rotate(90deg) saturate(2); }
    14% { transform: translateX(3px) skewX(-4deg); filter: hue-rotate(200deg) saturate(3) brightness(1.3); }
    18% { transform: translateX(-1px); filter: invert(1) hue-rotate(180deg); }
    47% { transform: translateX(2px); filter: hue-rotate(-90deg) saturate(2.5); }
    70% { transform: translateX(-3px) skewX(3deg); filter: hue-rotate(140deg) saturate(3); }
    73% { transform: translateX(2px) scaleY(0.97); filter: invert(1); }
    77% { transform: translateX(-2px); filter: hue-rotate(280deg) saturate(3) brightness(1.2); }
  }
  @keyframes glitch-high {
    0%, 23%, 57%, 63%, 83% { opacity: 0; }
    10% { opacity: 1; transform: translateX(5px); clip-path: inset(8% 0 76% 0); filter: sepia(1) saturate(8) hue-rotate(290deg); }
    14% { opacity: 1; transform: translateX(-6px); clip-path: inset(30% 0 55% 0); filter: sepia(1) saturate(8) hue-rotate(140deg); }
    18% { opacity: 1; transform: translateX(4px); clip-path: inset(3% 0 88% 0); filter: hue-rotate(180deg) saturate(4); }
    47% { opacity: 1; transform: translateX(-4px); clip-path: inset(18% 0 70% 0); filter: sepia(1) saturate(8) hue-rotate(220deg); }
    70% { opacity: 1; transform: translateX(6px); clip-path: inset(40% 0 38% 0); filter: sepia(1) saturate(8) hue-rotate(290deg); }
    73% { opacity: 1; transform: translateX(-5px); clip-path: inset(12% 0 75% 0); filter: sepia(1) saturate(8) hue-rotate(60deg); }
    77% { opacity: 1; transform: translateX(3px); clip-path: inset(26% 0 66% 0); filter: invert(1); }
  }
  @keyframes glitch-low {
    0%, 23%, 57%, 63%, 83% { opacity: 0; }
    10% { opacity: 1; transform: translateX(-4px); clip-path: inset(62% 0 24% 0); filter: sepia(1) saturate(8) hue-rotate(140deg); }
    14% { opacity: 1; transform: translateX(5px); clip-path: inset(78% 0 6% 0); filter: sepia(1) saturate(8) hue-rotate(290deg); }
    18% { opacity: 1; transform: translateX(-3px); clip-path: inset(52% 0 40% 0); filter: invert(1); }
    47% { opacity: 1; transform: translateX(5px); clip-path: inset(72% 0 16% 0); filter: sepia(1) saturate(8) hue-rotate(60deg); }
    70% { opacity: 1; transform: translateX(-6px); clip-path: inset(70% 0 8% 0); filter: sepia(1) saturate(8) hue-rotate(140deg); }
    73% { opacity: 1; transform: translateX(4px); clip-path: inset(55% 0 30% 0); filter: hue-rotate(120deg) saturate(4); }
    77% { opacity: 1; transform: translateX(-4px); clip-path: inset(86% 0 2% 0); filter: sepia(1) saturate(8) hue-rotate(220deg); }
  }
</style>
