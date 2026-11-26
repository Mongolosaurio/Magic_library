<script lang="ts">
  import { useRegisterSW } from 'virtual:pwa-register/svelte';
  import { t } from '../i18n';

  const { needRefresh, updateServiceWorker } = useRegisterSW();
</script>

{#if $needRefresh}
  <div class="notice" role="status">
    <span>{$t('updateReady')}</span>
    <button class="primary" onclick={() => updateServiceWorker()}>{$t('update')}</button>
    <button onclick={() => needRefresh.set(false)}>{$t('later')}</button>
  </div>
{/if}

<style>
  .notice {
    position: fixed;
    right: 12px;
    bottom: 12px;
    left: 12px;
    z-index: 10;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 12px;
    padding: 12px;
    border: 4px solid var(--accent);
    background: var(--panel);
  }
</style>
