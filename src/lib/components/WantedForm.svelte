<!-- Adds or edits a book on the "want to read" list. -->
<script lang="ts">
  import { untrack } from 'svelte';
  import { addWanted, tidyWanted, updateWanted } from '../data/wanted';
  import { FORMATS, UNITS, type Format, type LibraryData, type Unit, type WantedDetails } from '../data/types';
  import { t } from '../i18n';
  import type { Picture } from '../paint/coverFile';
  import { open } from '../ui.svelte';
  import Cover from './Cover.svelte';
  import CoverCrop from './CoverCrop.svelte';
  import CoverUpload from './CoverUpload.svelte';
  import Modal from './Modal.svelte';

  let {
    data,
    id,
    prefill,
    coverMissing = false,
  }: { data: LibraryData; id?: string; prefill?: Partial<WantedDetails>; coverMissing?: boolean } = $props();

  // The form works on a copy; later changes in the library do not overwrite what you type.
  const start = untrack((): Partial<WantedDetails> => data.wanted?.find((entry) => entry.id === id) ?? prefill ?? {});

  let title = $state(start.title ?? '');
  let author = $state(start.author ?? '');
  let year = $state<number | null | undefined>(start.year);
  let notes = $state(start.notes ?? '');
  let format = $state<Format>(start.format ?? 'book');
  let unit = $state<Unit>(start.unit ?? 'page');
  let total = $state<number | null | undefined>(start.total);
  let cover = $state.raw(start.cover);
  /** The picture whose shown part is being chosen. */
  let cropping = $state.raw<Picture>();
  let saving = $state(false);

  const draft = $derived(tidyWanted({ title, author, year, notes, format, unit, total, cover }));

  /** Comics and web novels are usually counted in chapters. */
  function chooseFormat() {
    unit = format === 'book' ? 'page' : 'chapter';
  }

  const back = () => open({ type: 'wanted' });

  async function save(event: SubmitEvent) {
    event.preventDefault();
    if (!draft.title || saving) return;
    saving = true;
    try {
      if (id) await updateWanted(id, draft);
      else await addWanted(draft);
      back();
    } finally {
      saving = false;
    }
  }
</script>

<Modal title={$t(id ? 'editWanted' : 'newWanted')} onclose={back}>
  <form class="stack" onsubmit={save}>
    <label>{$t('title')}<input bind:value={title} required pattern=".*\S.*" maxlength="300" /></label>
    <label>{$t('author')}<input bind:value={author} maxlength="300" /></label>
    <div class="pair">
      <label>{$t('year')}<input type="number" bind:value={year} min="-9999" max="9999" step="1" /></label>
      <label>
        {$t('format')}
        <select bind:value={format} onchange={chooseFormat}>
          {#each FORMATS as option}
            <option value={option}>{$t(`format_${option}`)}</option>
          {/each}
        </select>
      </label>
    </div>
    <div class="pair">
      <label>
        {$t('countIn')}
        <select bind:value={unit}>
          {#each UNITS as option}
            <option value={option}>{$t(`unit_${option}`)}</option>
          {/each}
        </select>
      </label>
      <label>{$t('total')}<input type="number" bind:value={total} min="1" max="1000000" step="1" /></label>
    </div>
    <label>{$t('wantedNote')}<textarea bind:value={notes} rows="3" maxlength="10000"></textarea></label>
    {#if !cover && coverMissing}
      <p class="muted">{$t('coverUnavailable')}</p>
    {/if}
    <div class="actions">
      {#if cover}
        <div class="cover"><Cover book={{ ...draft, cover, spineColor: '#5a3a22', accentColor: '#d9a838', spineHeight: 110, spineWidth: 30, spinePattern: 'plain' }} /></div>
      {/if}
      <CoverUpload onopen={(picture) => (cropping = picture)} />
      {#if cover}
        <button type="button" onclick={() => (cover = undefined)}>{$t('removeCover')}</button>
      {/if}
    </div>
    <div class="actions">
      <button class="primary" disabled={saving}>{$t('save')}</button>
      <button type="button" onclick={back}>{$t('cancel')}</button>
    </div>
  </form>
</Modal>

{#if cropping}
  <CoverCrop picture={cropping} onsave={(part) => (cover = part)} onclose={() => (cropping = undefined)} />
{/if}

<style>
  .pair { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 12px; }
  .cover { --cover-width: 80px; }
</style>
