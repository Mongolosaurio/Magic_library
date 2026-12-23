<!--
  The room around the bookcase: floor, rug and furniture in the style of the theme.
  Decoration, except the magic object that opens the reading statistics and the pile of
  books on the table, which opens the list of books to read. The things at the sides appear on wide screens only, so they never cover books.
-->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import { t } from '../i18n';
  import { BOOKCASE_FRAME, ROW_WIDTH, widestRow } from '../layout/sizes';
  import { artUrl, toArt, type Grid } from '../paint/art';
  import { ambience } from '../theme/ambience';
  import { furniture } from '../theme/furniture';
  import { bookPile } from '../theme/room/bookPile';
  import { PIECE_LIMIT, type Piece } from '../theme/room/piece';
  import { pieces } from '../theme/room/pieces';
  import { sceneries, type SceneryId } from '../theme/scenery';
  import { activeTheme } from '../theme/themes';
  import { open } from '../ui.svelte';
  import Candle from './Candle.svelte';
  import Floor from './Floor.svelte';
  import Ladder from './Ladder.svelte';

  /**
   * `waiting`: how many books are on the "want to read" list. `view`: the landscape around
   * the room, if it has no walls.
   */
  let { waiting, view, children }: { waiting: number; view?: SceneryId; children: Snippet } = $props();

  let screenHeight = $state(900);

  const set = $derived(furniture[$activeTheme]);
  // A copy, because the settings change the same object: screens would not notice.
  const shown = $derived({ ...$ambience.room });
  // With a landscape there are no walls: the switch of the walls shows or hides the railing.
  const edge = $derived(view && shown.walls && shown.floor ? sceneries[view].edge() : undefined);
  const own = $derived(pieces[$activeTheme]);
  const seat = $derived(own.seat());
  const table = $derived(own.table());
  const lamp = $derived(own.lamp());
  const relic = $derived(own.relic());

  /**
   * Screen pixels per drawn pixel: the same as the books on the shelves, so the furniture
   * keeps its size next to them on any screen (between 1.25 and 2).
   */
  const pixel = $derived(widestRow(screenHeight) / ROW_WIDTH);

  /** Size and picture of a drawing. */
  const picture = (grid: Grid) =>
    `background-image: ${artUrl(toArt(grid))}; width: ${grid.width * pixel}px; height: ${grid.height * pixel}px`;

  const tableCandle = $derived(own.candle.table(0).width);

  /** Where a candle `wide` drawn pixels across stands on a piece: its middle on the spot. */
  const candleOn = ({ grid, candle }: Piece, wide: number) =>
    candle ? `left: ${(candle.x - wide / 2) * pixel}px; bottom: ${(grid.height - candle.y - 1) * pixel}px` : '';

  const pile = $derived(waiting ? bookPile(waiting, own.books) : undefined);
  /** The same for the pile of books. */
  const pileOn = ({ grid, books }: Piece, wide: number) =>
    books ? `left: ${(books.x - wide / 2) * pixel}px; bottom: ${(grid.height - books.y - 1) * pixel}px` : '';

  const sides = $derived(
    shown.chair || shown.ladder || shown.table || shown.lamps || shown.stats || $ambience.candles,
  );
</script>

<svelte:window bind:innerHeight={screenHeight} />

<div
  class="room"
  class:sides
  style:--case="{widestRow(screenHeight) + BOOKCASE_FRAME}px"
  style:--pixel="{pixel}px"
  style:--piece="{PIECE_LIMIT.width}"
>
  {#if sides}
    <!-- Beside the bookcase: lamps, and the ladder reaching down to the floor. -->
    <div class="side left" aria-hidden="true">
      {#if shown.lamps}
        <div class="hanging"><div class="piece" style={picture(lamp)}></div></div>
      {/if}
      {#if shown.ladder}
        <Ladder colors={own.ladder} {pixel} />
      {/if}
      {#if $ambience.candles}
        <!-- On the empty wall under the lamp, beside the ladder. -->
        <span class="wall-candle" class:high={!shown.lamps} class:alone={!shown.ladder}>
          <Candle draw={own.candle.wall} glow={own.candle.glow} />
        </span>
      {/if}
    </div>
  {/if}

  <div class="middle">{@render children()}</div>

  {#if sides}
    <div class="side right">
      {#if shown.lamps}
        <div class="hanging" aria-hidden="true"><div class="piece" style={picture(lamp)}></div></div>
      {/if}
      {#if shown.stats}
        <button
          class="relic"
          aria-label={$t('statistics')}
          title={$t('statistics')}
          onclick={() => open({ type: 'statistics' })}
        >
          <span class="piece" style={picture(relic)}></span>
        </button>
      {/if}
    </div>
  {/if}

  <div class="floor" class:bare={!shown.floor || view} aria-hidden="true">
    {#if edge}
      <!-- Two screen pixels per drawn pixel, like the floor. -->
      <div
        class="edge"
        style="background-image: {artUrl(toArt(edge))}; background-size: {edge.width * 2}px; height: {edge.height * 2}px"
      ></div>
    {/if}
    <Floor
      ground={{
        floor: shown.floor ? set.floor : undefined,
        rug: shown.rug ? set.rug : undefined,
        walls: shown.walls && shown.floor && !view,
      }}
    />
  </div>

  {#if sides}
    <!-- Things standing on the floor. They scroll with the room, like the floor. -->
    <div class="front left" aria-hidden="true">
      {#if shown.chair}
        <div class="standing seat">
          <div class="piece" style={picture(seat.grid)}></div>
        </div>
      {/if}
    </div>
    <div class="front right">
      {#if shown.table}
        <div class="standing table">
          <div class="piece" style={picture(table.grid)}></div>
          {#if $ambience.candles}
            <span class="placed" aria-hidden="true" style={candleOn(table, tableCandle)}>
              <Candle draw={own.candle.table} glow={own.candle.glow} />
            </span>
          {/if}
          {#if pile}
            <button
              class="pile placed"
              aria-label={$t('wanted')}
              title={$t('wanted')}
              style={pileOn(table, pile.width)}
              onclick={() => open({ type: 'wanted' })}
            >
              <span class="piece" style={picture(pile)}></span>
            </button>
          {/if}
        </div>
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

  /* The railing around an open floor. */
  .edge {
    position: absolute;
    right: 0;
    bottom: 100%;
    left: 0;
    background-position: center;
    image-rendering: pixelated;
  }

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
      /* As wide as the widest piece, and a little air. */
      --side: calc(var(--pixel) * (var(--piece) + 6));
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
    margin: 0 auto;
    background-size: 100% 100%;
    image-rendering: pixelated;
  }

  /* Lamps sway a little on their chains. */
  .hanging {
    margin-bottom: 12px;
    filter: drop-shadow(0 0 18px color-mix(in srgb, var(--spark) 70%, transparent));
    transform-origin: top center;
    animation: sway 6s ease-in-out infinite;
  }

  .right .hanging { animation-delay: -3s; }

  /* Only the drawing is seen. A faint glow says it can be clicked, a strong one that it will be. */
  .relic,
  .pile {
    padding: 4px;
    border: 0;
    background: none;
    box-shadow: none;
    cursor: pointer;
    filter: drop-shadow(0 0 6px color-mix(in srgb, var(--spark) 45%, transparent));
    transition: filter 0.2s, translate 0.2s;
  }

  /* The space around the books, easier to click, must not move them from their spot. */
  .pile { min-width: 0; min-height: 0; margin: -4px; }

  .relic:hover,
  .relic:focus-visible,
  .pile:hover,
  .pile:focus-visible {
    filter: brightness(1.15) drop-shadow(0 0 14px var(--spark));
    translate: 0 -2px;
  }

  .relic:focus-visible,
  .pile:focus-visible { outline: 2px solid var(--accent); }
  .relic .piece,
  .pile .piece { display: block; }

  .standing {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    width: calc(var(--pixel) * var(--piece));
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

  /* Fixed to the wall: below the longest lamp, left of the ladder. */
  .wall-candle {
    position: absolute;
    /* Just below the lamp (90 drawn pixels tall, and its margin). */
    top: calc(var(--pixel) * 92 + 12px);
    left: max(0px, calc(50% - var(--pixel) * 33));
  }

  .wall-candle.high { top: calc(var(--pixel) * 12); }
  .wall-candle.alone { left: calc(50% - var(--pixel) * 15.5); }

  @keyframes sway {
    50% { transform: rotate(2.5deg); }
  }
</style>
