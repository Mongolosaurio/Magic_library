<!-- Light, candles and floating sparks. Purely decorative. -->
<script lang="ts">
  import { ambience, PARTICLES } from '../theme/ambience';
  import { candleArt, sprite } from '../theme/pixel';
  import { theme, themes } from '../theme/themes';

  const [candle, flicker] = candleArt.map((art) =>
    sprite(art, {
      y: '#ffd75e', o: '#ff8a2a', r: '#fff3c4', k: '#3a2a22',
      w: '#f3ead2', s: '#d6c8a6', d: '#a8987a', g: '#e3b23c', b: '#a8803a',
    }),
  );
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
      class="spark {themes[$theme].particle}"
      style="left: {spark.left}%; top: {spark.top}%; animation-delay: {spark.delay}s; animation-duration: {spark.duration}s"
    ></span>
  {/each}
  {#if $ambience.candles}
    {#each ['left', 'right'] as side}
      <span class="candle {side}" style:--first={candle} style:--second={flicker}></span>
    {/each}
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

  /* Embers rise from below, wavering. */
  .ember {
    width: 5px;
    height: 5px;
    box-shadow: 0 0 6px 2px #ff5a1e;
    animation-name: rise;
  }

  /* Petals fall, turning over. */
  .petal {
    width: 9px;
    height: 7px;
    border-radius: 80% 0;
    animation-name: fall;
    animation-timing-function: linear;
  }

  /* Soft lights drifting. */
  .mote {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    box-shadow: 0 0 10px 4px var(--spark);
    animation-name: drift;
    animation-timing-function: ease-in-out;
  }

  @keyframes rise {
    0% { transform: translate(0, 60px); opacity: 0; }
    20% { opacity: 1; }
    60% { transform: translate(-14px, -60px); }
    100% { transform: translate(10px, -170px); opacity: 0; }
  }

  @keyframes fall {
    0% { transform: translate(0, -80px) rotate(0deg); opacity: 0; }
    15% { opacity: 0.9; }
    50% { transform: translate(40px, 40px) rotate(200deg); }
    100% { transform: translate(10px, 180px) rotate(420deg); opacity: 0; }
  }

  @keyframes drift {
    0%, 100% { transform: translate(0, 0); opacity: 0.15; }
    50% { transform: translate(26px, -34px); opacity: 0.85; }
  }

  .candle {
    position: absolute;
    bottom: 8px;
    width: 44px;
    height: 76px;
    filter: drop-shadow(0 0 14px #ffb84d);
    animation: glow 1.3s steps(4) infinite;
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

  .left { left: 8px; }
  .right { right: 8px; animation-delay: -0.6s; }
  .right::before { animation-delay: -0.13s; }
  .right::after { animation-delay: -0.38s; }

  /* On narrow screens the candles would cover the books. */
  @media (max-width: 1500px) {
    .candle { display: none; }
  }

  @keyframes float {
    0% { transform: translate(0, 0); opacity: 0; }
    30% { opacity: 0.9; }
    100% { transform: translate(24px, -80px); opacity: 0; }
  }

  @keyframes glow {
    50% { filter: drop-shadow(0 0 24px #ff9a2e) brightness(1.15); }
  }
</style>
