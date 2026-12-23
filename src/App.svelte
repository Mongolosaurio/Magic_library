<script lang="ts">
  import AppearanceDialog from './lib/components/AppearanceDialog.svelte';
  import BookDetail from './lib/components/BookDetail.svelte';
  import BookForm from './lib/components/BookForm.svelte';
  import Decor from './lib/components/Decor.svelte';
  import Icon from './lib/components/Icon.svelte';
  import Library from './lib/components/Library.svelte';
  import MoveDialog from './lib/components/MoveDialog.svelte';
  import NameStyleDialog from './lib/components/NameStyleDialog.svelte';
  import QuestionDialog from './lib/components/QuestionDialog.svelte';
  import Scenery from './lib/components/Scenery.svelte';
  import SearchDialog from './lib/components/SearchDialog.svelte';
  import Settings from './lib/components/Settings.svelte';
  import StatsDialog from './lib/components/StatsDialog.svelte';
  import UpdateNotice from './lib/components/UpdateNotice.svelte';
  import VidrieraDialog from './lib/components/VidrieraDialog.svelte';
  import WantedDialog from './lib/components/WantedDialog.svelte';
  import WantedForm from './lib/components/WantedForm.svelte';
  import Walls from './lib/components/Walls.svelte';
  import { library } from './lib/data/library';
  import { syncFonts } from './lib/fonts/load';
  import { t } from './lib/i18n';
  import { artUrl } from './lib/paint/art';
  import { ambience } from './lib/theme/ambience';
  import { sceneryOf } from './lib/theme/definitions';
  import { sceneries } from './lib/theme/scenery';
  import { activeTheme, ownStyle } from './lib/theme/themes';
  import { fontFamily } from './lib/fonts/fonts';
  import { menus } from './lib/theme/menuStyle';
  import { open, ui } from './lib/ui.svelte';

  const name = $derived($library.data?.name || $t('appName'));
  $effect(() => {
    document.title = name;
  });

  $effect(() => {
    if ($library.data) void syncFonts($library.data.fonts ?? []);
  });

  // A painted wall covers the wallpaper, but not that of a bookcase with its own style.
  const wall = $derived($ownStyle ? undefined : $library.data?.wall);
  // A landscape instead of walls, in the themes that have one.
  const view = $derived(wall ? undefined : sceneryOf($activeTheme));
  $effect(() => {
    document.body.style.backgroundImage = wall ? artUrl(wall) : '';
  });
</script>

<svelte:window onunhandledrejection={() => (ui.error = true)} />

<header>
  <!-- The title is on the wall, not on a menu: it only takes the font and a chosen highlight. -->
  <h1
    style:font-family={fontFamily($library.data?.menu?.font)}
    style:color={$library.data?.menu?.accent}
  >
    {name}
    <!-- Only in the development server, so trials are never confused with your library. -->
    {#if import.meta.env.DEV}<span class="trial">{$t('trialMode')}</span>{/if}
  </h1>
  <div class="actions" style={$menus}>
    <button
      class:primary={ui.editing}
      aria-pressed={ui.editing}
      title={$t(ui.editing ? 'editingOn' : 'editingOff')}
      onclick={() => (ui.editing = !ui.editing)}
    ><Icon name={ui.editing ? 'unlocked' : 'locked'} /><span class="label">{$t(ui.editing ? 'editingOn' : 'editingOff')}</span></button>
    <!-- Wide windows have the magic object in the room instead, unless it is switched off. -->
    <button
      class="statistics"
      class:in-room={$ambience.room.stats}
      title={$t('statisticsButton')}
      onclick={() => open({ type: 'statistics' })}
    ><Icon name="stats" /><span class="label">{$t('statisticsButton')}</span></button>
    <button title={$t('wanted')} onclick={() => open({ type: 'wanted' })}>
      <Icon name="wanted" /><span class="label">{$t('wanted')}</span>
    </button>
    <button title={$t('settings')} onclick={() => open({ type: 'settings' })}>
      <Icon name="settings" /><span class="label">{$t('settings')}</span>
    </button>
  </div>
</header>

<main>
  {#if ui.notice}
    <p class="notice" role="status">{$t(ui.notice)}</p>
  {/if}

  {#if ui.error}
    <p class="error" role="alert">
      {$t('saveError')}
      <button onclick={() => (ui.error = false)}>{$t('close')}</button>
    </p>
  {/if}

  {#if $library.failed}
    <p class="error" role="alert">{$t('loadError')}</p>
  {:else if !$library.data}
    <p>{$t('loading')}</p>
  {:else}
    {@const data = $library.data}
    <Library {data} {view} />

    {#key ui.dialog}
      {#if ui.dialog?.type === 'bookForm'}
        <BookForm {data} {...ui.dialog} />
      {:else if ui.dialog?.type === 'bookDetail'}
        <BookDetail {data} bookId={ui.dialog.bookId} back={ui.dialog.back} />
      {:else if ui.dialog?.type === 'statistics'}
        <StatsDialog {data} view={ui.dialog} />
      {:else if ui.dialog?.type === 'vidriera'}
        <VidrieraDialog {data} id={ui.dialog.id} />
      {:else if ui.dialog?.type === 'move'}
        <MoveDialog {data} kind={ui.dialog.kind} id={ui.dialog.id} />
      {:else if ui.dialog?.type === 'appearance'}
        <AppearanceDialog {data} id={ui.dialog.bookcaseId} />
      {:else if ui.dialog?.type === 'nameStyle'}
        <NameStyleDialog {data} kind={ui.dialog.kind} id={ui.dialog.id} />
      {:else if ui.dialog?.type === 'search'}
        <SearchDialog place={ui.dialog.place} />
      {:else if ui.dialog?.type === 'wanted'}
        <WantedDialog {data} />
      {:else if ui.dialog?.type === 'wantedForm'}
        <WantedForm {data} id={ui.dialog.id} prefill={ui.dialog.prefill} coverMissing={ui.dialog.coverMissing} />
      {/if}
    {/key}
  {/if}

  {#if ui.dialog?.type === 'settings'}
    <Settings data={$library.data} />
  {/if}
</main>

<!-- After the library, so that they cover the corners of its floor. -->
{#if $library.data && view}
  <Scenery scenery={sceneries[view]} />
{:else if $library.data}
  <Walls {wall} />
{/if}
<Decor />

{#if ui.question}
  <QuestionDialog question={ui.question} />
{/if}

<UpdateNotice />

<style>
  .trial {
    margin-left: 8px;
    padding: 2px 8px;
    border: 2px solid #e0533d;
    color: #ff8a73;
    font-size: 0.9rem;
    vertical-align: middle;
  }

  header {
    position: relative;
    z-index: 1;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    width: min(100%, var(--content-width));
    margin: 0 auto;
    padding: max(12px, env(safe-area-inset-top)) 16px 8px;
  }

  .actions { flex: none; flex-wrap: nowrap; }
  .actions button { display: flex; align-items: center; gap: 8px; }

  /* On phones only the icons show. The words stay for screen readers. */
  @media (max-width: 700px) {
    header { gap: 8px; padding-inline: 10px; }
    .actions { gap: 6px; }
    .actions button { justify-content: center; min-width: 40px; min-height: 40px; padding: 4px 8px; }
    .label {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }
  }

  .actions button { position: relative; }

  h1 {
    min-width: 0;
    overflow-wrap: anywhere;
    color: var(--accent);
    font-size: clamp(1.3rem, 5vw, 2.2rem);
    text-shadow: 3px 3px 0 #000, 0 0 6px #000, 0 0 10px #000;
  }

  /* The same width from which the room shows the things at its sides. */
  @media (min-width: 1200px) {
    .statistics.in-room { display: none; }
  }

  /* As wide as the window, so the room reaches from edge to edge. */
  main {
    display: flex;
    flex: 1;
    flex-direction: column;
  }

  /* Messages stay in front of the walls. */
  main > p:not(.notice) {
    position: relative;
    z-index: 1;
    margin-inline: 16px;
  }

  .notice {
    position: fixed;
    top: 12px;
    left: 50%;
    z-index: 15;
    width: max-content;
    max-width: calc(100vw - 24px);
    margin: 0;
    padding: 10px 16px;
    transform: translateX(-50%);
    border: 4px solid var(--accent);
    background: var(--panel);
  }

  .error {
    padding: 12px;
    background: #6e1f2a;
    color: #fff;
  }
</style>
