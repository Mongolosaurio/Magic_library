<!-- The "want to read" list: books you have not started, newest first. -->
<script lang="ts">
  import { dayOf, formatDate } from '../dates';
  import { deleteWanted } from '../data/wanted';
  import type { LibraryData, WantedBook } from '../data/types';
  import { language, t } from '../i18n';
  import { close, confirmAction, open } from '../ui.svelte';
  import Cover from './Cover.svelte';
  import Modal from './Modal.svelte';

  let { data }: { data: LibraryData } = $props();

  const list = $derived(data.wanted ?? []);

  /** A drawn cover in plain colors, for entries without a picture. */
  const asBook = (entry: WantedBook) => ({
    ...entry, spineColor: '#5a3a22', accentColor: '#d9a838', spineHeight: 110, spineWidth: 30, spinePattern: 'plain' as const,
  });

  async function remove(entry: WantedBook) {
    if (await confirmAction($t('confirmDeleteWanted', { name: entry.title }))) await deleteWanted(entry.id);
  }

  function start({ id, added: _, ...details }: WantedBook) {
    open({ type: 'bookForm', wantedId: id, prefill: details });
  }
</script>

<Modal title={$t('wanted')} onclose={close}>
  <div class="stack">
    <p class="muted">{$t('wantedHint')}</p>
    <div class="actions">
      <button class="primary" onclick={() => open({ type: 'search' })}>{$t('searchOnline')}</button>
      <button onclick={() => open({ type: 'wantedForm' })}>+ {$t('addWanted')}</button>
    </div>
    {#if list.length === 0}
      <p>{$t('wantedEmpty')}</p>
    {:else}
      <ul>
        {#each list as entry (entry.id)}
          <li>
            <div class="cover"><Cover book={asBook(entry)} /></div>
            <div class="about">
              <strong>{entry.title}</strong>
              {#if entry.author || entry.year}
                <span>{[entry.author, entry.year].filter(Boolean).join(' · ')}</span>
              {/if}
              {#if entry.notes}<p class="note">{entry.notes}</p>{/if}
              <span class="muted">{$t('wantedAdded', { date: formatDate(dayOf(new Date(entry.added)), $language) })}</span>
              <div class="actions">
                <button class="primary" onclick={() => start(entry)}>{$t('startReading')}</button>
                <button onclick={() => open({ type: 'wantedForm', id: entry.id })}>{$t('edit')}</button>
                <button onclick={() => remove(entry)}>{$t('delete')}</button>
              </div>
            </div>
          </li>
        {/each}
      </ul>
    {/if}
  </div>
</Modal>

<style>
  ul { display: grid; gap: 12px; margin: 0; padding: 0; list-style: none; }
  li {
    display: flex;
    gap: 12px;
    padding: 8px;
    border: 3px solid var(--wood-dark);
  }
  .cover { --cover-width: 64px; flex: none; font-size: 0.6rem; }
  .about { display: grid; gap: 4px; align-content: start; min-width: 0; }
  .about strong { overflow-wrap: anywhere; }
  .note { margin: 0; white-space: pre-wrap; overflow-wrap: anywhere; }
</style>
