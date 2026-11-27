<!-- Floor and rug, painted pixel by pixel to fit the width of the room. -->
<script lang="ts">
  import { paintCanvas } from '../paint/canvas';
  import { drawGround, GROUND_HEIGHT, type Ground } from '../theme/room/ground';

  let { ground }: { ground: Ground } = $props();

  let wide = $state(0);
  let canvas: HTMLCanvasElement;
  // Two screen pixels per drawn pixel, like the wood of the bookcase.
  const columns = $derived(Math.ceil(wide / 2));

  $effect(() => {
    if (columns) paintCanvas(canvas, drawGround(columns, ground));
  });
</script>

<div bind:clientWidth={wide}>
  <canvas bind:this={canvas} style:height="{GROUND_HEIGHT * 2}px"></canvas>
</div>

<style>
  canvas {
    display: block;
    width: 100%;
    image-rendering: pixelated;
  }
</style>
