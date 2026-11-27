<!-- The name of a bookcase, row or vidriera, and how it is written. -->
<script lang="ts">
  import { untrack } from 'svelte';
  import { renameContainer, type ContainerKind } from '../data/containers';
  import { DEFAULT_ROW_ID, type LibraryData } from '../data/types';
  import { fontFamily } from '../fonts/fonts';
  import { t } from '../i18n';
  import { close, open } from '../ui.svelte';
  import ColorChoice from './ColorChoice.svelte';
  import FontPicker from './FontPicker.svelte';
  import Modal from './Modal.svelte';

  let { data, kind, id }: { data: LibraryData; kind: ContainerKind; id: string } = $props();

  const start = untrack(() => {
    const list = { bookcase: data.bookcases, row: data.rows, vidriera: data.vidrieras }[kind];
    const item = list.find((each) => each.id === id)!;
    // The default bookcase and row have no name of their own until you give them one.
    const fallback =
      kind === 'bookcase'
        ? $t('defaultBookcase')
        : $t(id === DEFAULT_ROW_ID ? 'defaultRow' : 'untitledRow');
    return { ...item, shown: item.name || fallback };
  });

  let name = $state(start.shown);
  let font = $state(start.nameFont ?? '');
  let color = $state(start.nameColor ?? '');

  function back() {
    if (kind === 'vidriera') open({ type: 'vidriera', id });
    else close();
  }

  async function save(event: SubmitEvent) {
    event.preventDefault();
    const typed = name.trim();
    if (!typed) return;
    const unchanged = !start.name && typed === start.shown;
    await renameContainer(kind, id, unchanged ? '' : typed, { nameFont: font, nameColor: color });
    back();
  }
</script>

<Modal title={$t('nameAndStyle')} onclose={back}>
  <form class="stack" onsubmit={save}>
    <!-- svelte-ignore a11y_autofocus -->
    <label>{$t('name')}<input type="text" bind:value={name} required maxlength="80" autofocus /></label>
    <FontPicker bind:value={font} fonts={data.fonts ?? []} label={$t('font')} sample={name || start.shown} />
    <ColorChoice bind:value={color} label={$t('ownColor')} />
    <p class="preview" style:font-family={fontFamily(font)} style:color={color || undefined}>
      {name || start.shown}
    </p>
    <div class="actions end">
      <button type="button" onclick={back}>{$t('cancel')}</button>
      <button class="primary">{$t('save')}</button>
    </div>
  </form>
</Modal>

<style>
  .preview {
    margin: 0;
    padding: 8px 12px;
    background: var(--wood-dark);
    font-size: 1.4rem;
    overflow-wrap: anywhere;
  }
</style>
