<script lang="ts">
  import { untrack } from 'svelte';
  import { createBook, updateBook } from '../data/books';
  import { keepStorage } from '../data/persist';
  import {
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
  } from '../data/types';
  import { TITLE_SIZE } from '../fonts/fonts';
  import { t } from '../i18n';
  import { COVER_ART } from '../paint/art';
  import { coverStarter, spineStarter } from '../paint/starters';
  import { EFFECT_COLORS } from '../theme/effectArt';
  import { randomSpine } from '../theme/spines';
  import { close, notify, open } from '../ui.svelte';
  import BookSpine from './BookSpine.svelte';
  import ColorChoice from './ColorChoice.svelte';
  import Cover from './Cover.svelte';
  import FontPicker from './FontPicker.svelte';
  import Modal from './Modal.svelte';
  import PixelEditor from './PixelEditor.svelte';

  let {
    data,
    bookId,
    place,
    prefill,
    coverMissing = false,
  }: {
    data: LibraryData;
    bookId?: string;
    place?: Place;
    prefill?: Partial<BookDetails>;
    coverMissing?: boolean;
  } = $props();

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
  let format = $state<Format>(start.format ?? 'book');
  let unit = $state<Unit>(start.unit ?? 'page');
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
  let titleSize = $state<number>(start.titleSize ?? TITLE_SIZE.normal);
  let titleColor = $state(start.titleColor ?? '');
  let kind = $state<BookKind>(start.kind ?? 'book');
  let shape = $state<Shape>(start.shape ?? 'straight');
  let kindShape = $state<KindShape | undefined>(start.kindShape);
  let kindPattern = $state<KindPattern | undefined>(start.kindPattern);
  let emblem = $state<Emblem | ''>(start.emblem ?? '');
  let effect = $state<Effect | ''>(start.effect ?? '');
  let effectColor = $state(start.effectColor ?? start.accentColor);
  let spineText = $state(start.spineText ?? '');
  let titleDirection = $state<TitleDirection>(start.titleDirection ?? 'auto');
  let titleCapitals = $state(start.titleCapitals ?? false);
  let titleSpaced = $state(start.titleSpaced ?? false);
  let titleFinish = $state<TitleFinish>(start.titleFinish ?? 'ink');
  let metal = $state<Metal | ''>(start.metal ?? '');
  let fittings = $state<Fittings>(start.fittings ?? 'corners');
  let volume = $state<number | null | undefined>(start.volume);
  let ribbon = $state<Ribbon>(start.ribbon ?? 'auto');
  const RIBBON_COLOR = '#c0392b';
  let ribbonColor = $state(start.ribbonColor ?? RIBBON_COLOR);
  /** Metal parts fit bound books; printed covers and scrolls have none. */
  const metalFits = $derived(kind === 'book' || kind === 'worn' || kind === 'grimoire');
  let painting = $state<'spine' | 'cover'>();
  let saving = $state(false);

  const draft = $derived.by((): BookDetails => ({
    title: title.trim(),
    author: author.trim(),
    spineColor,
    accentColor,
    spineHeight,
    spineWidth,
    spinePattern,
    ...(typeof year === 'number' && { year: Math.trunc(year) }),
    ...(dateRead && { dateRead }),
    ...(rating && { rating }),
    ...(notes.trim() && { notes: notes.trim() }),
    ...(format !== 'book' && { format }),
    ...(unit !== 'page' && { unit }),
    ...(typeof total === 'number' && total >= 1 && { total: Math.trunc(total) }),
    ...(cover && { cover }),
    ...(coverArt && { coverArt }),
    ...(effect && { effect, effectColor }),
    ...(kind !== 'book' && { kind }),
    ...((kind === 'book' || kind === 'worn') && shape !== 'straight' && { shape }),
    ...(kindShape && shapesOf(kind).indexOf(kindShape) > 0 && { kindShape }),
    ...(kindPattern && patternsOf(kind).indexOf(kindPattern) > 0 && { kindPattern }),
    ...(emblem && { emblem }),
    ...(titleFont && { titleFont }),
    ...(titleSize !== TITLE_SIZE.normal && { titleSize }),
    ...(titleColor && { titleColor }),
    ...(spineArt && { spineArt }),
    ...(spineArt && hideSpineTitle && { hideSpineTitle }),
    ...(spineText.trim() && { spineText: spineText.trim() }),
    ...(titleDirection !== 'auto' && { titleDirection }),
    ...(titleCapitals && { titleCapitals }),
    ...(titleSpaced && { titleSpaced }),
    ...(titleFinish !== 'ink' && { titleFinish }),
    ...(metal && metalFits && { metal, fittings }),
    ...(typeof volume === 'number' && volume >= VOLUME.min && { volume: Math.min(VOLUME.max, Math.trunc(volume)) }),
    ...(ribbon !== 'auto' && { ribbon }),
    ...(ribbon !== 'off' && ribbonColor !== RIBBON_COLOR && { ribbonColor }),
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
    ({ kindShape, kindPattern } = look);
    fitKind();
  }

  function cancel() {
    if (bookId) open({ type: 'bookDetail', bookId });
    else close();
  }

  async function save(event: SubmitEvent) {
    event.preventDefault();
    if (!draft.title || saving) return;
    saving = true;
    try {
      const relocated = bookId
        ? await updateBook(bookId, draft)
        : (await createBook(draft, place)).relocated;
      if (relocated) notify('relocated');
      // With the first book there is something to keep: ask the browser not to delete it.
      if (!bookId && data.books.length === 0) keepStorage();
      cancel();
    } finally {
      saving = false;
    }
  }
</script>

<Modal title={$t(bookId ? 'editBook' : 'newBook')} onclose={cancel}>
  <form class="stack" onsubmit={save}>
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
      <div class="actions"><Cover book={draft} /></div>
    {:else if coverMissing}
      <p class="muted">{$t('coverUnavailable')}</p>
    {/if}
    <div class="actions">
      <button type="button" onclick={() => (painting = 'cover')}>{$t('paintCover')}</button>
      {#if coverArt}
        <button type="button" onclick={() => (coverArt = undefined)}>{$t('removeArt')}</button>
      {:else if cover}
        <button type="button" onclick={() => (cover = undefined)}>{$t('removeCover')}</button>
      {/if}
    </div>

    <fieldset>
      <legend>{$t('spine')}</legend>
      <div class="preview"><BookSpine book={{ ...draft, title: draft.title || $t('title') }} /></div>
      <div class="stack options">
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
          {#if kind === 'book' || kind === 'worn'}
            <label>
              {$t('shape')}
              <select bind:value={shape}>
                {#each SHAPES as option}
                  <option value={option}>{$t(`shape_${option}`)}</option>
                {/each}
              </select>
            </label>
          {/if}
          {#if kind === 'book' || kind === 'worn'}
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
    </fieldset>

    <fieldset class="stack">
      <legend>{$t('titleStyle')}</legend>
      <div class="options stack">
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
    </fieldset>

    <fieldset class="stack">
      <legend>{$t('extras')}</legend>
      <div class="options stack">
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
      </div>
    </fieldset>

    <div class="actions end">
      <button type="button" onclick={cancel}>{$t('cancel')}</button>
      <button class="primary" disabled={saving}>{$t('save')}</button>
    </div>
  </form>
</Modal>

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

  fieldset {
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
    min-width: 0;
    margin: 0;
    border: 3px solid var(--wood-dark);
  }

  .preview {
    display: flex;
    flex: none;
    align-items: flex-end;
    justify-content: center;
    width: 80px;
    min-height: 160px;
    padding-bottom: 6px;
    border-bottom: 10px solid var(--wood-light);
    background: var(--back);
  }

  .options { flex: 1; min-width: 200px; }
</style>
