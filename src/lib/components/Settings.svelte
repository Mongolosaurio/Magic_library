<script lang="ts">
  import { exportLibrary, importLibrary, InvalidBackupError, parseBackup } from '../data/backup';
  import { isStoragePersistent, requestPersistentStorage } from '../data/persist';
  import { language, languages, t } from '../i18n';
  import { theme, themeIds } from '../theme/themes';
  import { close, confirmAction } from '../ui.svelte';
  import Modal from './Modal.svelte';

  let persistent = $state<boolean>();
  let message = $state<'importDone' | 'importInvalid'>();
  let fileInput: HTMLInputElement;

  isStoragePersistent().then((value) => (persistent = value));

  async function download() {
    const blob = new Blob([await exportLibrary()], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `libreria-recuerdos-${new Date().toLocaleDateString('sv')}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
  }

  async function upload() {
    const file = fileInput.files?.[0];
    fileInput.value = '';
    if (!file) return;
    message = undefined;
    try {
      const json = await file.text();
      const count = parseBackup(json).books.length;
      if (!(await confirmAction($t('confirmImport', { count })))) return;
      await importLibrary(json);
      message = 'importDone';
    } catch (error) {
      if (!(error instanceof InvalidBackupError)) throw error;
      message = 'importInvalid';
    }
  }
</script>

<Modal title={$t('settings')} onclose={close}>
  <div class="stack">
    <label>
      {$t('language')}
      <select bind:value={$language}>
        {#each Object.entries(languages) as [code, name]}
          <option value={code}>{name}</option>
        {/each}
      </select>
    </label>
    <label>
      {$t('theme')}
      <select bind:value={$theme}>
        {#each themeIds as id}
          <option value={id}>{$t(`theme_${id}`)}</option>
        {/each}
      </select>
    </label>

    <h3>{$t('backup')}</h3>
    <p class="muted">{$t('backupHelp')}</p>
    <div class="actions">
      <button class="primary" onclick={download}>{$t('exportLibrary')}</button>
      <button onclick={() => fileInput.click()}>{$t('importLibrary')}</button>
      <input bind:this={fileInput} type="file" accept=".json,application/json" onchange={upload} hidden />
    </div>
    {#if message}
      <p role="status">{$t(message)}</p>
    {/if}

    {#if persistent !== undefined}
      <p class="muted">{$t(persistent ? 'protected' : 'notProtected')}</p>
      {#if !persistent}
        <div class="actions">
          <button onclick={async () => (persistent = await requestPersistentStorage())}>{$t('protect')}</button>
        </div>
      {/if}
    {/if}
  </div>
</Modal>

<style>
  p { margin: 0; }
</style>
