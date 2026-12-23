<!--
  The ink effect on a book: a few brushes, each writing a character somewhere, letting it
  dry and fade, and starting another one in a new place. No two turns are alike.
-->
<script lang="ts">
  import type { Drawing } from '../theme/effectArt';
  import { INK_BOX, INK_CHARACTERS, inkSpot, type Spot } from '../theme/inkArt';

  let { drawing, width, height }: { drawing: Drawing<string>; width: number; height: number } = $props();

  interface Brush extends Spot {
    character: number;
    /** How long its turn takes, and how far into it the brush starts, in seconds. */
    seconds: number;
    start: number;
  }

  let brushes = $state<Brush[]>([]);

  /** A new character for a brush, different from those already on the book. */
  function next(others: Brush[]): Spot & { character: number } {
    const free = Array.from({ length: INK_CHARACTERS }, (_, i) => i).filter((i) => others.every((b) => b.character !== i));
    return { ...inkSpot(width, height, others), character: free[Math.floor(Math.random() * free.length)] };
  }

  // Bigger books have more brushes. Their turns differ in length, so they never fall in step.
  $effect.pre(() => {
    const count = Math.max(3, Math.min(5, Math.round((width * height) / 1300)));
    const made: Brush[] = [];
    for (let i = 0; i < count; i++) {
      made.push({ ...next(made), seconds: 7 + Math.random() * 3, start: ((i + Math.random()) / count) * 7 });
    }
    brushes = made;
  });

  function again(event: AnimationEvent, brush: Brush) {
    // The strip inside also ends its turn: only the box counts.
    if (event.target === event.currentTarget) Object.assign(brush, next(brushes.filter((b) => b !== brush)));
  }
</script>

<i class="seal" style:background-image={drawing.pictures.seal}></i>
{#each brushes as brush, i (i)}
  <i
    class="character"
    style:left="{brush.x}px"
    style:top="{brush.y}px"
    style:--box="{INK_BOX}px"
    style:--frames={drawing.film?.frames}
    style:--tall="{drawing.film?.tall}px"
    style:--time="{brush.seconds}s"
    style:--start="{-brush.start}s"
    onanimationiteration={(event) => again(event, brush)}
  ><i class="strip" style:background-image={drawing.pictures[`character${brush.character}`]}></i></i>
{/each}

<style>
  i { position: absolute; display: block; background: 0 0 / 100% 100% no-repeat; image-rendering: pixelated; }

  /* Over the spine but under its title, and a little faded, so the title stays readable. */
  .seal, .character { z-index: 0; opacity: 0.88; }
  .seal { left: 3px; bottom: 3px; width: 7px; height: 7px; }

  .character { width: var(--box); height: var(--box); overflow: hidden; animation: dry var(--time) linear var(--start) infinite; }
  /* The last picture is the finished character: the one that stays without animations. */
  .strip {
    top: 0;
    left: 0;
    width: 100%;
    height: var(--tall);
    transform: translateY(calc(-100% + 100% / var(--frames)));
    animation: write var(--time) steps(var(--frames), jump-none) var(--start) infinite;
  }
  /* It waits a moment on the empty picture, while the brush changes place. */
  @keyframes write {
    0%, 4% { transform: translateY(0); }
    38%, 100% { transform: translateY(calc(-100% + 100% / var(--frames))); }
  }
  @keyframes dry {
    0%, 72% { opacity: 0.88; }
    94%, 100% { opacity: 0; }
  }
</style>
