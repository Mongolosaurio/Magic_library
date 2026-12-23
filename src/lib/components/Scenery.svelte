<!--
  A landscape behind the bookcase, for the themes that have one. It stays in its place
  while the shelves scroll, as things far away do. Purely decorative.
-->
<script lang="ts">
  import { untrack } from 'svelte';
  import { paintCanvas, paintNumbers } from '../paint/canvas';
  import type { Grid } from '../paint/art';
  import type { Scenery } from '../theme/scenery';
  import type { Sheet } from '../theme/scenery/tools';
  import Living from './Living.svelte';
  import Visitors from './Visitors.svelte';

  let { scenery }: { scenery: Scenery } = $props();

  let wide = $state(0);
  let tall = $state(0);
  // While the window changes size nothing is painted: only when it settles.
  let size = $state.raw({ wide: 0, tall: 0 });
  $effect(() => {
    const now = { wide, tall };
    // Without `untrack`, each new size would start this again, painting forever.
    const wait = setTimeout(() => (size = now), untrack(() => size.wide) ? 150 : 0);
    return () => clearTimeout(wait);
  });
  // Two screen pixels per drawn pixel, like the floor.
  const columns = $derived(Math.ceil(size.wide / 2));
  const rows = $derived(Math.ceil(size.tall / 2));
  const layers = $derived(scenery.layers.map((layer) => ({ ...layer, art: layer.draw(rows) })));

  /** Paints a canvas as big as the window. */
  const still = (canvas: HTMLCanvasElement, paint: (sheet: Sheet) => void) =>
    paintNumbers(canvas, columns, rows, (pixels) => paint({ width: columns, height: rows, pixels }));
  const show = (canvas: HTMLCanvasElement, art: Grid) => paintCanvas(canvas, art);
  /** Enough turns to fill the window while one of them leaves it. */
  const turns = (art: Grid) => Math.ceil(size.wide / (art.width * 2)) + 1;
</script>

<div class="scenery" aria-hidden="true" bind:clientWidth={wide} bind:clientHeight={tall}>
  {#if columns && rows}
  {#key [scenery, size]}
  <canvas class="still" use:still={scenery.paintBack}></canvas>
  {#each layers as { art, top, below, seconds, opacity }}
    <!-- Whole art pixels from the top, so that the pixels of all layers line up. -->
    <div class="layer" style:top="{Math.round(rows * top) * 2}px" style:opacity>
      <div
        class="drift"
        style:--turn="{art.width * -2}px"
        style:animation-duration="{seconds}s"
        style:animation-timing-function="steps({art.width * 2})"
      >
        {#each { length: turns(art) } as _}
          <canvas use:show={art} style:width="{art.width * 2}px" style:height="{art.height * 2}px"></canvas>
        {/each}
      </div>
      {#if below}<div class="below" style:background={below}></div>{/if}
    </div>
  {/each}
  {#if scenery.visitors}
    {#each scenery.visitors.lanes as lane, i}
      <Visitors actors={scenery.visitors.actors} {lane} wide={size.wide} {rows} first={0.12 + i * 0.6} />
    {/each}
  {/if}
  {#if scenery.paintFront}<canvas class="still" use:still={scenery.paintFront}></canvas>{/if}
  {#each scenery.fixtures ?? [] as { actor, place, glow }, i}
    {@const spot = place(columns, rows)}
    <div
      class="fixture"
      class:glow
      style:left="{spot.x * 2}px"
      style:top="{spot.y * 2}px"
      style:animation-duration={glow && `${glow}s`}
    >
      <Living {actor} seed={i + 1} width={spot.width} height={spot.height} />
    </div>
  {/each}
  {/key}
  {/if}
</div>

<style>
  .scenery {
    position: fixed;
    /* Behind everything, but in front of the wallpaper. */
    z-index: -1;
    top: 0;
    left: 0;
    width: 100%;
    /* On phones, the height without the address bar: hiding it does not repaint. */
    height: 100lvh;
    overflow: hidden;
    pointer-events: none;
  }

  canvas { display: block; flex: none; image-rendering: pixelated; }
  .still { position: absolute; inset: 0; width: 100%; height: 100%; }
  .fixture { position: absolute; }
  .glow { animation: glow ease-in-out infinite; }

  .layer {
    position: absolute;
    bottom: 0;
    left: 0;
    display: flex;
    flex-direction: column;
    width: 100%;
  }

  .drift {
    display: flex;
    flex: none;
    width: max-content;
    animation: drift linear infinite;
    will-change: transform;
  }

  .below { flex: 1; }

  @keyframes glow {
    50% { opacity: 0.35; }
  }

  @keyframes drift {
    to { transform: translateX(var(--turn)); }
  }
</style>
