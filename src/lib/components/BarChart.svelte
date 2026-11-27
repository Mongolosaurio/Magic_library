<!--
  A column chart. Only the tallest columns show their number all the time; the
  others show it when pointed at, and the table underneath lists them all.
-->
<script lang="ts">
  import { t } from '../i18n';

  interface Column {
    value: number;
    count: number;
    label: string;
  }

  let {
    columns,
    heading,
    onpick,
  }: {
    columns: Column[];
    /** Title of the first column of the table, such as "Year". */
    heading: string;
    /** When given, the columns can be clicked. */
    onpick?: (value: number) => void;
  } = $props();

  const max = $derived(Math.max(1, ...columns.map((column) => column.count)));

  /** Long charts start at their newest end. */
  function toEnd(node: HTMLElement) {
    requestAnimationFrame(() => (node.scrollLeft = node.scrollWidth));
  }
</script>

{#snippet bar(column: Column)}
  <span class="track" aria-hidden="true">
    <span class="number" class:top={column.count === max}>{column.count}</span>
    <span class="bar" style:height="{(column.count / max) * 100}px"></span>
  </span>
  <span class="label" aria-hidden="true">{column.label}</span>
  <span class="sr">{column.label}: {column.count}</span>
{/snippet}

<div class="chart" use:toEnd>
  {#each columns as column (column.value)}
    {#if onpick}
      <button class="column" onclick={() => onpick(column.value)}>{@render bar(column)}</button>
    {:else}
      <div class="column">{@render bar(column)}</div>
    {/if}
  {/each}
</div>

<details>
  <summary>{$t('asTable')}</summary>
  <table>
    <thead><tr><th>{heading}</th><th>{$t('books')}</th></tr></thead>
    <tbody>
      {#each columns as column (column.value)}
        <tr><td>{column.label}</td><td>{column.count}</td></tr>
      {/each}
    </tbody>
  </table>
</details>

<style>
  .chart {
    display: flex;
    gap: 2px;
    overflow-x: auto;
    padding: 4px;
  }

  .column {
    display: flex;
    flex: 1 0 40px;
    flex-direction: column;
    align-items: stretch;
    padding: 0;
    border: 0;
    background: none;
    box-shadow: none;
    color: var(--muted);
    font-size: 0.85rem;
    text-align: center;
  }

  button.column { cursor: pointer; }
  .column:hover { background: rgb(255 255 255 / 8%); filter: none; }
  button.column:focus-visible { outline: 2px solid var(--accent); }

  /* The bars stand on a common line. */
  .track {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: flex-end;
    height: 124px;
    border-bottom: 2px solid var(--muted);
  }

  .number { color: var(--text); visibility: hidden; }
  .number.top, .column:hover .number, .column:focus-visible .number { visibility: visible; }

  .bar {
    width: min(24px, 70%);
    border-radius: 4px 4px 0 0;
    background: var(--accent);
  }

  .label { padding-top: 4px; white-space: nowrap; }

  /* Read aloud by screen readers, not seen. */
  .sr {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  .column { position: relative; }

  details { color: var(--muted); }
  summary { cursor: pointer; }
  table { margin-top: 8px; border-collapse: collapse; color: var(--text); }
  th, td { padding: 2px 16px 2px 0; text-align: left; }
  th { color: var(--muted); font-weight: normal; }
</style>
