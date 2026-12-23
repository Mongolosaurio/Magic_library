<!--
  A landscape behind the bookcase, for the themes that have one. It stays in its place
  while the shelves scroll, as things far away do. Purely decorative.
-->
<script lang="ts">
  import { paintCanvas, paintNumbers } from '../paint/canvas';
  import type { Grid } from '../paint/art';
  import type { Scenery } from '../theme/scenery';

  let { scenery }: { scenery: Scenery } = $props();

  let wide = $state(0);
  let tall = $state(0);
  let sky: HTMLCanvasElement;
  // Two screen pixels per drawn pixel, like the floor.
  const columns = $derived(Math.ceil(wide / 2));
  const rows = $derived(Math.ceil(tall / 2));
  const layers = $derived(scenery.layers.map((layer) => ({ ...layer, art: layer.draw() })));

  $effect(() => {
    if (columns && rows) paintNumbers(sky, columns, rows, (pixels) => scenery.paintSky(columns, rows, pixels));
  });

  const show = (canvas: HTMLCanvasElement, art: Grid) => paintCanvas(canvas, art);
  /** Enough turns to fill the window while one of them leaves it. */
  const turns = (art: Grid) => Math.ceil(wide / (art.width * 2)) + 1;
</script>

<div class="scenery" aria-hidden="true" bind:clientWidth={wide} bind:clientHeight={tall}>
  <canvas class="sky" bind:this={sky}></canvas>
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
  .sky { width: 100%; height: 100%; }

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

  @keyframes drift {
    to { transform: translateX(var(--turn)); }
  }
</style>
