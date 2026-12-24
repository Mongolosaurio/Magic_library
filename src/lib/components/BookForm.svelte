<script lang="ts">
  import { flushSync, untrack } from 'svelte';
  import { BOOK_FIELDS, fieldApplies, tidyBook } from '../data/bookFields';
  import { createBook, updateBook } from '../data/books';
  import { keepStorage } from '../data/persist';
  import { startReading } from '../data/wanted';
  import {
    BINDINGS,
    BOOK_KINDS,
    EFFECTS,
    EMBLEMS,
    FITTINGS,
    FORMATS,
    METALS,
    RIBBONS,
    TITLE_DIRECTIONS,
    TITLE_FINISHES,
    VOLUME,
    type Binding,
    type Fittings,
    type Metal,
    type Ribbon,
    type TitleDirection,
    type TitleFinish,
    SHAPES,
    UNITS,
    type Format,
    type Unit,
    type BookKind,
    type KindPattern,
    type KindShape,
    patternsOf,
    shapesOf,
    type Effect,
    type Emblem,
    type Shape,
    SPINE_HEIGHT,
    SPINE_PATTERNS,
    SPINE_WIDTH,
    type BookDetails,
    type LibraryData,
    type Place,
    DEFAULT_ROW_ID,
  } from '../data/types';
  import { TITLE_SIZE } from '../fonts/fonts';
  import { t } from '../i18n';
  import { COVER_ART } from '../paint/art';
  import type { Picture } from '../paint/coverFile';
  import { coverStarter, spineStarter } from '../paint/starters';
  import { EFFECT_COLORS } from '../theme/effectArt';
  import { randomSpine } from '../theme/spines';
  import { close, notify, open, ui } from '../ui.svelte';
  import BookSpine from './BookSpine.svelte';
  import ColorChoice from './ColorChoice.svelte';
  import Cover from './Cover.svelte';
  import CoverCrop from './CoverCrop.svelte';
  import CoverUpload from './CoverUpload.svelte';
  import FontPicker from './FontPicker.svelte';
  import Modal from './Modal.svelte';
  import PixelEditor from './PixelEditor.svelte';
  import Tabs from './Tabs.svelte';

  let {
    data,
    bookId,
    place,
    prefill,
    coverMissing = false,
    wantedId,
  }: {
    data: LibraryData;
    bookId?: string;
    place?: Place;
    prefill?: Partial<BookDetails>;
    coverMissing?: boolean;
    /** The book comes from the "want to read" list: you choose its row, and it leaves the list. */
    wantedId?: string;
  } = $props();

  // A book from the list starts on the first row of the bookcase you are looking at.
  const rowsOf = (bookcaseId: string) => data.rows.filter((row) => row.bookcaseId === bookcaseId);
  let shelfBookcase = $state(
    untrack(() => (data.bookcases.some((item) => item.id === ui.bookcaseId) ? ui.bookcaseId : data.bookcases[0].id)),
  );
  let shelfRow = $state(untrack(() => rowsOf(shelfBookcase)[0]?.id ?? DEFAULT_ROW_ID));
  function chooseBookcase() {
    shelfRow = rowsOf(shelfBookcase)[0]?.id ?? DEFAULT_ROW_ID;
  }

  // The form works on a copy; later changes in the library do not overwrite what you type.
  const start = untrack((): BookDetails => {
    const existing = data.books.find((book) => book.id === bookId);
    if (existing) return existing;
    // Comics and novels found online stand as paperback volumes.
    const comic = prefill?.format && prefill.format !== 'book';
    return { title: '', author: '', ...randomSpine(), ...(comic && { kind: 'paperback' as const }), ...prefill };
  });

  let title = $state(start.title);
  let author = $state(start.author);
  let year = $state<number | null | undefined>(start.year);
  let dateRead = $state(start.dateRead ?? '');
  let rating = $state(start.rating ?? 0);
  let notes = $state(start.notes ?? '');
  let format = $state<Format>(start.format ?? BOOK_FIELDS.format.normal);
  let unit = $state<Unit>(start.unit ?? BOOK_FIELDS.unit.normal);
  let total = $state<number | null | undefined>(start.total);
  let cover = $state.raw(start.cover);
  let spineColor = $state(start.spineColor);
  let accentColor = $state(start.accentColor);
  let spineHeight = $state(start.spineHeight);
  let spineWidth = $state(start.spineWidth);
  let spinePattern = $state(start.spinePattern);
  let spineArt = $state.raw(start.spineArt);
  let hideSpineTitle = $state(start.hideSpineTitle ?? false);
  let coverArt = $state.raw(start.coverArt);
  let titleFont = $state(start.titleFont ?? '');
  let titleSize = $state<number>(start.titleSize ?? BOOK_FIELDS.titleSize.normal);
  let titleColor = $state(start.titleColor ?? '');
  let kind = $state<BookKind>(start.kind ?? BOOK_FIELDS.kind.normal);
  let shape = $state<Shape>(start.shape ?? BOOK_FIELDS.shape.normal);
  let binding = $state<Binding>(start.binding ?? BOOK_FIELDS.binding.normal);
  let kindShape = $state<KindShape | undefined>(start.kindShape);
  let kindPattern = $state<KindPattern | undefined>(start.kindPattern);
  let emblem = $state<Emblem | ''>(start.emblem ?? '');
  let effect = $state<Effect | ''>(start.effect ?? '');
  let effectColor = $state(start.effectColor ?? start.accentColor);
  let spineText = $state(start.spineText ?? '');
  let titleDirection = $state<TitleDirection>(start.titleDirection ?? BOOK_FIELDS.titleDirection.normal);
  let titleCapitals = $state(start.titleCapitals ?? false);
  let titleSpaced = $state(start.titleSpaced ?? false);
  let titleFinish = $state<TitleFinish>(start.titleFinish ?? BOOK_FIELDS.titleFinish.normal);
  let metal = $state<Metal | ''>(start.metal ?? '');
  let fittings = $state<Fittings>(start.fittings ?? BOOK_FIELDS.fittings.normal);
  let volume = $state<number | null | undefined>(start.volume);
  let ribbon = $state<Ribbon>(start.ribbon ?? BOOK_FIELDS.ribbon.normal);
  let ribbonColor = $state<string>(start.ribbonColor ?? BOOK_FIELDS.ribbonColor.normal);
  const metalFits = $derived(fieldApplies('metal', { kind }));
  const shapeFits = $derived(fieldApplies('shape', { kind }));
  /** The picture whose shown part is being chosen. */
  let cropping = $state.raw<Picture>();
  let painting = $state<'spine' | 'cover'>();
  let saving = $state(false);

  let tab = $state('book');
  const tabs = $derived([
    { id: 'book', name: $t('tabBook') }, { id: 'spine', name: $t('tabSpine') },
    { id: 'title', name: $t('tabTitle') }, { id: 'magic', name: $t('tabMagic') },
  ]);

  /**
   * Before saving: opens the tab of the first wrong value. The browser cannot point at
   * something hidden, so it would refuse to save without saying why.
   */
  function showWrong(event: MouseEvent & { currentTarget: HTMLButtonElement }) {
    const wrong = event.currentTarget.form?.querySelector('input:invalid, select:invalid, textarea:invalid');
    const panel = wrong?.closest('[role="tabpanel"]');
    if (panel) flushSync(() => (tab = panel.id.replace('panel-', '')));
  }

  /** What will be saved. Reading progress is not here: it is noted in the book's window. */
  const draft = $derived(tidyBook({
    title, author, year, dateRead, rating, notes, format, unit, total, cover, coverArt,
    spineColor, accentColor, spineHeight, spineWidth, spinePattern, spineArt, hideSpineTitle,
    kind, shape, binding, kindShape, kindPattern, emblem, metal, fittings, volume, ribbon, ribbonColor,
    effect, effectColor, spineText, titleFont, titleSize, titleColor, titleDirection,
    titleCapitals, titleSpaced, titleFinish,
  }));

  /** Comics and web novels are usually counted in chapters. */
  function chooseFormat() {
    unit = format === 'book' ? 'page' : 'chapter';
  }

  /** Every form has its own choices: those of another one go back to normal. */
  function fitKind() {
    if (!kindShape || !shapesOf(kind).includes(kindShape)) kindShape = shapesOf(kind)[0];
    if (!kindPattern || !patternsOf(kind).includes(kindPattern)) kindPattern = patternsOf(kind)[0];
  }
  untrack(fitKind);

  /** Each effect starts in a color that suits it, unless you chose one yourself. */
  let ownEffectColor = untrack(() => start.effectColor !== undefined);
  function chooseEffect() {
    if (!ownEffectColor) effectColor = (effect && EFFECT_COLORS[effect]) || accentColor;
  }

  function surprise() {
    const look = randomSpine(true);
    ({ spineColor, accentColor, spineHeight, spineWidth, spinePattern } = look);
    kind = look.kind ?? 'book';
    binding = look.binding ?? 'leather';
    ({ kindShape, kindPattern } = look);
    fitKind();
  }

  /** A drawing would hide the picture, so the picture takes its place. */
  function chooseCover(part: Blob) {
    cover = part;
    coverArt = undefined;
  }

  function cancel() {
    if (bookId) open({ type: 'bookDetail', bookId });
    else if (wantedId) open({ type: 'wanted' });
    else close();
  }

  async function save(event: SubmitEvent) {
    event.preventDefault();
    if (!draft.title || saving) return;
    saving = true;
    try {
      const relocated = bookId
        ? await updateBook(bookId, draft)
        : wantedId
          ? (await startReading(wantedId, draft, { rowId: shelfRow, vidrieraId: '' })).relocated
          : (await createBook(draft, place)).relocated;
      if (relocated) notify('relocated');
      // With the first book there is something to keep: ask the browser not to delete it.
      if (!bookId && data.books.length === 0) keepStorage();
      if (wantedId) close();
      else cancel();
    } finally {
      saving = false;
    }
  }
</script>

<Modal title={$t(bookId ? 'editBook' : 'newBook')} onclose={cancel} size="large">
  <form class="layout" onsubmit={save}>
    <div class="side">
      <div class="preview">
        <div class="spine"><BookSpine book={{ ...draft, title: draft.title || $t('title') }} /></div>
        <div class="front"><Cover book={{ ...draft, title: draft.title || $t('title') }} /></div>
      </div>
    </div>
    <div class="stack main">
      <Tabs {tabs} bind:value={tab} label={$t(bookId ? 'editBook' : 'newBook')} />
      <div class="stack" role="tabpanel" id="panel-book" aria-labelledby="tab-book" hidden={tab !== 'book'}>
        {#if wantedId}
          <fieldset class="pair">
            <legend>{$t('wantedPlace')}</legend>
            <label>
              {$t('bookcase')}
              <select bind:value={shelfBookcase} onchange={chooseBookcase}>
                {#each data.bookcases as item (item.id)}
                  <option value={item.id}>{item.name || $t('defaultBookcase')}</option>
                {/each}
              </select>
            </label>
            <label>
              {$t('row')}
              <select bind:value={shelfRow}>
                {#each rowsOf(shelfBookcase) as item (item.id)}
                  <option value={item.id}>{item.name || $t(item.id === DEFAULT_ROW_ID ? 'defaultRow' : 'untitledRow')}</option>
                {/each}
              </select>
            </label>
          </fieldset>
        {/if}
        <label>{$t('title')}<input bind:value={title} required pattern=".*\S.*" maxlength="300" /></label>
        <label>{$t('author')}<input bind:value={author} maxlength="300" /></label>
        <div class="pair">
          <label>{$t('year')}<input type="number" bind:value={year} min="-9999" max="9999" step="1" /></label>
          <label>{$t('dateRead')}<input type="date" bind:value={dateRead} /></label>
        </div>
        <div class="pair">
          <label>
            {$t('format')}
            <select bind:value={format} onchange={chooseFormat}>
              {#each FORMATS as option}
                <option value={option}>{$t(`format_${option}`)}</option>
              {/each}
            </select>
          </label>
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
        <label>
          {$t('rating')}
          <select bind:value={rating}>
            <option value={0}>{$t('noRating')}</option>
            {#each [1, 2, 3, 4, 5] as stars}
              <option value={stars}>{'★'.repeat(stars)}</option>
            {/each}
          </select>
        </label>
        <label>{$t('notes')}<textarea bind:value={notes} rows="3" maxlength="10000"></textarea></label>

        {#if cover || coverArt}
          <div class="actions in-tab"><Cover book={draft} /></div>
        {:else if coverMissing}
          <p class="muted">{$t('coverUnavailable')}</p>
        {/if}
        <div class="actions">
          <CoverUpload onopen={(picture) => (cropping = picture)} />
          <button type="button" onclick={() => (painting = 'cover')}>{$t('paintCover')}</button>
          {#if coverArt}
            <button type="button" onclick={() => (coverArt = undefined)}>{$t('removeArt')}</button>
          {:else if cover}
            <button type="button" onclick={() => (cover = undefined)}>{$t('removeCover')}</button>
          {/if}
        </div>
      </div>
      <div class="stack" role="tabpanel" id="panel-spine" aria-labelledby="tab-spine" hidden={tab !== 'spine'}>
        <div class="pair">
          <label>{$t('spineColor')}<input type="color" bind:value={spineColor} /></label>
          <label>{$t('accentColor')}<input type="color" bind:value={accentColor} /></label>
        </div>
        <div class="pair">
          <label>
            {$t('kind')}
            <select bind:value={kind} onchange={fitKind}>
              {#each BOOK_KINDS as option}
                <option value={option}>{$t(`kind_${option}`)}</option>
              {/each}
            </select>
          </label>
          {#if shapeFits}
            <label>
              {$t('shape')}
              <select bind:value={shape}>
                {#each SHAPES as option}
                  <option value={option}>{$t(`shape_${option}`)}</option>
                {/each}
              </select>
            </label>
          {/if}
          {#if shapeFits}
            <label>
              {$t('binding')}
              <select bind:value={binding}>
                {#each BINDINGS as option}
                  <option value={option}>{$t(`binding_${option}`)}</option>
                {/each}
              </select>
            </label>
            <label>
              {$t('pattern')}
              <select bind:value={spinePattern}>
                {#each SPINE_PATTERNS as option}
                  <option value={option}>{$t(`pattern_${option}`)}</option>
                {/each}
              </select>
            </label>
          {:else}
            <label>
              {$t('shape')}
              <select bind:value={kindShape}>
                {#each shapesOf(kind) as option (option)}
                  <option value={option}>{$t(`shape_${option}`)}</option>
                {/each}
              </select>
            </label>
            <label>
              {$t('pattern')}
              <select bind:value={kindPattern}>
                {#each patternsOf(kind) as option (option)}
                  <option value={option}>{$t(`pattern_${option}`)}</option>
                {/each}
              </select>
            </label>
          {/if}
        </div>
        <label>{$t('height')}<input type="range" bind:value={spineHeight} {...SPINE_HEIGHT} /></label>
        <label>{$t('thickness')}<input type="range" bind:value={spineWidth} {...SPINE_WIDTH} /></label>
        <div class="actions">
          <button type="button" onclick={surprise}>{$t('randomLook')}</button>
          <button type="button" onclick={() => (painting = 'spine')}>{$t('paintSpine')}</button>
        </div>
        {#if spineArt}
          <p class="muted">{$t('paintedHint')}</p>
          <label class="check"><input type="checkbox" bind:checked={hideSpineTitle} />{$t('hideTitle')}</label>
          <div class="actions">
            <button type="button" onclick={() => (spineArt = undefined)}>{$t('removeArt')}</button>
          </div>
        {/if}
      </div>
      <div class="stack" role="tabpanel" id="panel-title" aria-labelledby="tab-title" hidden={tab !== 'title'}>
        <label>
          {$t('spineText')}
          <input bind:value={spineText} maxlength="120" placeholder={title} aria-describedby="spine-text-hint" />
        </label>
        <p class="muted" id="spine-text-hint">{$t('spineTextHint')}</p>
        <div class="pair">
          <label>
            {$t('titleDirection')}
            <select bind:value={titleDirection}>
              {#each TITLE_DIRECTIONS as option}
                <option value={option}>{$t(`direction_${option}`)}</option>
              {/each}
            </select>
          </label>
          <label>
            {$t('titleFinish')}
            <select bind:value={titleFinish}>
              {#each TITLE_FINISHES as option}
                <option value={option}>{$t(`finish_${option}`)}</option>
              {/each}
            </select>
          </label>
        </div>
        <div class="pair">
          <label class="check"><input type="checkbox" bind:checked={titleCapitals} />{$t('titleCapitals')}</label>
          <label class="check"><input type="checkbox" bind:checked={titleSpaced} />{$t('titleSpaced')}</label>
        </div>
        <FontPicker bind:value={titleFont} fonts={data.fonts ?? []} label={$t('font')} sample={title || $t('title')} />
        <label>
          {$t('size')}
          <input type="range" bind:value={titleSize} min={TITLE_SIZE.min} max={TITLE_SIZE.max} />
        </label>
        {#if titleFinish === 'ink'}
          <ColorChoice bind:value={titleColor} label={$t('ownColor')} />
        {/if}
      </div>
      <div class="stack" role="tabpanel" id="panel-magic" aria-labelledby="tab-magic" hidden={tab !== 'magic'}>
        <div class="pair">
          <label>
            {$t('effect')}
            <select bind:value={effect} onchange={chooseEffect}>
              <option value="">{$t('effect_none')}</option>
              {#each EFFECTS as option}
                <option value={option}>{$t(`effect_${option}`)}</option>
              {/each}
            </select>
          </label>
          {#if effect}
            <label>{$t('effectColor')}<input type="color" bind:value={effectColor} oninput={() => (ownEffectColor = true)} /></label>
          {/if}
        </div>
        <div class="pair">
          <label>
            {$t('emblem')}
            <select bind:value={emblem}>
              <option value="">{$t('emblem_none')}</option>
              {#each EMBLEMS as option}
                <option value={option}>{$t(`emblem_${option}`)}</option>
              {/each}
            </select>
          </label>
          <label>
            {$t('volume')}
            <input type="number" bind:value={volume} min={VOLUME.min} max={VOLUME.max} step="1" />
          </label>
        </div>
        {#if metalFits}
          <div class="pair">
            <label>
              {$t('metal')}
              <select bind:value={metal}>
                <option value="">{$t('noMetal')}</option>
                {#each METALS as option}
                  <option value={option}>{$t(`metal_${option}`)}</option>
                {/each}
              </select>
            </label>
            {#if metal}
              <label>
                {$t('fittings')}
                <select bind:value={fittings}>
                  {#each FITTINGS as option}
                    <option value={option}>{$t(`fittings_${option}`)}</option>
                  {/each}
                </select>
              </label>
            {/if}
          </div>
        {/if}
        <div class="pair">
          <label>
            {$t('ribbon')}
            <select bind:value={ribbon}>
              {#each RIBBONS as option}
                <option value={option}>{$t(`ribbon_${option}`)}</option>
              {/each}
            </select>
          </label>
          {#if ribbon !== 'off'}
            <label>{$t('ribbonColor')}<input type="color" bind:value={ribbonColor} /></label>
          {/if}
        </div>
      </div>
    </div>
    <div class="actions end save">
      <button type="button" onclick={cancel}>{$t('cancel')}</button>
      <button class="primary" disabled={saving} onclick={showWrong}>{$t('save')}</button>
    </div>
  </form>
</Modal>

{#if cropping}
  <CoverCrop picture={cropping} onsave={chooseCover} onclose={() => (cropping = undefined)} />
{/if}

{#if painting === 'cover'}
  <PixelEditor
    title={$t('paintCover')}
    art={coverArt}
    {...COVER_ART}
    starter={(width, height) => coverStarter(draft, width, height)}
    onsave={(art) => (coverArt = art)}
    onclose={() => (painting = undefined)}
  />
{/if}

{#if painting === 'spine'}
  <PixelEditor
    title={$t('paintSpine')}
    art={spineArt}
    width={Math.round(spineWidth / 2)}
    height={Math.round(spineHeight / 2)}
    starter={(width, height) => spineStarter(draft, width, height)}
    onsave={(art) => (spineArt = art)}
    onclose={() => (painting = undefined)}
  />
{/if}

<style>
  .check { display: flex; gap: 8px; align-items: center; }
  .check input { width: auto; min-height: 0; }

  .pair {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
    gap: 12px;
  }

  fieldset.pair { margin: 0; border: 3px solid var(--wood-dark); }

  [hidden] { display: none; }

  /* The book stays in view at the side, and the buttons at the bottom, while the rest scrolls. */
  .layout {
    display: grid;
    grid-template-columns: 96px minmax(0, 1fr);
    gap: 16px;
  }

  /* Tall enough for most tabs, so the window keeps its size when you change tab. */
  .main { align-content: start; min-height: min(640px, 100dvh - 190px); }

  .side { position: sticky; top: 0; align-self: start; }

  /* Room around the book, for effects that stick out of it. */
  .preview {
    display: flex;
    align-items: flex-end;
    justify-content: center;
    height: 180px;
    overflow: hidden;
    border-bottom: 10px solid var(--wood-light);
    background: var(--back);
  }

  /* The cover is shown beside the spine only where there is room for both. */
  .front { display: none; }

  @media (min-width: 900px) {
    .layout { grid-template-columns: 340px minmax(0, 1fr); }
    .preview { gap: 24px; height: 340px; }
    /* Twice as big: whole numbers keep the pixels square. */
    .spine { zoom: 2; }
    .front { --cover-width: 180px; display: block; align-self: center; }
    .in-tab { display: none; }
  }

  .save {
    position: sticky;
    z-index: 3;
    bottom: -16px;
    grid-column: 1 / -1;
    margin: 0 -16px -16px;
    padding: 12px 16px;
    background: var(--panel);
    box-shadow: 0 -4px 0 var(--wood-dark);
  }

  /* On phones the book goes on top. */
  @media (max-width: 560px) {
    .layout { grid-template-columns: minmax(0, 1fr); }
    .main { min-height: max(0px, 100dvh - 400px); }
    .side {
      z-index: 3;
      top: -16px;
      margin: 0 -16px;
      padding: 8px 16px;
      background: var(--panel);
    }
    .preview { height: 168px; }
  }

  /* With very little height (a phone on its side, or its keyboard open) nothing is pinned. */
  @media (max-height: 480px) {
    .side, .save { position: static; }
  }
</style>
