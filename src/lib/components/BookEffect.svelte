<!--
  A magic effect around a book: pictures behind and in front of it, that only move or
  fade. Without animations (reduced motion) each one stays as a still picture.
-->
<script lang="ts">
  import { dragging } from '../drag/drag.svelte';
  import { inView } from '../onScreen';
  import { effectPictures, FRAME_GAP, RISE, SIDE, type DrawnEffect } from '../theme/effectArt';
  import { FLAME_FRAMES } from '../theme/flameArt';
  import { INK_STEPS } from '../theme/inkArt';
  import { LIGHTNING_FRAMES } from '../theme/lightningArt';
  import { SHADOW_FRAMES } from '../theme/shadowArt';
  import type { TitleArea } from '../theme/spine';

  let { effect, color, width, height, area }: {
    effect: DrawnEffect; color: string; width: number; height: number; area: TitleArea;
  } = $props();

  /** Off the screen there is nothing to draw or move: big libraries stay fast. */
  let visible = $state(false);
  const pictures = $derived(effectPictures(effect, { width, height, area }, color));
  /** Where each small thing starts across the book (0 to 1) and how far into its turn. */
  const BITS = [[0.1, 0], [0.75, 0.45], [0.42, 0.75], [0.95, 0.2], [0.25, 0.6], [0.6, 0.3]];
  const counts: Partial<Record<DrawnEffect, number>> = { frost: 3, mist: 4, runes: 6, petals: 5, bubbles: 6 };
  const bits = $derived(BITS.slice(0, counts[effect] ?? 0));
</script>

{#snippet sheet(picture: string, name: string)}
  <i class="sheet {name}" style:background-image={pictures[picture]}></i>
{/snippet}

<div class="effect {effect}" class:held={dragging() !== null} aria-hidden="true" use:inView={(now) => (visible = now)} style:--color={color} style:--w="{width}px" style:--h="{height}px" style:--side="{SIDE}px" style:--rise="{RISE}px" style:--gap="{FRAME_GAP}px">
  {#if visible}
    {#if effect === 'flames'}
      <i class="sheet back film" style:--frames={FLAME_FRAMES}><i class="frames play" style:background-image={pictures.back}></i></i>
      <i class="sheet film" style:--frames={FLAME_FRAMES}><i class="frames play" style:background-image={pictures.front}></i></i>
    {:else if effect === 'shadow'}
      <i class="sheet film" style:--frames={SHADOW_FRAMES}><i class="frames ooze" style:background-image={pictures.front}></i></i>
    {:else if effect === 'lightning'}
      <i class="sheet back film" style:--frames={LIGHTNING_FRAMES}><i class="frames strikes" style:background-image={pictures.back}></i></i>
      <i class="sheet film" style:--frames={LIGHTNING_FRAMES}><i class="frames strikes" style:background-image={pictures.front}></i></i>
    {:else if effect === 'frost'}
      {@render sheet('frost', 'shine')}
    {:else if effect === 'ink'}
      <i class="sheet back film writing" style:--frames={INK_STEPS + 1}><i class="frames" style:background-image={pictures.back}></i></i>
      <i class="sheet film writing" style:--frames={INK_STEPS + 1}><i class="frames" style:background-image={pictures.front}></i></i>
    {/if}
    {#each bits as [at, turn], i (i)}
      <i
        class="bit"
        style:background-image={effect === 'runes' && i % 2 ? pictures.other : pictures.bit}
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
  /* A tall picture with several drawings, one under the other. The box hides all but one;
     moving the picture up shows the next. Empty rows (--gap) keep them apart.
     Without animations the first one stays. */
  .film { overflow: hidden; }
  .frames { top: 0; left: 0; width: 100%; height: calc((100% + var(--gap)) * var(--frames)); }
  /* Shows the drawings one after another, over and over. */
  .play { animation: play 0.9s steps(var(--frames)) infinite; }
  @keyframes play { to { transform: translateY(-100%); } }

  /* ---------- Shadow: a slow, thick liquid ---------- */
  .ooze { animation: play 3.6s steps(var(--frames)) infinite; }

  /* ---------- Frost and lightning ---------- */
  .shine { animation: shine 4s ease-in-out infinite; }
  @keyframes shine { 50% { opacity: 0.65; } }
  /* Three strikes, each a flash, a dimmer moment and darkness. */
  .strikes { animation: play 2.6s steps(var(--frames)) infinite; }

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

  /* ---------- Ink ---------- */
  /* The brush writes for 4 s, one picture at a time (20 steps, as INK_STEPS says), the
     writing stays a while and fades away, and it all starts again. */
  .writing { animation: dry 8s linear infinite; }
  .writing .frames { animation: write 8s infinite; }
  @keyframes write {
    0% { transform: translateY(calc(-100% / var(--frames))); animation-timing-function: steps(20, jump-none); }
    50%, 100% { transform: translateY(calc(-100% + 100% / var(--frames))); }
  }
  @keyframes dry {
    0%, 80% { opacity: 1; }
    95%, 100% { opacity: 0; }
  }
</style>
