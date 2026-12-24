<!-- A button to choose a picture from your device as the cover of a book. -->
<script lang="ts">
  import { t } from '../i18n';
  import { COVER_FILES, coverFromFile } from '../paint/coverFile';

  let { onchoose }: { onchoose: (cover: Blob) => void } = $props();

  let fileInput: HTMLInputElement;
  let working = $state(false);
  let failed = $state(false);

  async function upload() {
    const file = fileInput.files?.[0];
    // Emptied, so that the same file can be chosen again.
    fileInput.value = '';
    if (!file) return;
    working = true;
    const cover = await coverFromFile(file);
    working = false;
    failed = !cover;
    if (cover) onchoose(cover);
  }
</script>

<button type="button" disabled={working} onclick={() => fileInput.click()}>{$t('uploadCover')}</button>
<input bind:this={fileInput} type="file" accept={COVER_FILES} onchange={upload} hidden />
{#if failed}
  <p role="alert">{$t('coverUnreadable')}</p>
{/if}

<style>
  /* On a line of its own, under the buttons. */
  p { flex-basis: 100%; order: 1; margin: 0; }
</style>
