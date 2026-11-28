// Dragging books and vidrieras to any spot: with mouse, finger or keyboard.
// A row element says which row it is with data-row; its width is ROW_WIDTH units.
import { tick } from 'svelte';
import { get } from 'svelte/store';
import { moveItem } from '../data/moves';
import { TOUCH_DELAY_MS } from '../dnd';
import type { ItemKind, LibraryData, Place } from '../data/types';
import { t } from '../i18n';
import { applyChanges, planMove, rowLabel, targetAt, type Changes } from '../layout/move';
import { CASE_FRAME, CASE_HEIGHT, ROW_WIDTH } from '../layout/sizes';
import { notify } from '../ui.svelte';

const MOUSE_START_PX = 5;
const TOUCH_SLOP_PX = 10;
const KEY_STEP = 8;
const SCROLL_EDGE_PX = 70;

interface Dragging {
  kind: ItemKind;
  id: string;
  name: string;
  width: number;
  /** Where inside the thing it is held, in units from its left edge. */
  offsetX: number;
  /** The library as it was when the drag started. */
  data: LibraryData;
  /** Present when dragging with mouse or finger: drives the floating copy. */
  pointer?: { x: number; y: number; offsetY: number; scale: number };
  /** Present when moving with the keyboard: a point on a row, in units. */
  cursor?: { rowId: string; x: number };
  /**
   * Where it would land; no changes means there is no room. `x` is the spot aimed at:
   * saving plans again from it, so the result is the same as the preview.
   */
  target?: { place: Place; x: number; changes: Changes | null };
}

/** What a screen reader says while moving with the keyboard. */
export const announcement = $state({ text: '' });

/** The current drag. It is always replaced as a whole, so that screens update. */
class State {
  current = $state.raw<Dragging | null>(null);
}
const state = new State();
export const dragging = () => state.current;

/** Height of the dragged thing, to draw the outline of where it will land. */
export function heldHeight(): number {
  const current = state.current;
  const book = current?.data.books.find((item) => item.id === current.id);
  return book?.spineHeight ?? CASE_HEIGHT;
}

/** The library as it would look if the thing were dropped now. */
export function preview(data: LibraryData): LibraryData {
  const changes = state.current?.target?.changes;
  if (!changes) return data;
  // Every row and display case asks: the answer is worked out once per movement.
  if (last?.data !== data || last.changes !== changes) last = { data, changes, result: applyChanges(data, changes) };
  return last.result;
}
let last: { data: LibraryData; changes: Changes; result: LibraryData } | undefined;

/** Where it would land if dropped at `x` on a row. The same spot gives the same answer. */
function landing(current: Dragging, rowId: string, x: number): Dragging['target'] {
  const aimed = targetAt(current.data, current.kind, rowId, x, current.offsetX);
  const old = current.target;
  const same =
    old?.x === aimed.x && old.place.rowId === aimed.place.rowId &&
    old.place.vidrieraId === aimed.place.vidrieraId;
  if (same) return old;
  const changes = planMove(current.data, current.kind, current.id, aimed.place, aimed.x);
  return { place: aimed.place, x: aimed.x, changes };
}

function aim(rowId: string, x: number): void {
  const current = state.current!;
  state.current = { ...current, target: landing(current, rowId, x) };
}

async function drop(): Promise<void> {
  const current = state.current;
  if (!current?.target) return cancel();
  const { target, kind, id, data } = current;
  if (!target.changes) {
    notify('noRoom');
    return cancel();
  }
  try {
    // The preview stays on screen until the change is saved.
    if (!(await moveItem(kind, id, target.place, target.x))) notify('noRoom');
  } finally {
    if (state.current?.data === data) state.current = null;
  }
}

function cancel(): void {
  state.current = null;
}

// ---------- Mouse and finger ----------

function rowUnder(x: number, y: number): { rowId: string; x: number } | undefined {
  for (const element of document.querySelectorAll<HTMLElement>('[data-row]')) {
    const box = element.getBoundingClientRect();
    if (x >= box.left - 20 && x <= box.right + 20 && y >= box.top - 10 && y <= box.bottom + 10) {
      return { rowId: element.dataset.row!, x: ((x - box.left) / box.width) * ROW_WIDTH };
    }
  }
}

function follow(x: number, y: number): void {
  const current = state.current;
  if (!current?.pointer) return;
  const row = rowUnder(x, y);
  // One change of the drag per movement: every change makes the screen work.
  state.current = {
    ...current,
    pointer: { ...current.pointer, x, y },
    target: row ? landing(current, row.rowId, row.x) : undefined,
  };
}

/** After a drag, the click that the browser sends must not open anything. */
function swallowClick(): void {
  const stop = (event: Event) => {
    event.stopPropagation();
    event.preventDefault();
  };
  window.addEventListener('click', stop, { capture: true, once: true });
  setTimeout(() => window.removeEventListener('click', stop, { capture: true }), 50);
}

function press(event: PointerEvent, node: HTMLElement, params: Params): void {
  const touch = event.pointerType === 'touch';
  const start = { x: event.clientX, y: event.clientY };
  let latest = start;
  let started = false;
  let scrolling = 0;
  const box = node.getBoundingClientRect();
  const scale = box.width / params.width;

  function begin() {
    started = true;
    state.current = {
      kind: params.kind,
      id: params.id,
      name: params.name,
      width: params.width,
      offsetX: (start.x - box.left) / scale,
      data: params.data,
      pointer: { ...latest, offsetY: start.y - box.top, scale },
    };
    follow(latest.x, latest.y);
    if (touch) navigator.vibrate?.(30);
    scroll();
  }

  // Scrolls the page while the thing is held near the top or bottom.
  function scroll() {
    const speed =
      latest.y < SCROLL_EDGE_PX ? -10 : latest.y > innerHeight - SCROLL_EDGE_PX ? 10 : 0;
    if (speed) {
      scrollBy(0, speed);
      follow(latest.x, latest.y);
    }
    scrolling = requestAnimationFrame(scroll);
  }

  const timer = touch ? setTimeout(begin, TOUCH_DELAY_MS) : undefined;

  function move(next: PointerEvent) {
    if (next.pointerId !== event.pointerId) return;
    latest = { x: next.clientX, y: next.clientY };
    const distance = Math.hypot(latest.x - start.x, latest.y - start.y);
    if (started) follow(latest.x, latest.y);
    else if (!touch && distance > MOUSE_START_PX) begin();
    // A finger that moves before the delay is scrolling, not dragging.
    else if (touch && distance > TOUCH_SLOP_PX) end();
  }

  function up(next: PointerEvent) {
    if (next.pointerId !== event.pointerId) return;
    if (started) {
      swallowClick();
      void drop();
    }
    end();
  }

  function abort(next: PointerEvent) {
    if (next.pointerId !== event.pointerId) return;
    if (started) cancel();
    end();
  }

  function key(next: KeyboardEvent) {
    if (next.key !== 'Escape' || !started) return;
    next.preventDefault();
    cancel();
    swallowClick();
    end();
  }

  function end() {
    clearTimeout(timer);
    cancelAnimationFrame(scrolling);
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', up);
    window.removeEventListener('pointercancel', abort);
    window.removeEventListener('keydown', key, { capture: true });
  }

  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', abort);
  window.addEventListener('keydown', key, { capture: true });
}

// ---------- Keyboard ----------

function describe(): void {
  const current = state.current;
  if (!current?.cursor) return;
  const translate = get(t);
  if (!current.target?.changes) {
    announcement.text = translate('noRoom');
    return;
  }
  const { rowId, vidrieraId } = current.target.place;
  const vidriera = current.data.vidrieras.find((item) => item.id === vidrieraId);
  announcement.text = vidriera
    ? translate('movingToCase', { name: current.name, place: vidriera.name })
    : translate('movingToRow', { name: current.name, row: rowLabel(current.data, rowId) });
}

function pickUp(params: Params): void {
  const { kind, id, data, width, name } = params;
  const thing =
    kind === 'book'
      ? data.books.find((item) => item.id === id)!
      : data.vidrieras.find((item) => item.id === id)!;
  const vidrieraId = 'vidrieraId' in thing ? thing.vidrieraId : '';
  const inside = data.vidrieras.find((item) => item.id === vidrieraId);
  const x = thing.x + (inside ? inside.x + CASE_FRAME : 0) + width / 2;
  state.current = { kind, id, name, width, data, offsetX: width / 2, cursor: { rowId: thing.rowId, x } };
  aim(thing.rowId, x);
  describe();
}

function steer(key: string, big: boolean): void {
  const current = state.current!;
  const cursor = { ...current.cursor! };
  if (key === 'ArrowLeft' || key === 'ArrowRight') {
    const step = (big ? KEY_STEP * 5 : KEY_STEP) * (key === 'ArrowLeft' ? -1 : 1);
    const margin = current.width / 2;
    cursor.x = Math.min(ROW_WIDTH - margin, Math.max(margin, cursor.x + step));
  } else {
    // Rows of the same bookcase, in the order they are shown.
    const bookcaseId = current.data.rows.find((row) => row.id === cursor.rowId)!.bookcaseId;
    const rows = current.data.rows.filter((row) => row.bookcaseId === bookcaseId);
    const index = rows.findIndex((row) => row.id === cursor.rowId);
    cursor.rowId = (rows[index + (key === 'ArrowUp' ? -1 : 1)] ?? rows[index]).id;
  }
  state.current = { ...current, cursor };
  aim(cursor.rowId, cursor.x);
  describe();
}

// ---------- The action used on screen ----------

interface Params {
  kind: ItemKind;
  id: string;
  name: string;
  width: number;
  data: LibraryData;
  /** The thing can be opened but not moved. */
  disabled?: boolean;
}

/** `use:draggable={{ kind, id, name, width, data }}` on a book or vidriera. */
export function draggable(node: HTMLElement, initial: Params) {
  let params = initial;

  function pointerdown(event: PointerEvent) {
    if (event.button !== 0 || !event.isPrimary || state.current) return;
    // A book inside a vidriera is dragged on its own, not together with the vidriera.
    event.stopPropagation();
    if (params.disabled) return;
    press(event, node, params);
  }

  function keydown(event: KeyboardEvent) {
    if (event.target !== node) return;
    const moving = state.current?.cursor && state.current.id === params.id;
    if (params.disabled) {
      // Like any button: both keys open it.
      if (event.key !== ' ' && event.key !== 'Enter') return;
      node.click();
    } else if (event.key === ' ') {
      if (moving) {
        const { id } = params;
        // The thing is redrawn where it lands: give it the focus back.
        void drop().then(async () => {
          await new Promise((resolve) => setTimeout(resolve, 100));
          await tick();
          document.querySelector<HTMLElement>(`[data-item="${id}"]`)?.focus();
        });
      } else if (!state.current) pickUp(params);
    } else if (moving && event.key.startsWith('Arrow')) steer(event.key, event.shiftKey);
    else if (moving && event.key === 'Escape') cancel();
    else if (event.key === 'Enter' && !moving) node.click();
    else return;
    event.preventDefault();
    event.stopPropagation();
  }

  function blur() {
    if (state.current?.cursor && state.current.id === params.id) cancel();
  }

  // While dragging with a finger the page must not scroll.
  function touchmove(event: TouchEvent) {
    if (state.current?.pointer) event.preventDefault();
  }

  function contextmenu(event: Event) {
    if (!params.disabled) event.preventDefault();
  }

  node.addEventListener('pointerdown', pointerdown);
  node.addEventListener('keydown', keydown);
  node.addEventListener('blur', blur);
  node.addEventListener('touchmove', touchmove, { passive: false });
  node.addEventListener('contextmenu', contextmenu);

  return {
    update: (next: Params) => (params = next),
    destroy() {
      node.removeEventListener('pointerdown', pointerdown);
      node.removeEventListener('keydown', keydown);
      node.removeEventListener('blur', blur);
      node.removeEventListener('touchmove', touchmove);
      node.removeEventListener('contextmenu', contextmenu);
    },
  };
}
