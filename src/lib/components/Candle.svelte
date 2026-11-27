<!-- A candle with a moving flame. -->
<script lang="ts">
  import { artUrl, toArt } from '../paint/art';
  import { candleDrawing } from '../theme/room/candle';

  let { small = false }: { small?: boolean } = $props();

  const size = $derived(small ? 'small' : 'large');
  const first = $derived(artUrl(toArt(candleDrawing(size, 0))));
  const second = $derived(artUrl(toArt(candleDrawing(size, 1))));
</script>

<span class="candle" class:small style:--first={first} style:--second={second}></span>

<style>
  /* Two screen pixels per drawn pixel, like the rest of the room. */
  .candle {
    position: relative;
    display: block;
    flex: none;
    width: 44px;
    height: 76px;
    filter: drop-shadow(0 0 14px #ffb84d);
    animation: glow 1.3s steps(4) infinite;
  }

  .small {
    width: 22px;
    height: 38px;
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
    50% { filter: drop-shadow(0 0 24px #ff9a2e) brightness(1.15); }
  }
</style>
