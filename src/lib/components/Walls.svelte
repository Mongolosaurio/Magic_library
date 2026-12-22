<!--
  The side walls of the room. They cover the whole height of the page and end on
  the floor, which is always at its bottom. Purely decorative.
-->
<script lang="ts">
  import { untrack } from 'svelte';
  import { artKey, toGrid, type PixelArt } from '../paint/art';
  import { paintNumbers } from '../paint/canvas';
  import { ambience } from '../theme/ambience';
  import { sideWidth } from '../theme/room/projection';
  import { paintSideWall, sideWallSize } from '../theme/room/sidewall';
  import { activeTheme, themes } from '../theme/themes';

  /** The wall painted by the user, if any. */
  let { wall }: { wall: PixelArt | undefined } = $props();

  let wide = $state(0);
  let tall = $state(0);
  let left = $state<HTMLCanvasElement>();
  let right = $state<HTMLCanvasElement>();

  // A copy, because the settings change the same object: screens would not notice.
  const room = $derived({ ...$ambience.room });
  const shown = $derived(room.walls && room.floor && sideWidth(wide / 2) > 0);
  // Drawing is slow on a tall page: the height goes up in steps, so small changes
  // (a new row, editing on or off) do not repaint. The drawing sticks to the bottom.
  const STEP = 600;
  // Browsers cannot make longer canvases: above it, only the back wall shows.
  const LONGEST = 60_000;
  const drawnHeight = $derived(Math.min(LONGEST, Math.ceil(tall / STEP) * STEP));
  // After every save the painted wall is a new object with the same pixels.
  const wallKey = $derived(wall ? artKey(wall) : '');

  $effect(() => {
    if (!shown || !left || !right) return;
    const { colors, wallpaper } = themes[$activeTheme];
    const painted = wallKey && untrack(() => wall);
    const scene = {
      width: wide / 2,
      height: drawnHeight / 2,
      tile: painted ? toGrid(painted) : wallpaper,
      background: colors.bg,
      skirting: { wood: colors.wood, light: colors['wood-light'], dark: colors['wood-dark'] },
    };
    for (const [canvas, side] of [[left, 'left'], [right, 'right']] as const) {
      const { width, height } = sideWallSize(scene);
      paintNumbers(canvas, width, height, (pixels) => paintSideWall(side, scene, pixels));
      canvas.style.width = `${width * 2}px`;
      canvas.style.height = `${height * 2}px`;
    }
  });
</script>

<div class="walls" aria-hidden="true" bind:clientWidth={wide} bind:clientHeight={tall}>
  {#if shown}
    <canvas class="left" bind:this={left}></canvas>
    <canvas class="right" bind:this={right}></canvas>
  {/if}
</div>

<style>
  .walls {
    position: absolute;
    inset: 0;
    overflow: hidden;
    pointer-events: none;
  }

  canvas {
    position: absolute;
    bottom: 0;
    image-rendering: pixelated;
  }

  .left { left: 0; }
  .right { right: 0; }
</style>
