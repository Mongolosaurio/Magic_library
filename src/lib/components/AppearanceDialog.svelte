<!-- How one bookcase looks. -->
<script lang="ts">
  import { setWoodArt } from '../data/appearance';
  import type { LibraryData } from '../data/types';
  import { t } from '../i18n';
  import { TILE_ART } from '../paint/art';
  import { woodStarter } from '../paint/starters';
  import { theme, themes } from '../theme/themes';
  import { close } from '../ui.svelte';
  import Modal from './Modal.svelte';
  import PixelEditor from './PixelEditor.svelte';

  let { data, id }: { data: LibraryData; id: string } = $props();

  const bookcase = $derived(data.bookcases.find((item) => item.id === id));
  let painting = $state(false);
</script>

{#if bookcase}
  <Modal title="{$t('appearance')}: {bookcase.name || $t('defaultBookcase')}" onclose={close}>
    <div class="actions">
      <button onclick={() => (painting = true)}>{$t('paintWood')}</button>
      {#if bookcase.woodArt}
        <button onclick={() => setWoodArt(id, undefined)}>{$t('removeArt')}</button>
      {/if}
    </div>
  </Modal>

  {#if painting}
    <PixelEditor
      title={$t('paintWood')}
      art={bookcase.woodArt}
      {...TILE_ART}
      tile
      starter={(width, height) => woodStarter(themes[$theme].colors, width, height)}
      onsave={(art) => setWoodArt(id, art)}
      onclose={() => (painting = false)}
    />
  {/if}
{/if}
