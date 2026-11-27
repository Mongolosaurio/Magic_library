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

  /** A drawing 24 pixels wide fills a whole side; narrower ones keep that scale. */
  function drawing({ art, colors }: { art: string[]; colors: Record<string, string> }): string {
    const width = art[0].length;
    return `background-image: ${sprite(art, colors)}; width: ${(width / 24) * 100}%; aspect-ratio: ${width} / ${art.length}`;
  }
</script>

<div class="room" class:sides>
  {#if sides}
    <div class="side left" aria-hidden="true">
      {#if shown.lamps}
        <div class="hanging"><div class="piece lamp" style={drawing(set.lamp)}></div></div>
      {/if}
      {#if shown.ladder}
        <!-- One step of the ladder, repeated down to the floor. -->
        <div class="ladder" style:background-image={sprite(set.ladder.art, set.ladder.colors)}></div>
      {:else}
        <div class="space"></div>
      {/if}
      {#if $ambience.candles}
        <div class="ground"><Candle /></div>
      {/if}
    </div>
  {/if}

  <div class="middle">{@render children()}</div>

  {#if sides}
    <div class="side right" aria-hidden="true">
      {#if shown.lamps}
        <div class="hanging"><div class="piece lamp" style={drawing(set.lamp)}></div></div>
      {/if}
      <div class="space"></div>
      <div class="ground">
        {#if shown.table}
          <div class="table">
            {#if $ambience.candles}<span class="on-table"><Candle small /></span>{/if}
            <div class="piece" style={drawing(set.table)}></div>
          </div>
        {:else if $ambience.candles}
          <Candle />
        {/if}
        {#if shown.chair}
          <div class="piece" style={drawing(set.chair)}></div>
        {/if}
      </div>
    </div>
  {/if}

  {#if shown.floor || shown.rug}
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
  {/if}
</div>

<style>
  .room {
    --side: 0px;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    justify-content: center;
  }

  .middle { min-width: 0; }
  .side { display: none; }

  @media (min-width: 1200px) {
    .room.sides {
      --side: clamp(104px, 9vw, 168px);
      grid-template-columns: var(--side) minmax(0, 1360px) var(--side);
    }

    .side {
      display: flex;
      position: relative;
      z-index: 1;
      flex-direction: column;
      align-items: center;
      margin-bottom: -26px;
      padding: 0 8px;
    }

    .sides .floor { margin-top: 0; }
  }

  .floor { grid-column: 1 / -1; }

  .space { flex: 1; }

  .piece {
    flex: none;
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

  .ladder {
    flex: 1;
    width: 54%;
    min-height: 200px;
    background-position: top center;
    background-repeat: repeat-y;
    background-size: 100% auto;
    image-rendering: pixelated;
  }

  /* Things on the floor stay in view while you scroll a tall bookcase. */
  .ground {
    position: sticky;
    bottom: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 100%;
    gap: 6px;
  }

  .table { width: 100%; }

  .on-table {
    display: flex;
    justify-content: flex-end;
    margin-bottom: -4px;
    padding-right: 4px;
  }

  /* Floor boards seen in perspective, a little wider than the room. */
  .floor {
    position: relative;
    height: 92px;
    margin-top: 12px;
    background: var(--floor) repeat;
    background-size: 64px 40px;
    box-shadow: inset 0 22px 24px rgb(0 0 0 / 60%), 0 0 0 3px rgb(0 0 0 / 45%);
    clip-path: polygon(2% 0, 98% 0, 100% 100%, 0 100%);
  }

  .floor.bare {
    background: none;
    box-shadow: none;
  }

  .rug {
    position: absolute;
    inset: 16px 22% 14px;
    background:
      repeating-linear-gradient(90deg, var(--thread) 0 8px, transparent 8px 24px) 0 8px / 100% 4px no-repeat,
      repeating-linear-gradient(90deg, var(--thread) 0 8px, transparent 8px 24px) 12px calc(100% - 8px) / 100% 4px no-repeat,
      repeating-linear-gradient(45deg, transparent 0 14px, color-mix(in srgb, var(--thread) 45%, transparent) 14px 18px),
      var(--cloth);
    box-shadow: inset 0 0 0 4px var(--border), inset 0 0 0 16px color-mix(in srgb, var(--cloth) 70%, #000);
    clip-path: polygon(4% 0, 96% 0, 100% 100%, 0 100%);
  }

  /* Fringes at both ends. */
  .rug::before, .rug::after {
    position: absolute;
    top: 0;
    bottom: 0;
    width: 18px;
    background: repeating-linear-gradient(var(--border) 0 3px, transparent 3px 7px);
    content: '';
  }

  .rug::before { left: 0; }
  .rug::after { right: 0; }

  @keyframes sway {
    50% { transform: rotate(2.5deg); }
  }
</style>
