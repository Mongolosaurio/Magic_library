<script module lang="ts">
  import { dragging } from '../drag/drag.svelte';
  import { menus } from '../theme/menuStyle';

  /** The open windows, the one on top last, each with what its ✕ does. */
  const stack: { close: () => void }[] = [];

  // Esc does the same as the ✕. The browser closes a <dialog> with Esc by itself, but it
  // can skip asking us, or close two windows at once, so we take the key over. We hear it
  // before the rest of the page, and even if something else (like a browser extension)
  // marked it as handled. Only during a drag Esc is left alone: there it cancels the drag.
  function escape(event: KeyboardEvent) {
    const top = stack.at(-1);
    if (event.key !== 'Escape' || !top || dragging() || event.isComposing) return;
    event.preventDefault();
    if (!event.repeat) top.close();
  }

  if (typeof window !== 'undefined') window.addEventListener('keydown', escape, { capture: true });
</script>

<script lang="ts">
  import type { Snippet } from 'svelte';
  import { t } from '../i18n';

  let {
    title,
    onclose,
    size = 'normal',
    children,
  }: {
    title: string;
    onclose: () => void;
    /** `full` is almost the whole screen. */
    size?: 'normal' | 'large' | 'full';
    children: Snippet;
  } = $props();

  function show(dialog: HTMLDialogElement) {
    const entry = { close: () => onclose() };
    stack.push(entry);
    dialog.showModal();
    return {
      destroy: () => {
        stack.splice(stack.indexOf(entry), 1);
        dialog.close();
      },
    };
  }
</script>

<dialog
  use:show
  class={size}
  style={$menus}
  aria-label={title}
  oncancel={(event) => {
    // A file picker inside the window also sends "cancel" when you leave it.
    if (event.target !== event.currentTarget) return;
    event.preventDefault();
    onclose();
  }}
>
  <div class="heading">
    <h2>{title}</h2>
    <button onclick={onclose} aria-label={$t('close')}>✕</button>
  </div>
  {@render children()}
</dialog>

<style>
  dialog {
    width: min(560px, calc(100vw - 24px));
    max-height: calc(100dvh - 24px);
    padding: 16px;
    overflow: auto;
    border: 4px solid var(--wood);
    background: var(--panel);
    color: var(--text);
    box-shadow: 0 0 0 4px var(--wood-dark), 0 16px 40px #000;
  }

  dialog.large { width: min(1040px, calc(100vw - 24px)); }

  /* Almost the whole screen, and the same size whatever is inside. */
  dialog.full {
    --margin: 24px;
    width: calc(100vw - 2 * var(--margin));
    max-width: none;
    height: calc(100dvh - 2 * var(--margin));
    max-height: none;
  }

  @media (max-width: 600px) {
    dialog.full { --margin: 12px; }
  }

  dialog::backdrop {
    background: rgb(0 0 0 / 70%);
    animation: fade 0.25s ease-out;
  }

  dialog[open] { animation: rise 0.22s ease-out; }

  @keyframes rise {
    from { opacity: 0; translate: 0 18px; scale: 0.96; }
  }

  @keyframes fade {
    from { opacity: 0; }
  }

  .heading {
    display: flex;
    align-items: start;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 12px;
  }

  h2 { overflow-wrap: anywhere; color: var(--accent); }
</style>
