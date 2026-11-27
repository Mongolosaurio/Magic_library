<!-- How one bookcase looks. Changes are saved at once. -->
<script lang="ts">
  import { setLook } from '../data/appearance';
  import { FRAMES, MATERIALS, PLATES, type BookcaseLook, type LibraryData } from '../data/types';
  import { t } from '../i18n';
  import { TILE_ART } from '../paint/art';
  import { casePaint } from '../theme/case';
  import { bookcaseStyle, plainTexture } from '../theme/materials';
  import { activeTheme, themeIds, themes } from '../theme/themes';
  import { close } from '../ui.svelte';
  import CaseArt from './CaseArt.svelte';
  import Modal from './Modal.svelte';
  import PixelEditor from './PixelEditor.svelte';

  let { data, id }: { data: LibraryData; id: string } = $props();

  const bookcase = $derived(data.bookcases.find((item) => item.id === id));
  let painting = $state(false);

  function choose(key: 'style' | 'material' | 'plate' | 'frame', event: Event) {
    const { value } = event.currentTarget as HTMLSelectElement;
    // An empty value means "as in Settings": nothing is saved.
    void setLook(id, { [key]: value || undefined } as BookcaseLook);
  }
</script>

{#if bookcase}
  <Modal title="{$t('appearance')}: {bookcase.name || $t('defaultBookcase')}" onclose={close}>
    <div class="stack">
      <div class="sample" style={bookcaseStyle(bookcase)} aria-hidden="true">
        <span class="plate-{bookcase.plate ?? 'plain'}">{bookcase.name || $t('defaultBookcase')}</span>
        <div class="case">
          <CaseArt width={40} height={48} paint={casePaint({}, bookcase, themes[$activeTheme])} />
        </div>
      </div>
      <label>
        {$t('style')}
        <select value={bookcase.style ?? ''} onchange={(event) => choose('style', event)}>
          <option value="">{$t('style_settings')}</option>
          {#each themeIds as option}
            <option value={option}>{$t(`theme_${option}`)}</option>
          {/each}
        </select>
      </label>
      <label>
        {$t('material')}
        <select value={bookcase.material ?? 'theme'} onchange={(event) => choose('material', event)}>
          {#each MATERIALS as option}
            <option value={option}>{$t(`material_${option}`)}</option>
          {/each}
        </select>
      </label>
      <label>
        {$t('plate')}
        <select value={bookcase.plate ?? 'plain'} onchange={(event) => choose('plate', event)}>
          {#each PLATES as option}
            <option value={option}>{$t(`plate_${option}`)}</option>
          {/each}
        </select>
      </label>
      <label>
        {$t('frame')}
        <select value={bookcase.frame ?? 'wood'} onchange={(event) => choose('frame', event)}>
          {#each FRAMES as option}
            <option value={option}>{$t(`frame_${option}`)}</option>
          {/each}
        </select>
      </label>
      <div class="actions">
        <button onclick={() => (painting = true)}>{$t('paintWood')}</button>
        {#if bookcase.woodArt}
          <button onclick={() => setLook(id, { woodArt: undefined })}>{$t('removeArt')}</button>
        {/if}
      </div>
    </div>
  </Modal>

  {#if painting}
    <PixelEditor
      title={$t('paintWood')}
      art={bookcase.woodArt}
      {...TILE_ART}
      tile
      starter={() => plainTexture(bookcase, themes[$activeTheme])}
      onsave={(art) => setLook(id, { woodArt: art })}
      onclose={() => (painting = false)}
    />
  {/if}
{/if}

<style>
  .sample {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 12px;
    padding: 12px 16px;
    background: var(--wood) var(--wood-image, none) repeat;
    background-size: 64px;
    box-shadow: 0 0 0 4px var(--wood-dark);
  }

  /* A small display case, to show its frame. */
  .case {
    position: relative;
    flex: none;
    width: 80px;
    height: 96px;
  }
</style>
