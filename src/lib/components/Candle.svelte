<!-- A candle with a moving flame. -->
<script lang="ts">
  import { candleArt, sprite } from '../theme/pixel';

  let { small = false }: { small?: boolean } = $props();

  const [first, second] = candleArt.map((art) =>
    sprite(art, {
      y: '#ffd75e', o: '#ff8a2a', r: '#fff3c4', k: '#3a2a22',
      w: '#f3ead2', s: '#d6c8a6', d: '#a8987a', g: '#e3b23c', b: '#a8803a',
    }),
  );
</script>

<span class="candle" class:small style:--first={first} style:--second={second}></span>

<style>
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
    width: 26px;
    height: 44px;
  }

  /* The two flame drawings lie on top of each other; one hides at a time. */
  .candle::before, .candle::after {
    position: absolute;
    inset: 0;
    background: var(--first) bottom / contain no-repeat;
    content: '';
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
