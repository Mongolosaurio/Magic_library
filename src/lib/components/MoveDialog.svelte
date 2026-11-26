<script lang="ts">
  import { untrack } from 'svelte';
  import { moveBook } from '../data/books';
  import { moveVidriera } from '../data/containers';
  import { DEFAULT_ROW_ID, type ItemKind, type LibraryData, type Place, type Row } from '../data/types';
  import { t } from '../i18n';
  import { planMove } from '../layout/move';
  import { close, notify, showBookcase } from '../ui.svelte';
  import Modal from './Modal.svelte';

  let { data, kind, id }: { data: LibraryData; kind: ItemKind; id: string } = $props();

  const start = untrack(() => {
    const book = kind === 'book' ? data.books.find((item) => item.id === id) : undefined;
    const rowId =
      book?.rowId ?? data.vidrieras.find((item) => item.id === id)?.rowId ?? DEFAULT_ROW_ID;
    const bookcaseId = data.rows.find((row) => row.id === rowId)!.bookcaseId;
    return { rowId, bookcaseId, vidrieraId: book?.vidrieraId ?? '' };
  });

  let bookcaseId = $state(start.bookcaseId);
  let rowId = $state(start.rowId);
  let vidrieraId = $state(start.vidrieraId);

  const rows = $derived(data.rows.filter((row) => row.bookcaseId === bookcaseId));
  const vidrieras = $derived(data.vidrieras.filter((item) => item.rowId === rowId));

  const rowName = (row: Row) =>
    row.name || $t(row.id === DEFAULT_ROW_ID ? 'defaultRow' : 'untitledRow');

  /** Adds "(full)" to places where it does not fit. Where it already is always fits. */
  function label(name: string, place: Place): string {
    const stays = place.rowId === start.rowId && place.vidrieraId === start.vidrieraId;
    return stays || planMove(data, kind, id, place) ? name : `${name} (${$t('full')})`;
  }

  function chooseBookcase() {
    rowId = rows[0]?.id ?? '';
    vidrieraId = '';
  }

  async function move(event: SubmitEvent) {
    event.preventDefault();
    if (!rowId) return;
    const relocated =
      kind === 'book' ? await moveBook(id, { rowId, vidrieraId }) : await moveVidriera(id, rowId);
    if (relocated) notify('relocated');
    showBookcase(bookcaseId);
    close();
  }
</script>

<Modal title={$t('move')} onclose={close}>
  <form class="stack" onsubmit={move}>
    <label>
      {$t('bookcase')}
      <select bind:value={bookcaseId} onchange={chooseBookcase}>
        {#each data.bookcases as bookcase}
          <option value={bookcase.id}>{bookcase.name || $t('defaultBookcase')}</option>
        {/each}
      </select>
    </label>
    <label>
      {$t('row')}
      <select bind:value={rowId} onchange={() => (vidrieraId = '')} required>
        {#each rows as row}
          <option value={row.id}>{label(rowName(row), { rowId: row.id, vidrieraId: '' })}</option>
        {/each}
      </select>
    </label>
    {#if kind === 'book'}
      <label>
        {$t('vidriera')}
        <select bind:value={vidrieraId}>
          <option value="">{$t('looseOnRow')}</option>
          {#each vidrieras as item}
            <option value={item.id}>{label(item.name, { rowId, vidrieraId: item.id })}</option>
          {/each}
        </select>
      </label>
    {/if}
    <div class="actions end">
      <button type="button" onclick={close}>{$t('cancel')}</button>
      <button class="primary" disabled={!rowId}>{$t('accept')}</button>
    </div>
  </form>
</Modal>
