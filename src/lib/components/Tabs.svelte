<!--
  A row of tabs. The arrow keys, Home and End move between them. The page that uses it
  shows the parts: each one needs `role="tabpanel"` and the id `panel-<id of the tab>`.
-->
<script lang="ts">
  let { tabs, value = $bindable(), label }: {
    tabs: { id: string; name: string }[]; value: string; label: string;
  } = $props();

  const buttons: Record<string, HTMLButtonElement> = $state({});

  function move(event: KeyboardEvent) {
    const at = tabs.findIndex(({ id }) => id === value);
    const last = tabs.length - 1;
    const next = { ArrowRight: at === last ? 0 : at + 1, ArrowLeft: at === 0 ? last : at - 1, Home: 0, End: last }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    value = tabs[next].id;
    buttons[value].focus();
  }
</script>

<div class="tabs" role="tablist" aria-label={label}>
  {#each tabs as { id, name } (id)}
    <button
      type="button"
      role="tab"
      id="tab-{id}"
      aria-controls="panel-{id}"
      aria-selected={value === id}
      tabindex={value === id ? 0 : -1}
      bind:this={buttons[id]}
      onclick={() => (value = id)}
      onkeydown={move}
    >{name}</button>
  {/each}
</div>

<style>
  .tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    border-bottom: 4px solid var(--wood);
  }

  button { flex: 1 1 auto; color: var(--muted); }

  button[aria-selected='true'] { background: var(--wood); color: var(--wood-text, var(--text)); }
</style>
