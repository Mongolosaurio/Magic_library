<!-- Floor and rug, painted pixel by pixel to fit the width of the room. -->
<script lang="ts">
  import { drawGround, GROUND_HEIGHT, type Ground } from '../theme/room/ground';

  let { ground }: { ground: Ground } = $props();

  let wide = $state(0);
  let canvas: HTMLCanvasElement;
  // Two screen pixels per drawn pixel, like the wood of the bookcase.
  const columns = $derived(Math.ceil(wide / 2));

  $effect(() => {
    if (!columns) return;
    const grid = drawGround(columns, ground);
    canvas.width = grid.width;
    canvas.height = grid.height;
    const image = new ImageData(grid.width, grid.height);
    const colors = new Map<string, number[]>();
    grid.cells.forEach((color, index) => {
      if (!color) return;
      let rgb = colors.get(color);
      if (!rgb) {
        rgb = [1, 3, 5].map((at) => parseInt(color.slice(at, at + 2), 16));
        colors.set(color, rgb);
      }
      image.data.set([rgb[0], rgb[1], rgb[2], 255], index * 4);
    });
    canvas.getContext('2d')!.putImageData(image, 0, 0);
  });
</script>

<div bind:clientWidth={wide}>
  <canvas bind:this={canvas} style:height="{GROUND_HEIGHT * 2}px" class:bare={!ground.floor}></canvas>
</div>

<style>
  canvas {
    display: block;
    width: 100%;
    image-rendering: pixelated;
    box-shadow: 0 0 0 3px rgb(0 0 0 / 45%);
  }

  .bare { box-shadow: none; }
</style>
