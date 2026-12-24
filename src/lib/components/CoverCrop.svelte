<!--
  Choose which part of a picture is the cover: drag to move it, zoom with the slider, the
  wheel or two fingers. It opens on top of a form, and must stay outside its <form>.
-->
<script lang="ts">
  import { onDestroy, untrack } from 'svelte';
  import { t } from '../i18n';
  import { cutCover, type Picture } from '../paint/coverFile';
  import { moveView, shownPart, startView, ZOOM, zoomView } from '../paint/crop';
  import Modal from './Modal.svelte';

  let { picture, onsave, onclose }: {
    picture: Picture;
    onsave: (cover: Blob) => void;
    onclose: () => void;
  } = $props();

  let view = $state.raw(untrack(() => startView(picture)));
  let working = $state(false);
  let failed = $state(false);
  let frame: HTMLDivElement;

  const part = $derived(shownPart(picture, view));

  onDestroy(untrack(() => picture.forget));

  /** The fingers (or the mouse) on the picture, each where it was last seen. */
  const fingers = new Map<number, { x: number; y: number }>();

  /** A point of the screen as a part of the cover: 0 to 1 on each side. */
  function spot(event: MouseEvent) {
    const box = frame.getBoundingClientRect();
    return { x: (event.clientX - box.left) / box.width, y: (event.clientY - box.top) / box.height };
  }

  /** Where the fingers are as a whole, and how far apart. */
  function grip() {
    const [a, b = a] = [...fingers.values()];
    const { width, height } = frame.getBoundingClientRect();
    return {
      x: (a.x + b.x) / 2,
      y: (a.y + b.y) / 2,
      apart: Math.hypot((a.x - b.x) * width, (a.y - b.y) * height),
    };
  }

  function pointerdown(event: PointerEvent) {
    if (event.button !== 0 || fingers.size === 2) return;
    frame.setPointerCapture(event.pointerId);
    fingers.set(event.pointerId, spot(event));
  }

  function pointermove(event: PointerEvent) {
    if (!fingers.has(event.pointerId)) return;
    const before = grip();
    fingers.set(event.pointerId, spot(event));
    const now = grip();
    view = moveView(picture, view, now.x - before.x, now.y - before.y);
    if (before.apart && now.apart) view = zoomView(picture, view, (view.zoom * now.apart) / before.apart, now);
  }

  function pointerup(event: PointerEvent) {
    fingers.delete(event.pointerId);
  }

  function wheel(event: WheelEvent) {
    event.preventDefault();
    // Two fingers on a touchpad arrive as a wheel with Ctrl, in much smaller steps.
    const step = event.ctrlKey ? 0.01 : 0.0015;
    view = zoomView(picture, view, view.zoom * Math.exp(-event.deltaY * step), spot(event));
  }

  const STEP = 0.05;
  const ARROWS: Record<string, [number, number]> = {
    ArrowLeft: [STEP, 0], ArrowRight: [-STEP, 0], ArrowUp: [0, STEP], ArrowDown: [0, -STEP],
  };

  function keydown(event: KeyboardEvent) {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const arrow = ARROWS[event.key];
    if (arrow) view = moveView(picture, view, ...arrow);
    else if (event.key === '+') view = zoomView(picture, view, view.zoom * 1.1);
    else if (event.key === '-') view = zoomView(picture, view, view.zoom / 1.1);
    else return;
    event.preventDefault();
  }

  async function save() {
    working = true;
    const cover = await cutCover(picture, view);
    working = false;
    failed = !cover;
    if (!cover) return;
    onsave(cover);
    onclose();
  }
</script>

<Modal title={$t('cropCover')} {onclose}>
  <div class="stack">
    <p class="muted">{$t('cropHelp')}</p>
    <!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
    <div
      class="frame"
      bind:this={frame}
      role="application"
      aria-label={$t('cropKeys')}
      tabindex="0"
      onpointerdown={pointerdown}
      onpointermove={pointermove}
      onpointerup={pointerup}
      onpointercancel={pointerup}
      onwheel={wheel}
      onkeydown={keydown}
    >
      <img
        src={picture.image.src}
        alt=""
        draggable="false"
        style:width="{(picture.width / part.width) * 100}%"
        style:height="{(picture.height / part.height) * 100}%"
        style:left="{(-part.x / part.width) * 100}%"
        style:top="{(-part.y / part.height) * 100}%"
      />
    </div>
    <label>
      {$t('cropZoom')}
      <input
        type="range" {...ZOOM} step="0.01" value={view.zoom}
        oninput={(event) => (view = zoomView(picture, view, event.currentTarget.valueAsNumber))}
      />
    </label>
    {#if failed}
      <p class="muted" role="alert">{$t('coverUnreadable')}</p>
    {/if}
    <div class="actions end">
      <button onclick={onclose}>{$t('cancel')}</button>
      <button class="primary" disabled={working} onclick={save}>{$t('cropUse')}</button>
    </div>
  </div>
</Modal>

<style>
  /* As big as fits with the slider and the buttons still in view. */
  .frame {
    position: relative;
    justify-self: center;
    width: min(320px, 100%, max(140px, (100dvh - 330px) * 0.7));
    aspect-ratio: 7 / 10;
    overflow: hidden;
    outline: 3px solid var(--wood-dark);
    background: #fff;
    cursor: grab;
    touch-action: none;
    user-select: none;
  }

  .frame:active { cursor: grabbing; }
  .frame:focus-visible { outline-color: var(--accent); }

  img {
    position: absolute;
    max-width: none;
    image-rendering: auto;
    pointer-events: none;
  }
</style>
