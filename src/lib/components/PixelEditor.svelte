<!-- A small paint program. It opens on top of whatever is using it. -->
<script lang="ts">
  import { untrack } from 'svelte';
  import { t } from '../i18n';
  import { artUrl, blank, resize, toArt, toGrid, type Grid, type PixelArt } from '../paint/art';
  import * as tools from '../paint/tools';
  import type { Point } from '../paint/tools';
  import { confirmAction } from '../ui.svelte';
  import Modal from './Modal.svelte';

  let {
    title,
    art,
    width,
    height,
    starter,
    tile = false,
    onsave,
    onclose,
  }: {
    title: string;
    /** The drawing saved now, if there is one. */
    art: PixelArt | undefined;
    width: number;
    height: number;
    /** A drawing that looks like the design used when there is no art. */
    starter: (width: number, height: number) => Grid;
    /** For repeating patterns: the preview shows several side by side. */
    tile?: boolean;
    onsave: (art: PixelArt | undefined) => void;
    onclose: () => void;
  } = $props();

  const toolNames = ['pencil', 'eraser', 'fill', 'picker', 'line', 'rectangle', 'pan'] as const;
  const swatches = [
    '#000000', '#ffffff', '#8a8a8a', '#4a2e1c', '#8b5a2b', '#d9b383', '#c0392b', '#e67e22',
    '#f4c95d', '#7bbf4e', '#2f6b46', '#3fc1c0', '#2e6fbd', '#23233f', '#7d4fb0', '#e27bb1',
  ];

  // The editor works on its own copy; the sizes do not change while it is open.
  const start = untrack(() =>
    art ? resize(toGrid(art), width, height) : starter(width, height),
  );

  let history = $state.raw(tools.startHistory(start));
  /** The line or rectangle being drawn, not yet part of the history. */
  let draft = $state.raw<Grid>();
  let tool = $state<(typeof toolNames)[number]>('pencil');
  let color = $state('#f4c95d');
  let mirror = $state(false);
  let showGrid = $state(true);
  let zoom = $state(
    untrack(() => Math.max(4, Math.min(16, Math.floor(280 / width), Math.floor(420 / height)))),
  );
  let cursor = $state<Point>();
  let canvas: HTMLCanvasElement;
  let stroke: { from: Point; last: Point } | undefined;

  const shown = $derived(draft ?? history.present);
  const preview = $derived(artUrl(toArt(shown)));
  const used = $derived(
    [...new Set(shown.cells)].filter((c) => c && !swatches.includes(c)).slice(0, 16),
  );
  const changed = $derived(history.present !== start);

  $effect(() => {
    const context = canvas.getContext('2d')!;
    canvas.width = width * zoom;
    canvas.height = height * zoom;
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        // Transparent pixels show a checkerboard.
        context.fillStyle = shown.cells[y * width + x] || ((x + y) % 2 ? '#555' : '#777');
        context.fillRect(x * zoom, y * zoom, zoom, zoom);
      }
    }
    if (showGrid && zoom >= 6) {
      context.fillStyle = 'rgb(0 0 0 / 25%)';
      for (let x = 1; x < width; x++) context.fillRect(x * zoom, 0, 1, height * zoom);
      for (let y = 1; y < height; y++) context.fillRect(0, y * zoom, width * zoom, 1);
    }
    if (cursor) {
      context.strokeStyle = '#fff';
      context.lineWidth = 2;
      context.strokeRect(cursor.x * zoom + 1, cursor.y * zoom + 1, zoom - 2, zoom - 2);
    }
  });

  function commit(next: Grid) {
    history = tools.change(history, next);
  }

  function pointAt(event: PointerEvent): Point {
    const box = canvas.getBoundingClientRect();
    return {
      x: Math.floor(((event.clientX - box.left) / box.width) * width),
      y: Math.floor(((event.clientY - box.top) / box.height) * height),
    };
  }

  function shape(from: Point, to: Point): Grid {
    const points = tool === 'line' ? tools.line(from, to) : tools.rectangle(from, to);
    return tools.paint(history.present, points, color, mirror);
  }

  /** Uses the tool on one pixel: a click, or a key press. */
  function apply(point: Point) {
    const grid = history.present;
    if (tool === 'pencil') commit(tools.paint(grid, [point], color, mirror));
    else if (tool === 'eraser') commit(tools.paint(grid, [point], '', mirror));
    else if (tool === 'fill') commit(tools.fill(grid, point, color, mirror));
    else if (tool === 'picker') {
      const picked = tools.colorAt(grid, point);
      if (picked) color = picked;
      tool = picked ? 'pencil' : 'eraser';
    }
  }

  function pointerdown(event: PointerEvent) {
    if (tool === 'pan' || event.button !== 0 || !event.isPrimary) return;
    event.preventDefault();
    canvas.setPointerCapture(event.pointerId);
    const point = pointAt(event);
    cursor = undefined;
    stroke = { from: point, last: point };
    if (tool === 'line' || tool === 'rectangle') draft = shape(point, point);
    else apply(point);
  }

  function pointermove(event: PointerEvent) {
    if (!stroke) return;
    const point = pointAt(event);
    if (point.x === stroke.last.x && point.y === stroke.last.y) return;
    if (tool === 'line' || tool === 'rectangle') draft = shape(stroke.from, point);
    else if (tool === 'pencil' || tool === 'eraser') {
      // The whole stroke is one step to undo.
      const ink = tool === 'pencil' ? color : '';
      const next = tools.paint(history.present, tools.line(stroke.last, point), ink, mirror);
      history = { ...history, present: next };
    }
    stroke.last = point;
  }

  function pointerup() {
    if (draft) commit(draft);
    draft = undefined;
    stroke = undefined;
  }

  let keyboardStart: Point | undefined;

  function keydown(event: KeyboardEvent) {
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
    };
    const at = cursor ?? { x: Math.floor(width / 2), y: Math.floor(height / 2) };
    if (moves[event.key]) {
      const [dx, dy] = moves[event.key];
      cursor = {
        x: Math.min(width - 1, Math.max(0, at.x + dx)),
        y: Math.min(height - 1, Math.max(0, at.y + dy)),
      };
      if (keyboardStart) draft = shape(keyboardStart, cursor);
    } else if (event.key === ' ' || event.key === 'Enter') {
      cursor = at;
      if (tool !== 'line' && tool !== 'rectangle') apply(at);
      else if (!keyboardStart) draft = shape((keyboardStart = at), at);
      else {
        commit(shape(keyboardStart, at));
        draft = keyboardStart = undefined;
      }
    } else return;
    event.preventDefault();
  }

  function shortcuts(event: KeyboardEvent) {
    if (!(event.ctrlKey || event.metaKey)) return;
    const key = event.key.toLowerCase();
    if (key === 'z') history = event.shiftKey ? tools.redo(history) : tools.undo(history);
    else if (key === 'y') history = tools.redo(history);
    else return;
    event.preventDefault();
  }

  async function cancel() {
    if (!changed || (await confirmAction($t('discardDrawing')))) onclose();
  }

  function save() {
    onsave(toArt(history.present));
    onclose();
  }

  function remove() {
    onsave(undefined);
    onclose();
  }
</script>

<svelte:window onkeydown={shortcuts} />

<Modal {title} onclose={cancel}>
  <div class="stack">
    <div class="actions" role="toolbar" aria-label={$t('tools')}>
      {#each toolNames as name}
        <button
          class:primary={tool === name}
          aria-pressed={tool === name}
          onclick={() => {
            tool = name;
            draft = keyboardStart = undefined;
          }}
        >{$t(`tool_${name}`)}</button>
      {/each}
      <button class:primary={mirror} aria-pressed={mirror} onclick={() => (mirror = !mirror)}>{$t('mirror')}</button>
    </div>

    <div class="actions">
      <button onclick={() => (history = tools.undo(history))} disabled={!history.past.length}>{$t('undo')}</button>
      <button onclick={() => (history = tools.redo(history))} disabled={!history.future.length}>{$t('redo')}</button>
      <button onclick={() => (zoom = Math.max(3, zoom - 2))} aria-label={$t('zoomOut')}>−</button>
      <button onclick={() => (zoom = Math.min(30, zoom + 2))} aria-label={$t('zoomIn')}>+</button>
      <button class:primary={showGrid} aria-pressed={showGrid} onclick={() => (showGrid = !showGrid)}>{$t('grid')}</button>
    </div>

    <div class="work">
      <div class="scroll">
        <canvas
          bind:this={canvas}
          class:pan={tool === 'pan'}
          tabindex="0"
          aria-label={$t('canvasHelp')}
          onpointerdown={pointerdown}
          onpointermove={pointermove}
          onpointerup={pointerup}
          onpointercancel={pointerup}
          onkeydown={keydown}
          onblur={() => (cursor = undefined)}
        ></canvas>
      </div>
      <div
        class="preview"
        class:tile
        style:background-image={preview}
        style:width={tile ? '128px' : `${width * 2}px`}
        style:height={tile ? '128px' : `${height * 2}px`}
        role="img"
        aria-label={$t('preview')}
      ></div>
    </div>

    <div class="colors">
      {#each [...swatches, ...used] as swatch (swatch)}
        <button
          class="swatch"
          class:chosen={color === swatch}
          style:background={swatch}
          aria-label={swatch}
          aria-pressed={color === swatch}
          onclick={() => (color = swatch)}
        ></button>
      {/each}
      <label class="any">{$t('anyColor')}<input type="color" bind:value={color} /></label>
    </div>

    <div class="actions">
      <button onclick={() => commit(starter(width, height))}>{$t('startFromDesign')}</button>
      <button onclick={() => commit(blank(width, height))}>{$t('clear')}</button>
      {#if art}
        <button onclick={remove}>{$t('removeArt')}</button>
      {/if}
    </div>
    <div class="actions end">
      <button onclick={cancel}>{$t('cancel')}</button>
      <button class="primary" onclick={save}>{$t('save')}</button>
    </div>
  </div>
</Modal>

<style>
  .actions button { font-size: 0.85rem; }

  .work {
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
    align-items: flex-start;
    justify-content: center;
  }

  .scroll {
    max-width: 100%;
    max-height: 55vh;
    overflow: auto;
    border: 3px solid var(--wood-dark);
  }

  canvas {
    display: block;
    cursor: crosshair;
    touch-action: none;
  }

  canvas.pan {
    cursor: grab;
    touch-action: auto;
  }

  .preview {
    border: 2px solid #000;
    background-color: #666;
    background-size: 100% 100%;
  }

  .preview.tile { background-size: 64px 64px; }

  .colors {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    align-items: center;
  }

  .swatch {
    width: 28px;
    min-height: 28px;
    padding: 0;
    border: 2px solid #000;
  }

  .chosen { outline: 3px solid #fff; outline-offset: 1px; }

  .any input { width: 56px; }
</style>
