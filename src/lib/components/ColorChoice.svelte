<!-- An optional color: automatic, or one you pick. -->
<script lang="ts">
  import { t } from '../i18n';

  /** `initial` is the color it starts with when switched on. */
  let { value = $bindable(), label, initial = '#f4c95d' }: {
    value: string; label: string; initial?: string;
  } = $props();
</script>

<div class="choice">
  <label class="check">
    <input
      type="checkbox"
      checked={value !== ''}
      onchange={(event) => (value = event.currentTarget.checked ? initial : '')}
    />{label}
  </label>
  {#if value}
    <input type="color" bind:value aria-label="{label}: {$t('anyColor')}" />
  {/if}
</div>

<style>
  .choice { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
  .check { display: flex; gap: 8px; align-items: center; }
  .check input { width: auto; min-height: 0; }
  input[type='color'] { width: 56px; }
</style>
