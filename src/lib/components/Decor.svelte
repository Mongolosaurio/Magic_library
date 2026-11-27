<!-- Light and floating particles. Purely decorative. -->
<script lang="ts">
  import { ambience, PARTICLES } from '../theme/ambience';
  import { activeTheme, themes } from '../theme/themes';

  // Fixed positions spread over the screen.
  const sparks = Array.from({ length: PARTICLES.many }, (_, i) => ({
    left: (i * 37 + 5) % 100,
    top: (i * 53 + 11) % 100,
    delay: (i % 7) * -1.1,
    duration: 6 + (i % 5),
  }));
</script>

<!-- A veil in the new color that fades away when the theme changes. -->
{#key $activeTheme}
  <div class="veil" aria-hidden="true"></div>
{/key}
<div class="light {$ambience.light}" aria-hidden="true"></div>
<div class="decor" aria-hidden="true">
  {#each sparks.slice(0, PARTICLES[$ambience.particles]) as spark}
    <span
      class="spark {themes[$activeTheme].particle}"
      style="left: {spark.left}%; top: {spark.top}%; animation-delay: {spark.delay}s; animation-duration: {spark.duration}s"
    ></span>
  {/each}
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

  .veil {
    position: fixed;
    inset: 0;
    z-index: 6;
    background: var(--bg);
    opacity: 0;
    pointer-events: none;
    animation: reveal 0.7s ease-out;
  }

  @keyframes reveal {
    from { opacity: 1; }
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

  @keyframes float {
    0% { transform: translate(0, 0); opacity: 0; }
    30% { opacity: 0.9; }
    100% { transform: translate(24px, -80px); opacity: 0; }
  }
</style>
