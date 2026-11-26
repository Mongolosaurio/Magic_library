<!-- Light, candles and floating sparks. Purely decorative. -->
<script lang="ts">
  import { ambience, PARTICLES } from '../theme/ambience';
  import { candleArt, sprite } from '../theme/pixel';

  const candle = sprite(candleArt, {
    y: '#ffd75e', o: '#ff8a2a', k: '#3a2a22', w: '#f3ead2', s: '#cbbd9c', b: '#a8803a',
  });
  // Fixed positions spread over the screen.
  const sparks = Array.from({ length: PARTICLES.many }, (_, i) => ({
    left: (i * 37 + 5) % 100,
    top: (i * 53 + 11) % 100,
    delay: (i % 7) * -1.1,
    duration: 6 + (i % 5),
  }));
</script>

<div class="light {$ambience.light}" aria-hidden="true"></div>
<div class="decor" aria-hidden="true">
  {#each sparks.slice(0, PARTICLES[$ambience.particles]) as spark}
    <span
      class="spark"
      style="left: {spark.left}%; top: {spark.top}%; animation-delay: {spark.delay}s; animation-duration: {spark.duration}s"
    ></span>
  {/each}
  {#if $ambience.candles}
    <span class="candle left" style:background-image={candle}></span>
    <span class="candle right" style:background-image={candle}></span>
  {/if}
</div>

<style>
  .decor {
    position: fixed;
    inset: 0;
    overflow: hidden;
    pointer-events: none;
  }

  /* A veil over the library. Clicks pass through it. */
  .light {
    position: fixed;
    inset: 0;
    z-index: 5;
    pointer-events: none;
  }

  .dim {
    background: radial-gradient(ellipse at 50% 40%, rgb(0 0 12 / 20%) 20%, rgb(0 0 12 / 65%) 90%);
  }

  .bright {
    background: radial-gradient(ellipse at 50% 30%, #ffe9b8, #8a7650);
    mix-blend-mode: soft-light;
  }

  .spark {
    position: absolute;
    width: 4px;
    height: 4px;
    background: var(--spark);
    opacity: 0;
    animation: float 8s steps(24) infinite;
  }

  .candle {
    position: absolute;
    bottom: 8px;
    width: 42px;
    height: 60px;
    background-size: contain;
    background-repeat: no-repeat;
    filter: drop-shadow(0 0 14px #ffb84d);
    animation: flicker 1.3s steps(4) infinite;
  }

  .left { left: 8px; }
  .right { right: 8px; animation-delay: -0.6s; }

  /* On narrow screens the candles would cover the books. */
  @media (max-width: 1100px) {
    .candle { display: none; }
  }

  @keyframes float {
    0% { transform: translate(0, 0); opacity: 0; }
    30% { opacity: 0.9; }
    100% { transform: translate(24px, -80px); opacity: 0; }
  }

  @keyframes flicker {
    50% { filter: drop-shadow(0 0 24px #ff9a2e) brightness(1.15); }
  }
</style>
