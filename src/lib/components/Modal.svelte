<script lang="ts">
  import type { Snippet } from 'svelte';
  import { t } from '../i18n';

  let { title, onclose, children }: { title: string; onclose: () => void; children: Snippet } =
    $props();

  function show(dialog: HTMLDialogElement) {
    dialog.showModal();
    return { destroy: () => dialog.close() };
  }
</script>

<dialog
  use:show
  aria-label={title}
  oncancel={(event) => {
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
