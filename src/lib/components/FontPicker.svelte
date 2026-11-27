<!-- Choose a font: one of the included ones, one of yours, or upload a new one. -->
<script lang="ts">
  import { BUILTIN_FONTS, customId, fontFamily, type CustomFont } from '../fonts/fonts';
  import { importFont, type FontProblem } from '../fonts/load';
  import { t } from '../i18n';

  let {
    value = $bindable(),
    fonts,
    label,
    sample,
  }: {
    /** A font id; '' is the normal font. */
    value: string;
    /** The uploaded fonts. */
    fonts: CustomFont[];
    label: string;
    sample: string;
  } = $props();

  let problem = $state<FontProblem>();
  let fileInput: HTMLInputElement;

  // A deleted font shows as the normal one.
  const known = $derived(
    !value.startsWith('custom:') || fonts.some((font) => customId(font.id) === value),
  );

  async function upload() {
    const file = fileInput.files?.[0];
    fileInput.value = '';
    if (!file) return;
    const result = await importFont(file);
    problem = 'problem' in result ? result.problem : undefined;
    if ('id' in result) value = result.id;
  }
</script>

<div class="picker">
  <label>
    {label}
    <select value={known ? value : ''} onchange={(event) => (value = event.currentTarget.value)}>
      <option value="">{$t('fontNormal')}</option>
      {#each Object.entries(BUILTIN_FONTS).slice(1) as [id, name]}
        <option value={id} style:font-family={fontFamily(id)}>{name}</option>
      {/each}
      {#each fonts as font (font.id)}
        <option value={customId(font.id)}>{font.name}</option>
      {/each}
    </select>
  </label>
  <p class="sample" style:font-family={fontFamily(value)}>{sample}</p>
  <div class="actions">
    <button type="button" onclick={() => fileInput.click()}>{$t('uploadFont')}</button>
    <input bind:this={fileInput} type="file" accept=".ttf,.otf,.woff,.woff2" onchange={upload} hidden />
  </div>
  {#if problem}
    <p role="alert">{$t(problem)}</p>
  {/if}
</div>

<style>
  .picker { display: grid; gap: 6px; }
  p { margin: 0; }

  .sample {
    padding: 6px 10px;
    overflow: hidden;
    background: #f1e4c3;
    color: #33230f;
    font-size: 1.2rem;
    overflow-wrap: anywhere;
  }
</style>
