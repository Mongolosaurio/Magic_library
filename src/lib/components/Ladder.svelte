<!-- A ladder as long as the space it is given. -->
<script lang="ts">
  import { artUrl, toArt } from '../paint/art';
  import { LONGEST, pngUrl } from '../paint/canvas';
  import { ladder, LADDER_WIDTH, type LadderColors } from '../theme/room/ladder';

  /** `pixel`: screen pixels per drawn pixel. */
  let { colors, pixel }: { colors: LadderColors; pixel: number } = $props();

  let tall = $state(0);
  const rows = $derived(Math.min(LONGEST, Math.floor(tall / pixel)));
  const image = $derived.by(() => {
    if (rows <= 20) return 'none';
    const grid = ladder(rows, colors);
    return pngUrl(grid) ?? artUrl(toArt(grid));
  });
</script>

<div class="space" bind:clientHeight={tall}>
  <div
    class="ladder"
    style:width="{LADDER_WIDTH * pixel}px"
    style:height="{rows * pixel}px"
    style:background-image={image}
  ></div>
</div>

<style>
  .space {
    position: relative;
    flex: 1;
    align-self: stretch;
    min-height: 120px;
    /* The feet reach down to the floor, a little behind the seat. */
    margin-bottom: -40px;
  }

  /* Taken out of the flow, so that its length never stretches the space. */
  .ladder {
    position: absolute;
    right: -6px;
    bottom: 0;
    background-size: 100% 100%;
    image-rendering: pixelated;
    filter: drop-shadow(-5px 2px 3px rgb(0 0 0 / 45%));
  }
</style>
