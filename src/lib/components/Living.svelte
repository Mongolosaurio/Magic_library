<!-- Something alive in the landscape, painted again many times a second while it is on screen. -->
<script lang="ts">
  import type { Actor } from '../theme/scenery';

  let { actor, seed, width, height }: { actor: Actor; seed: number; width: number; height: number } = $props();

  let canvas: HTMLCanvasElement;
  /** Pictures a second: fluid, and light for the computer. */
  const PICTURES = 20;

  $effect(() => {
    const paint = actor.make(seed, width, height);
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d')!;
    const image = new ImageData(width, height);
    const pixels = new Uint32Array(image.data.buffer);
    const show = (seconds: number) => {
      pixels.fill(0);
      paint(seconds, pixels);
      context.putImageData(image, 0, 0);
    };
    show(0);
    if (actor.still || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let last = 0;
    let next = requestAnimationFrame(function turn(now) {
      next = requestAnimationFrame(turn);
      // A little less than the pause, because screens are never exactly on time.
      if (now - last < 1000 / PICTURES - 4) return;
      last = now;
      show(now / 1000);
    });
    return () => cancelAnimationFrame(next);
  });
</script>

<canvas bind:this={canvas} style:width="{width * 2}px" style:height="{height * 2}px"></canvas>

<style>
  canvas { display: block; image-rendering: pixelated; }
</style>
