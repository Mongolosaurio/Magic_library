<!-- An optional color: automatic, or one you pick. -->
<script lang="ts">
  import { t } from '../i18n';

  let { value = $bindable(), label }: { value: string; label: string } = $props();
</script>

<div class="choice">
  <label class="check">
    <input
      type="checkbox"
      checked={value !== ''}
      onchange={(event) => (value = event.currentTarget.checked ? '#f4c95d' : '')}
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
