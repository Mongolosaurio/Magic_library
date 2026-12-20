<!-- A candle with a moving flame. -->
<script lang="ts">
  import { artUrl, toArt, type Grid } from '../paint/art';
  import type { Frame } from '../theme/room/candles';

  let { draw, glow }: { draw: (frame: Frame) => Grid; glow: string } = $props();

  const first = $derived(draw(0));
  const second = $derived(draw(1));
</script>

<!-- As many screen pixels per drawn pixel as the rest of the room (its --pixel). -->
<span
  class="candle"
  style:width="calc(var(--pixel, 2px) * {first.width})"
  style:height="calc(var(--pixel, 2px) * {first.height})"
  style:--first={artUrl(toArt(first))}
  style:--second={artUrl(toArt(second))}
  style:--glow={glow}
></span>

<style>
  .candle {
    position: relative;
    display: block;
    flex: none;
    filter: drop-shadow(0 0 14px var(--glow));
    animation: glow 1.3s steps(4) infinite;
  }

  /* The two flame drawings lie on top of each other; one hides at a time. */
  .candle::before, .candle::after {
    position: absolute;
    inset: 0;
    background: var(--first) 0 0 / 100% 100% no-repeat;
    content: '';
    image-rendering: pixelated;
    animation: flame 0.5s steps(1) infinite;
  }

  .candle::after {
    background-image: var(--second);
    opacity: 0;
    animation-delay: -0.25s;
  }

  @keyframes flame {
    0% { opacity: 1; }
    50% { opacity: 0; }
  }

  @keyframes glow {
    50% { filter: drop-shadow(0 0 24px var(--glow)) brightness(1.15); }
  }
</style>
