<script lang="ts">
  import { flip } from 'svelte/animate';
  import { dndzone, type DndEvent } from 'svelte-dnd-action';
  import { createBookcase, reorderBookcases } from '../data/containers';
  import { DEFAULT_BOOKCASE_ID, type Bookcase as BookcaseData, type LibraryData } from '../data/types';
  import { FLIP_MS, TOUCH_DELAY_MS } from '../dnd';
  import { t } from '../i18n';
  import type { SceneryId } from '../theme/scenery';
  import { ownStyle } from '../theme/themes';
  import { askName, showBookcase, ui } from '../ui.svelte';
  import Bookcase from './Bookcase.svelte';
  import DragGhost from './DragGhost.svelte';
  import Room from './Room.svelte';

  /** `view`: the landscape around the room, if it has no walls. */
  let { data, view }: { data: LibraryData; view?: SceneryId } = $props();

  type Tab = { id: string; bookcase: BookcaseData };

  let tabs = $derived<Tab[]>(data.bookcases.map((bookcase) => ({ id: bookcase.id, bookcase })));

  const current = $derived(
    data.bookcases.find((item) => item.id === ui.bookcaseId) ??
      data.bookcases.find((item) => item.id === DEFAULT_BOOKCASE_ID) ??
      data.bookcases[0],
  );

  // The whole room takes the style of the open bookcase.
  $effect(() => ownStyle.set(current?.style));

  function consider(event: CustomEvent<DndEvent<Tab>>) {
    tabs = event.detail.items;
  }

  async function finalize(event: CustomEvent<DndEvent<Tab>>) {
    tabs = event.detail.items;
    await reorderBookcases(tabs.map((tab) => tab.id));
  }

  async function add() {
    const name = await askName($t('addBookcase'));
    if (name) showBookcase(await createBookcase(name));
  }
</script>

<nav aria-label={$t('bookcases')}>
  <div
    class="tabs"
    use:dndzone={{
      items: tabs,
      type: 'bookcases',
      flipDurationMs: FLIP_MS,
      delayTouchStart: TOUCH_DELAY_MS,
      dragDisabled: !ui.editing,
    }}
    onconsider={consider}
    onfinalize={finalize}
  >
    {#each tabs as tab (tab.id)}
      <div
        class="tab"
        role="button"
        tabindex="0"
        class:selected={tab.id === current?.id}
        aria-current={tab.id === current?.id ? 'page' : undefined}
        animate:flip={{ duration: FLIP_MS }}
        onclick={() => showBookcase(tab.id)}
        onkeydown={(event) => event.key === 'Enter' && showBookcase(tab.id)}
      >
        {tab.bookcase.name || $t('defaultBookcase')}
      </div>
    {/each}
  </div>
  {#if ui.editing}
    <button onclick={add}>+ {$t('addBookcase')}</button>
  {/if}
</nav>

<p class="muted hint">{$t(ui.editing ? 'dragHint' : 'viewHint')}</p>

<Room {view} waiting={data.wanted?.length ?? 0}>
  {#if current}
    {#key current.id}
      <Bookcase {data} bookcase={current} />
    {/key}
  {/if}
</Room>

<DragGhost {data} />

<style>
  nav, .hint {
    /* In front of the side walls. */
    position: relative;
    z-index: 1;
    width: min(100%, var(--content-width));
    margin-inline: auto;
    padding-inline: 16px;
  }

  nav {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
  }

  .tabs {
    display: flex;
    gap: 6px;
    max-width: 100%;
    padding: 3px;
    overflow-x: auto;
  }

  .tab {
    flex: none;
    max-width: 220px;
    padding: 6px 14px;
    overflow: hidden;
    border: 3px solid var(--wood-dark);
    background: var(--panel);
    white-space: nowrap;
    text-overflow: ellipsis;
    cursor: pointer;
    user-select: none;
    -webkit-user-select: none;
  }

  .selected {
    border-color: var(--accent);
    color: var(--accent);
  }

  .hint {
    text-shadow: 1px 1px 0 #000, 0 0 3px #000, 0 0 4px #000, 0 0 8px #000;
    margin-block: 8px 12px;
    font-size: 0.9rem;
  }
</style>
