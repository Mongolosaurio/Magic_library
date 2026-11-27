<!--
  The room around the bookcase: floor, rug and furniture in the style of the theme.
  Purely decorative. The furniture at the sides appears on wide screens only, so it
  never covers books.
-->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import { artUrl, toArt } from '../paint/art';
  import { ambience } from '../theme/ambience';
  import { furniture } from '../theme/furniture';
  import { sprite } from '../theme/pixel';
  import { texture } from '../theme/textures';
  import { theme } from '../theme/themes';
  import Candle from './Candle.svelte';

  let { children }: { children: Snippet } = $props();

  const set = $derived(furniture[$theme]);
  // A copy, because the settings change the same object: screens would not notice.
  const shown = $derived({ ...$ambience.room });
  const sides = $derived(
    shown.chair || shown.ladder || shown.table || shown.lamps || $ambience.candles,
  );
  const floor = $derived(artUrl(toArt(texture(set.floorTexture, set.floor))));

  /** A drawing 24 pixels wide fills its place; narrower ones keep that scale. */
  function drawing({ art, colors }: { art: string[]; colors: Record<string, string> }): string {
    const width = art[0].length;
    return `background-image: ${sprite(art, colors)}; width: ${(width / 24) * 100}%; aspect-ratio: ${width} / ${art.length}`;
  }
</script>

<div class="room" class:sides>
  {#if sides}
    <!-- Beside the bookcase: lamps, and the ladder reaching down to the floor. -->
    <div class="side left" aria-hidden="true">
      {#if shown.lamps}
        <div class="hanging"><div class="piece lamp" style={drawing(set.lamp)}></div></div>
      {/if}
      {#if shown.ladder}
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

  <div class="floor" class:bare={!shown.floor} style:--floor={floor} aria-hidden="true">
    {#if shown.rug}
      <div
        class="rug"
        style:--cloth={set.rug[0]}
        style:--border={set.rug[1]}
        style:--thread={set.rug[2]}
      ></div>
    {/if}
  </div>

  {#if sides}
    <!-- Things standing on the floor. They scroll with the room, like the floor. -->
    <div class="front left" aria-hidden="true">
      {#if shown.chair}
        <div class="standing seat"><div class="piece" style={drawing(set.chair)}></div></div>
      {/if}
      {#if $ambience.candles}
        <span class="floor-candle"><Candle small={shown.chair} /></span>
      {/if}
    </div>
    <div class="front right" aria-hidden="true">
      {#if shown.table}
        <div class="standing table">
          {#if $ambience.candles}<span class="on-table"><Candle small /></span>{/if}
          <div class="piece" style={drawing(set.table)}></div>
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
    grid-template-columns: minmax(0, 1fr);
  }

  .middle { grid-area: 1 / 1; min-width: 0; }
  .floor { grid-area: 2 / 1; height: var(--depth); }
  .side, .front { display: none; }

  @media (min-width: 1200px) {
    .room.sides {
      grid-template-columns: var(--side) minmax(0, 1360px) var(--side);
      justify-content: center;
      --side: clamp(128px, 10vw, 168px);
    }

    .sides .middle { grid-area: 1 / 2; }
    .sides .floor { grid-area: 2 / 1 / auto / -1; }

    .side {
      display: flex;
      position: relative;
      z-index: 1;
      flex-direction: column;
      align-items: center;
      padding: 0 4px;
    }

    .side.left { grid-area: 1 / 1; }
    .side.right { grid-area: 1 / 3; }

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

    .front.left { grid-area: 2 / 1; }
    .front.right { grid-area: 2 / 3; }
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
    width: 120px;
  }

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

  /* Floor boards seen in perspective. */
  .floor {
    position: relative;
    background: var(--floor) repeat;
    background-size: 64px 40px;
    box-shadow: inset 0 22px 24px rgb(0 0 0 / 60%), 0 0 0 3px rgb(0 0 0 / 45%);
    clip-path: polygon(2% 0, 98% 0, 100% 100%, 0 100%);
  }

  /* Without a floor the room keeps its depth, so nothing else moves. */
  .floor.bare {
    background: none;
    box-shadow: none;
  }

  .rug {
    position: absolute;
    inset: 24px 22% 24px;
    background:
      repeating-linear-gradient(90deg, var(--thread) 0 8px, transparent 8px 24px) 0 8px / 100% 4px no-repeat,
      repeating-linear-gradient(90deg, var(--thread) 0 8px, transparent 8px 24px) 12px calc(100% - 8px) / 100% 4px no-repeat,
      repeating-linear-gradient(45deg, transparent 0 14px, color-mix(in srgb, var(--thread) 45%, transparent) 14px 18px),
      var(--cloth);
  }

  @keyframes sway {
    50% { transform: rotate(2.5deg); }
  }
</style>
