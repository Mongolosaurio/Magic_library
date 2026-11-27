<!--
  The room around the bookcase: floor, rug and furniture in the style of the theme.
  Purely decorative. The furniture at the sides appears on wide screens only, so it
  never covers books.
-->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import { BOOKCASE_FRAME, widestRow } from '../layout/sizes';
  import { artUrl, toArt } from '../paint/art';
  import { ambience } from '../theme/ambience';
  import { furniture } from '../theme/furniture';
  import { sprite } from '../theme/pixel';
  import type { Piece } from '../theme/room/piece';
  import { pieces } from '../theme/room/pieces';
  import { theme } from '../theme/themes';
  import Candle from './Candle.svelte';
  import Floor from './Floor.svelte';
  import Ladder from './Ladder.svelte';

  let { children }: { children: Snippet } = $props();

  let screenHeight = $state(900);

  const set = $derived(furniture[$theme]);
  // A copy, because the settings change the same object: screens would not notice.
  const shown = $derived({ ...$ambience.room });
  const detailed = $derived(pieces[$theme]);
  const seat = $derived(detailed?.seat());
  const table = $derived(detailed?.table());

  /** Size and picture of a detailed drawing, two screen pixels per drawn pixel. */
  const picture = ({ grid }: Piece) =>
    `background-image: ${artUrl(toArt(grid))}; width: ${grid.width * 2}px; height: ${grid.height * 2}px`;

  /** Where a candle stands on a piece. */
  const candleOn = ({ grid, candle }: Piece) =>
    candle ? `left: ${candle.x * 2 - 11}px; bottom: ${(grid.height - candle.y) * 2 - 2}px` : '';

  const sides = $derived(
    shown.chair || shown.ladder || shown.table || shown.lamps || $ambience.candles,
  );

  /** A drawing 24 pixels wide fills its place; narrower ones keep that scale. */
  function drawing({ art, colors }: { art: string[]; colors: Record<string, string> }): string {
    const width = art[0].length;
    return `background-image: ${sprite(art, colors)}; width: ${(width / 24) * 100}%; aspect-ratio: ${width} / ${art.length}`;
  }
</script>

<svelte:window bind:innerHeight={screenHeight} />

<div class="room" class:sides style:--case="{widestRow(screenHeight) + BOOKCASE_FRAME}px">
  {#if sides}
    <!-- Beside the bookcase: lamps, and the ladder reaching down to the floor. -->
    <div class="side left" aria-hidden="true">
      {#if shown.lamps}
        <div class="hanging"><div class="piece lamp" style={drawing(set.lamp)}></div></div>
      {/if}
      {#if shown.ladder && detailed}
        <Ladder colors={detailed.ladder} />
      {:else if shown.ladder}
        <!-- One step of the ladder, repeated. -->
        <div class="ladder" style:background-image={sprite(set.ladder.art, set.ladder.colors)}></div>
      {/if}
    </div>
  {/if}

  <div class="middle">{@render children()}</div>

  {#if sides}
    <div class="side right" aria-hidden="true">
      {#if shown.lamps}
        <div class="hanging"><div class="piece lamp" style={drawing(set.lamp)}></div></div>
      {/if}
    </div>
  {/if}

  <div class="floor" class:bare={!shown.floor} aria-hidden="true">
    <Floor
      ground={{
        floor: shown.floor ? set.floor : undefined,
        rug: shown.rug ? set.rug : undefined,
        walls: shown.walls && shown.floor,
      }}
    />
  </div>

  {#if sides}
    <!-- Things standing on the floor. They scroll with the room, like the floor. -->
    <div class="front left" aria-hidden="true">
      {#if shown.chair}
        <div class="standing seat">
          {#if seat}
            <div class="piece" style={picture(seat)}></div>
          {:else}
            <div class="piece" style={drawing(set.chair)}></div>
          {/if}
        </div>
      {/if}
      {#if $ambience.candles}
        <span class="floor-candle"><Candle small={shown.chair} /></span>
      {/if}
    </div>
    <div class="front right" aria-hidden="true">
      {#if shown.table}
        <div class="standing table">
          {#if table}
            <div class="piece" style={picture(table)}></div>
            {#if $ambience.candles}
              <span class="placed" style={candleOn(table)}><Candle small /></span>
            {/if}
          {:else}
            {#if $ambience.candles}<span class="on-table"><Candle small /></span>{/if}
            <div class="piece" style={drawing(set.table)}></div>
          {/if}
        </div>
      {:else if $ambience.candles}
        <span class="floor-candle"><Candle /></span>
      {/if}
    </div>
  {/if}
</div>

<style>
  .room {
    /* How deep the floor looks, and how far in front of its back edge things stand. */
    --depth: 144px;
    --stand: 104px;
    display: grid;
    flex: 1;
    /* The middle column is as wide as the bookcase: --case, or less on small screens. */
    grid-template-columns: minmax(16px, 1fr) minmax(0, var(--case)) minmax(16px, 1fr);
    /* Spare height goes above the bookcase, so that it always stands on the floor. */
    grid-template-rows: 1fr auto auto;
  }

  .middle { position: relative; z-index: 1; grid-area: 2 / 2; min-width: 0; }
  .floor { position: relative; grid-area: 3 / 1 / auto / -1; min-width: 0; height: var(--depth); }
  .side, .front { display: none; }

  /* The skirting board, where the back wall meets the floor. */
  .floor:not(.bare)::before {
    position: absolute;
    right: 0;
    bottom: 100%;
    left: 0;
    height: 16px;
    background: linear-gradient(
      var(--wood-light) 0 2px,
      var(--wood) 2px 10px,
      var(--wood-dark) 10px 12px,
      var(--wood) 12px 14px,
      var(--wood-dark) 14px
    );
    box-shadow: 0 -2px 0 rgb(0 0 0 / 40%);
    content: '';
  }

  @media (min-width: 1200px) {
    .room.sides {
      grid-template-columns:
        minmax(16px, 1fr) var(--side) minmax(0, var(--case)) var(--side) minmax(16px, 1fr);
      --side: clamp(132px, 10vw, 168px);
    }

    .sides .middle { grid-area: 2 / 3; }

    .side {
      display: flex;
      position: relative;
      z-index: 1;
      flex-direction: column;
      align-items: center;
      padding: 0 4px;
    }

    .side.left { grid-area: 2 / 2; }
    .side.right { grid-area: 2 / 4; }

    /* Same cells as the floor, so everything keeps its place on it. */
    .front {
      display: flex;
      position: relative;
      z-index: 2;
      align-items: flex-end;
      justify-content: center;
      height: var(--depth);
      padding-bottom: calc(var(--depth) - var(--stand));
    }

    .front.left { grid-area: 3 / 2; }
    .front.right { grid-area: 3 / 4; }
  }

  .piece {
    flex: none;
    width: 100%;
    margin: 0 auto;
    background-size: 100% 100%;
    image-rendering: pixelated;
  }

  /* A chain holding each lamp, which sways a little. */
  .hanging {
    width: 100%;
    margin-bottom: 12px;
    padding-top: 36px;
    background: repeating-linear-gradient(#8a7a5a 0 4px, #2a2218 4px 8px) top center / 4px 36px no-repeat;
    filter: drop-shadow(0 0 18px color-mix(in srgb, var(--spark) 70%, transparent));
    transform-origin: top center;
    animation: sway 6s ease-in-out infinite;
  }

  .right .hanging { animation-delay: -3s; }

  /* From under the lamp down to the floor, a little behind the seat. */
  .ladder {
    flex: 1;
    width: 54%;
    min-height: 120px;
    margin-bottom: -40px;
    background-position: bottom center;
    background-repeat: repeat-y;
    background-size: 100% auto;
    image-rendering: pixelated;
  }

  .standing {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 124px;
  }

  .placed { position: absolute; }

  /* A soft shadow where the thing touches the floor. */
  .standing::before {
    position: absolute;
    right: -6px;
    bottom: -7px;
    left: -6px;
    z-index: -1;
    height: 18px;
    background: radial-gradient(closest-side, rgb(0 0 0 / 65%), transparent);
    content: '';
  }

  .on-table {
    display: flex;
    justify-content: flex-end;
    margin-bottom: -4px;
    padding-right: 10px;
  }

  .floor-candle {
    position: absolute;
    bottom: 14px;
    left: 2px;
  }

  .right .floor-candle { position: static; }

  @keyframes sway {
    50% { transform: rotate(2.5deg); }
  }
</style>
