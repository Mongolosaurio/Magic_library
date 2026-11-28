<!--
  The picture of a display case, filling its parent: the cabinet behind, whatever
  is inside, and the two glass doors in front.
-->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { CaseStyle } from '../data/types';
  import { CASE_BASE, CASE_POST, casePicture as picture, drawCabinet, drawDoor, topSize, type CasePaint } from '../theme/case';

  interface Props {
    /** Size of the drawing in art pixels. */
    width: number;
    height: number;
    top?: CaseStyle['top'];
    paint: CasePaint;
    /** Closed doors stay still; in a window they swing open or shut. */
    doors?: 'closed' | 'opening' | 'closing';
    children?: Snippet;
  }
  let { width, height, top = 'cornice', paint, doors = 'closed', children }: Props = $props();

  const opening = $derived({ width: width - CASE_POST * 2, height: height - topSize(top) - CASE_BASE });
  const cabinet = $derived(picture(paint, `cabinet ${width} ${height} ${top}`, () => drawCabinet(width, height, top, paint)));
  const half = $derived(Math.floor(opening.width / 2));
  const left = $derived(picture(paint, `left ${half} ${opening.height}`, () => drawDoor(half, opening.height, 'left', paint)));
  const right = $derived(
    picture(paint, `right ${opening.width - half} ${opening.height}`, () => drawDoor(opening.width - half, opening.height, 'right', paint)),
  );
  /** A length of the drawing as a share of the whole. */
  const share = (part: number, whole: number) => `${(part / whole) * 100}%`;
</script>

<div class="art" aria-hidden="true" style:background-image={cabinet}></div>
{@render children?.()}
<div
  class="doors {doors}"
  aria-hidden="true"
  style:top={share(topSize(top), height)}
  style:bottom={share(CASE_BASE, height)}
  style:left={share(CASE_POST, width)}
  style:right={share(CASE_POST, width)}
>
  <div class="door left" style:width={share(half, opening.width)} style:background-image={left}></div>
  <div class="door right" style:width={share(opening.width - half, opening.width)} style:background-image={right}></div>
</div>

<style>
  .art,
  .door {
    position: absolute;
    background-size: 100% 100%;
    image-rendering: pixelated;
  }

  .art { inset: 0; }

  /* Clicks pass through the doors. */
  .doors {
    position: absolute;
    z-index: 1;
    perspective: 700px;
    pointer-events: none;
    transition: opacity 0.2s;
  }

  .door { top: 0; bottom: 0; }
  .left { left: 0; transform-origin: left; --angle: -105deg; }
  .right { right: 0; transform-origin: right; --angle: 105deg; }

  .opening .door { visibility: hidden; animation: open-door var(--doors) ease-in-out 0.1s backwards; }
  .closing .door { animation: close-door var(--doors) ease-in-out forwards; }

  @keyframes open-door {
    from { visibility: visible; transform: rotateY(0deg); }
    99% { visibility: visible; }
    to { visibility: hidden; transform: rotateY(var(--angle)); }
  }

  @keyframes close-door {
    from { visibility: visible; transform: rotateY(var(--angle)); }
    to { visibility: visible; transform: rotateY(0deg); }
  }
</style>
