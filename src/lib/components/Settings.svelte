<script lang="ts">
  import { exportLibrary, importBackup, InvalidBackupError, parseBackup } from '../data/backup';
  import { setLibraryName, setMenuLook, setWallArt } from '../data/appearance';
  import type { LibraryData } from '../data/types';
  import { deleteFont } from '../data/fonts';
  import { isStoragePersistent, keepStorage, requestPersistentStorage } from '../data/persist';
  import { formatDate } from '../dates';
  import { customId, type CustomFont } from '../fonts/fonts';
  import { language, languages, t } from '../i18n';
  import { TILE_ART } from '../paint/art';
  import { wallStarter } from '../paint/starters';
  import { ambience, LIGHTS, PARTICLES } from '../theme/ambience';
  import { PIECES } from '../theme/furniture';
  import { activeTheme, theme, themeIds, themes } from '../theme/themes';
  import { close, confirmAction } from '../ui.svelte';
  import ColorChoice from './ColorChoice.svelte';
  import FontPicker from './FontPicker.svelte';
  import Tabs from './Tabs.svelte';
  import Modal from './Modal.svelte';
  import PixelEditor from './PixelEditor.svelte';

  /** `data` is missing while the library loads, or if it could not be read. */
  let { data }: { data: LibraryData | undefined } = $props();

  const wall = $derived(data?.wall);
  const fonts = $derived(data?.fonts ?? []);
  const menu = $derived(data?.menu ?? {});
  const colors = $derived(themes[$activeTheme].colors);

  let tab = $state('general');
  const tabs = $derived([
    { id: 'general', name: $t('settingsGeneral') }, { id: 'menus', name: $t('settingsMenus') },
    { id: 'room', name: $t('settingsRoom') }, { id: 'fonts', name: $t('settingsFonts') },
    { id: 'backup', name: $t('backup') },
  ]);

  // svelte-ignore state_referenced_locally
  let name = $state(data?.name ?? '');
  let renamed = $state(false);

  async function rename(event: SubmitEvent) {
    event.preventDefault();
    await setLibraryName(name);
    name = name.trim();
    renamed = true;
  }

  let newFont = $state('');

  async function removeFont(font: CustomFont) {
    if (!(await confirmAction($t('confirmDeleteFont', { name: font.name })))) return;
    if (newFont === customId(font.id)) newFont = '';
    await deleteFont(font.id);
  }

  let painting = $state(false);

  let persistent = $state<boolean>();
  let message = $state<'importDone' | 'importInvalid'>();
  let fileInput: HTMLInputElement;

  isStoragePersistent().then((value) => (persistent = value));

  /** Saves the library as a file. `before` names the copy made before an import. */
  async function download(before = false) {
    const blob = new Blob([await exportLibrary()], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    const day = new Date().toLocaleDateString('sv');
    link.download = `libreria-recuerdos-${before ? 'before-import-' : ''}${day}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
  }

  async function upload() {
    const file = fileInput.files?.[0];
    fileInput.value = '';
    if (!file) return;
    message = undefined;
    try {
      const backup = await parseBackup(await file.text());
      const date = backup.exportedAt ? formatDate(backup.exportedAt, $language) : $t('unknownDay');
      const question = $t('confirmImport', { count: backup.books.length, date });
      const warning = backup.incomplete ? `${$t('importIncomplete', { count: backup.incomplete })} ` : '';
      if (!(await confirmAction(warning + question))) return;
      // A copy of what is replaced, in case the file was the wrong one.
      await download(true);
      await importBackup(backup);
      message = 'importDone';
      keepStorage().then(isStoragePersistent).then((value) => (persistent = value));
    } catch (error) {
      if (!(error instanceof InvalidBackupError)) throw error;
      message = 'importInvalid';
    }
  }
</script>

<Modal title={$t('settings')} onclose={close}>
  <div class="stack">
    <Tabs {tabs} bind:value={tab} label={$t('settings')} />

    <div class="stack panel" role="tabpanel" id="panel-general" aria-labelledby="tab-general" hidden={tab !== 'general'}>
      {#if data}
        <form class="stack" onsubmit={rename}>
          <label>
            {$t('libraryName')}
            <input bind:value={name} oninput={() => (renamed = false)} maxlength="80" placeholder={$t('appName')} />
          </label>
          <p class="muted">{$t('libraryNameHint', { name: $t('appName') })}</p>
          <div class="actions"><button class="primary">{$t('save')}</button></div>
          {#if renamed}<p role="status">{$t('nameSaved')}</p>{/if}
        </form>
      {/if}
      <label>
        {$t('language')}
        <select bind:value={$language}>
          {#each Object.entries(languages) as [code, label]}
            <option value={code}>{label}</option>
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
      <p class="muted">{$t('themeHint')}</p>
    </div>

    <div class="stack panel" role="tabpanel" id="panel-menus" aria-labelledby="tab-menus" hidden={tab !== 'menus'}>
      {#if data}
        <p class="muted">{$t('menuHint')}</p>
        <ColorChoice
          bind:value={() => menu.background ?? '', (background) => setMenuLook({ background })}
          label={$t('menuBackground')}
          initial={colors.panel}
        />
        <ColorChoice
          bind:value={() => menu.accent ?? '', (accent) => setMenuLook({ accent })}
          label={$t('menuAccent')}
          initial={colors.accent}
        />
        <ColorChoice
          bind:value={() => menu.border ?? '', (border) => setMenuLook({ border })}
          label={$t('menuBorder')}
          initial={colors.wood}
        />
        <FontPicker
          bind:value={() => menu.font ?? '', (font) => setMenuLook({ font })}
          {fonts}
          label={$t('menuFont')}
          sample={$t('menuSample')}
        />
        {#if data.menu}
          <div class="actions">
            <button onclick={() => setMenuLook({ background: '', accent: '', border: '', font: '' })}>{$t('menuReset')}</button>
          </div>
        {/if}
      {/if}
    </div>

    <div class="stack panel" role="tabpanel" id="panel-room" aria-labelledby="tab-room" hidden={tab !== 'room'}>
      <label>
        {$t('light')}
        <select bind:value={$ambience.light}>
          {#each LIGHTS as option}
            <option value={option}>{$t(`light_${option}`)}</option>
          {/each}
        </select>
      </label>
      <label>
        {$t('particles')}
        <select bind:value={$ambience.particles}>
          {#each Object.keys(PARTICLES) as (keyof typeof PARTICLES)[] as option}
            <option value={option}>{$t(`particles_${option}`)}</option>
          {/each}
        </select>
      </label>
      <label class="check">
        <input type="checkbox" bind:checked={$ambience.candles} />{$t('candles')}
      </label>

      <fieldset>
        <legend>{$t('room')}</legend>
        {#each PIECES as piece}
          <label class="check">
            <input type="checkbox" bind:checked={$ambience.room[piece]} />{$t(`piece_${piece}`)}
          </label>
        {/each}
        <p class="muted">{$t('roomHint')}</p>
      </fieldset>

      <div class="actions">
        <button onclick={() => (painting = true)}>{$t('paintWall')}</button>
        {#if wall}
          <button onclick={() => setWallArt(undefined)}>{$t('removeArt')}</button>
        {/if}
      </div>
    </div>

    <div class="stack panel" role="tabpanel" id="panel-fonts" aria-labelledby="tab-fonts" hidden={tab !== 'fonts'}>
      <p class="muted">{$t('fontRights')}</p>
      <FontPicker bind:value={newFont} {fonts} label={$t('tryFont')} sample={data?.name || $t('appName')} />
      {#if fonts.length}
        <ul>
          {#each fonts as font (font.id)}
            <li>
              <span>{font.name}</span>
              <button onclick={() => removeFont(font)} aria-label="{$t('delete')}: {font.name}">{$t('delete')}</button>
            </li>
          {/each}
        </ul>
      {/if}
    </div>

    <div class="stack panel" role="tabpanel" id="panel-backup" aria-labelledby="tab-backup" hidden={tab !== 'backup'}>
      <p class="muted">{$t('backupHelp')}</p>
      <div class="actions">
        <button class="primary" onclick={() => download()}>{$t('exportLibrary')}</button>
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
  </div>
</Modal>

{#if painting}
  <PixelEditor
    title={$t('paintWall')}
    art={wall}
    {...TILE_ART}
    tile
    starter={(width, height) =>
      wallStarter(themes[$theme].wallpaper, themes[$theme].colors.bg, width, height)}
    onsave={setWallArt}
    onclose={() => (painting = false)}
  />
{/if}

<style>
  p { margin: 0; }
  .panel { align-content: start; }
  .panel[hidden] { display: none; }
  fieldset { display: flex; flex-wrap: wrap; gap: 6px 16px; border: 3px solid var(--wood-dark); }
  fieldset p { flex-basis: 100%; font-size: 0.85rem; }
  ul { display: grid; gap: 6px; margin: 0; padding: 0; list-style: none; }
  li { display: flex; justify-content: space-between; align-items: center; gap: 8px; overflow-wrap: anywhere; }
  .check { display: flex; gap: 8px; align-items: center; }
  .check input { width: auto; min-height: 0; }
</style>
