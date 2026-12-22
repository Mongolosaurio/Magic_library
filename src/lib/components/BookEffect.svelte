<!--
  A magic effect around a book: pictures behind and in front of it, that only move or
  fade. Without animations (reduced motion) each one stays as a still picture.
-->
<script lang="ts">
  import { dragging } from '../drag/drag.svelte';
  import { inView } from '../onScreen';
  import { effectPictures, RISE, SIDE, type DrawnEffect, type Drawing } from '../theme/effectArt';
  import { LAYERS } from '../theme/film';
  import type { TitleArea } from '../theme/spine';

  let { effect: chosen, color, width, height, area }: {
    effect: DrawnEffect; color: string; width: number; height: number; area: TitleArea;
  } = $props();

  /** Off the screen there is nothing to draw or move: big libraries stay fast. */
  let visible = $state(false);
  /** What is on screen. While new pictures are drawn in the background, the old ones stay. */
  let shown = $state.raw<{ effect: DrawnEffect; drawing: Drawing<string> }>();
  $effect(() => {
    if (!visible) return;
    const name = chosen;
    const drawing = effectPictures(name, { width, height, area }, color);
    if (!(drawing instanceof Promise)) {
      shown = { effect: name, drawing };
      return;
    }
    // If something changes before they arrive, these are no longer wanted.
    let wanted = true;
    void drawing.then((ready) => {
      if (wanted) shown = { effect: name, drawing: ready };
    });
    return () => (wanted = false);
  });
  /** Where each small thing starts across the book (0 to 1) and how far into its turn. */
  const BITS = [[0.1, 0], [0.75, 0.45], [0.42, 0.75], [0.95, 0.2], [0.25, 0.6], [0.6, 0.3]];
  const counts: Partial<Record<DrawnEffect, number>> = { frost: 3, mist: 4, runes: 6, petals: 5, bubbles: 6 };
  const bits = $derived(BITS.slice(0, (shown && counts[shown.effect]) ?? 0));
</script>

<div class="effect {shown?.effect ?? chosen}" class:held={dragging() !== null} aria-hidden="true" use:inView={(now) => (visible = now)} style:--color={color} style:--w="{width}px" style:--h="{height}px" style:--side="{SIDE}px" style:--rise="{RISE}px">
  {#if visible && shown}
    {@const { pictures, film } = shown.drawing}
    {#if film}
      {#each LAYERS.filter((name) => pictures[name]) as layer (layer)}
        <i class="sheet film {film.motion}" class:back={layer === 'back'} style:--frames={film.frames} style:--turns={film.frames - 1} style:--tall="{film.tall}px" style:--time="{film.seconds}s"><i class="strip" style:background-image={pictures[layer]}></i></i>
      {/each}
    {:else if shown.effect === 'frost'}
      <i class="sheet shine" style:background-image={pictures.frost}></i>
    {/if}
    {#each bits as [at, turn], i (i)}
      <i
        class="bit"
        style:background-image={shown.effect === 'runes' && i % 2 ? pictures.other : pictures.bit}
        style:--at={at}
        style:--turn={turn}
        style:--i={i}
      ></i>
    {/each}
  {/if}
</div>

<style>
  /* Both layers share the book's own stacking: `back` goes behind the spine. */
  .effect { position: absolute; inset: 0; pointer-events: none; }

  /* While something is dragged or the page scrolls, effects hold still to keep it smooth. */
  .held :global(i), :global(.scrolling) .effect :global(i) { animation-play-state: paused !important; }

  i { position: absolute; display: block; background: 0 0 / 100% 100% no-repeat; image-rendering: pixelated; }

  .sheet {
    z-index: 1;
    top: calc(-1 * var(--rise));
    left: calc(-1 * var(--side));
    width: calc(var(--w) + var(--side) * 2);
    height: calc(var(--h) + var(--rise));
  }
  .back { z-index: -1; }
  /* Written on the cover: over the spine but under its title, and a little faded. */
  .ink .sheet { z-index: 0; }
  .ink .strip { opacity: 0.72; }
  /* A tall strip with several pictures, one under the other (see film.ts). The box hides
     all but one; moving the strip up shows the next. Without animations the first one stays. */
  .film { overflow: hidden; }
  .strip { top: 0; left: 0; width: 100%; height: var(--tall); }
  /* Shows the pictures one after another, over and over. */
  .loop .strip { animation: play var(--time) steps(var(--frames)) infinite; }
  @keyframes play { to { transform: translateY(-100%); } }
  /* Skips the first picture, the finished one. Half the time it writes, one picture at a
     time; the writing stays a while and fades away, and it all starts again. */
  .writing { animation: dry var(--time) linear infinite; }
  .writing .strip { animation: write var(--time) steps(var(--turns), jump-none) infinite; }
  @keyframes write {
    0% { transform: translateY(calc(-100% / var(--frames))); }
    50%, 100% { transform: translateY(calc(-100% + 100% / var(--frames))); }
  }
  @keyframes dry {
    0%, 80% { opacity: 1; }
    95%, 100% { opacity: 0; }
  }

  /* ---------- Frost ---------- */
  .shine { animation: shine 4s ease-in-out infinite; }
  @keyframes shine { 50% { opacity: 0.65; } }

  /* ---------- Small things ---------- */
  .bit { z-index: 1; }

  .petals .bit, .frost .bit, .bubbles .bit {
    top: calc(var(--turn) * var(--h));
    left: calc(var(--at) * (var(--w) - 5px));
    width: 5px;
    height: 5px;
  }
  .petals .bit { animation: fall 5s linear calc(var(--turn) * -5s) infinite; --sway: 6px; --spin: 300deg; }
  .frost .bit { animation: fall 7s linear calc(var(--turn) * -7s) infinite; --sway: 3px; --spin: 0deg; }
  @keyframes fall {
    from { transform: translateY(calc(var(--turn) * -1 * var(--h) - 10px)); opacity: 0; }
    12% { opacity: 1; }
    50% { transform: translate(var(--sway), calc((0.5 - var(--turn)) * var(--h))) rotate(calc(var(--spin) / 2)); }
    88% { opacity: 1; }
    to { transform: translate(calc(-1 * var(--sway)), calc((1 - var(--turn)) * var(--h) - 6px)) rotate(var(--spin)); opacity: 0; }
  }

  .bubbles .bit { width: 7px; height: 7px; animation: rise 4.5s ease-in calc(var(--turn) * -4.5s) infinite; }
  @keyframes rise {
    from { transform: translateY(calc((1 - var(--turn)) * var(--h) - 8px)) scale(0.5); opacity: 0; }
    15% { opacity: 0.9; }
    50% { transform: translate(3px, calc((0.5 - var(--turn)) * var(--h))) scale(0.8); }
    90% { opacity: 0.9; }
    to { transform: translateY(calc(var(--turn) * -1 * var(--h) - 9px)); opacity: 0; }
  }

  .mist .bit {
    bottom: calc(var(--i) * 9px - 4px);
    left: calc(var(--at) * var(--w) - 17px);
    width: 34px;
    height: 16px;
    opacity: 0.6;
    animation: drift 6s ease-in-out calc(var(--turn) * -6s) infinite;
  }
  @keyframes drift {
    0%, 100% { transform: translateX(-5px); opacity: 0.65; }
    50% { transform: translateX(6px); opacity: 0.35; }
  }

  /* Around the edge of the book, one after another. */
  .runes .bit {
    top: -2px;
    left: -2px;
    width: 5px;
    height: 7px;
    --right: calc(var(--w) - 1px);
    --low: calc(var(--h) - 7px);
    /* Still picture: three on each side. */
    transform: translate(calc(mod(var(--i), 2) * var(--right)), calc((var(--i) + 0.5) / 6 * var(--low)));
    filter: drop-shadow(0 0 1px #000) drop-shadow(0 0 2px var(--color));
    animation: orbit 12s linear calc(var(--i) * -2s) infinite;
  }
  @keyframes orbit {
    0%, 100% { transform: translate(0, 0); }
    12% { transform: translate(var(--right), 0); }
    50% { transform: translate(var(--right), var(--low)); }
    62% { transform: translate(0, var(--low)); }
  }
</style>
