<!--
  The days of one year, a column for each week. A day is lit when a book was finished
  or has a progress note on it; choosing it lists those books.
-->
<script lang="ts">
  import { formatDate, readDay, today } from '../dates';
  import { language, t } from '../i18n';
  import type { Book } from '../data/types';
  import { activity, longestStreak } from '../stats/stats';

  let {
    books,
    year = $bindable(),
    day = $bindable(),
    focus,
    onpick,
  }: {
    books: Book[];
    year: number;
    /** The chosen day, as YYYY-MM-DD. */
    day?: string;
    /** The book of the chosen day to select at the start, when coming back from it. */
    focus?: string;
    onpick: (bookId: string) => void;
  } = $props();

  const all = $derived(activity(books));
  const inYear = $derived([...all.keys()].filter((date) => date.startsWith(`${year}-`)));
  const years = $derived([...all.keys()].map((date) => readDay(date)!.year));
  const first = $derived(Math.min(new Date().getFullYear(), ...years));
  const last = $derived(Math.max(new Date().getFullYear(), ...years));
  const chosen = $derived(day?.startsWith(`${year}-`) ? all.get(day) : undefined);

  const days = $derived.by(() => {
    const list: string[] = [];
    for (const date = new Date(Date.UTC(year, 0, 1)); date.getUTCFullYear() === year; date.setUTCDate(date.getUTCDate() + 1)) {
      list.push(date.toISOString().slice(0, 10));
    }
    return list;
  });
  /** Empty squares before 1 January, so that each line is one day of the week, Monday first. */
  const blanks = $derived((new Date(Date.UTC(year, 0, 1)).getUTCDay() + 6) % 7);
  const months = $derived(
    Array.from({ length: 12 }, (_, month) => ({
      name: new Date(2000, month, 1).toLocaleDateString($language, { month: 'short' }),
      week: Math.floor((blanks + (Date.UTC(year, month, 1) - Date.UTC(year, 0, 1)) / 86_400_000) / 7),
    })),
  );

  /** A long grid starts where the newest reading is. */
  function scrollToLatest(node: HTMLElement) {
    const frame = requestAnimationFrame(() => {
      const lit = node.querySelectorAll<HTMLElement>('button');
      const target = node.querySelector<HTMLElement>('[aria-pressed="true"]') ?? lit[lit.length - 1];
      if (target) node.scrollLeft = target.offsetLeft - node.clientWidth / 2;
    });
    return { destroy: () => cancelAnimationFrame(frame) };
  }

  function restore(node: HTMLElement, wanted: boolean) {
    if (wanted) requestAnimationFrame(() => node.focus());
  }
</script>

<div class="year">
  <button aria-label={$t('previousYear')} title={$t('previousYear')} disabled={year <= first} onclick={() => year--}>◀</button>
  <h3 aria-live="polite">{year}</h3>
  <button aria-label={$t('nextYear')} title={$t('nextYear')} disabled={year >= last} onclick={() => year++}>▶</button>
</div>

<dl class="totals">
  <div><dt>{$t('calendarDays')}</dt><dd>{inYear.length}</dd></div>
  <div><dt>{$t('calendarStreak')}</dt><dd>{longestStreak(inYear)}</dd></div>
</dl>

{#key year}
  <div class="scroll" use:scrollToLatest>
    <div class="months" aria-hidden="true">
      {#each months as month}
        <span style:grid-column="{month.week + 1} / span 4">{month.name}</span>
      {/each}
    </div>
    <div class="grid">
      {#each { length: blanks } as _}
        <span></span>
      {/each}
      {#each days as date (date)}
        {@const found = all.get(date)}
        {#if found}
          {@const label = `${formatDate(date, $language)}: ${found.map((item) => item.book.title).join(', ')}`}
          <button
            class="day lit"
            class:finished={found.some((item) => item.finished)}
            class:today={date === today()}
            aria-pressed={date === day}
            aria-label={label}
            title={label}
            onclick={() => (day = date === day ? undefined : date)}
          ></button>
        {:else}
          <span class="day" class:today={date === today()}></span>
        {/if}
      {/each}
    </div>
  </div>
{/key}

<ul class="legend">
  <li><span class="day lit finished" aria-hidden="true"></span>{$t('calendarFinished')}</li>
  <li><span class="day lit" aria-hidden="true"></span>{$t('calendarNoted')}</li>
</ul>

{#if chosen && day}
  <section aria-live="polite">
    <h4>{formatDate(day, $language)}</h4>
    <ul class="books">
      {#each chosen as item (item.book.id)}
        <li>
          <button use:restore={focus === item.book.id} onclick={() => onpick(item.book.id)}>
            <span class="title">{item.book.title}</span>
            <span class="muted">{$t(item.finished ? 'calendarFinished' : 'calendarNoted')}</span>
          </button>
        </li>
      {/each}
    </ul>
  </section>
{:else}
  <p class="muted">{inYear.length ? $t('calendarHelp') : $t('calendarEmpty', { year })}</p>
{/if}

<style>
  h3, h4, p, ul, dl { margin: 0; }
  h3, h4 { color: var(--accent); }
  h4 { font-size: 1rem; }
  ul { padding: 0; list-style: none; }

  .year { display: flex; align-items: center; justify-content: center; gap: 16px; }

  .totals { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 8px; }
  .totals div { padding: 8px 12px; border: 2px solid var(--wood); }
  .totals dt { color: var(--muted); font-size: 0.85rem; }
  .totals dd { margin: 0; font-size: 1.8rem; }

  .scroll {
    --cell: 13px;
    --gap: 2px;
    position: relative;
    overflow-x: auto;
    padding: 4px 4px 8px;
  }

  .months, .grid {
    display: grid;
    gap: var(--gap);
    grid-auto-columns: var(--cell);
    width: max-content;
    margin-inline: auto;
  }

  .months {
    grid-template-columns: repeat(54, var(--cell));
    padding-bottom: 4px;
    color: var(--muted);
    font-size: 0.75rem;
  }

  .months span { grid-row: 1; white-space: nowrap; }

  .grid {
    grid-auto-flow: column;
    grid-template-columns: repeat(54, var(--cell));
    grid-template-rows: repeat(7, var(--cell));
  }

  .day {
    box-sizing: border-box;
    width: 13px;
    height: 13px;
    min-width: 0;
    min-height: 0;
    padding: 0;
    border: 0;
    border-radius: 0;
    background: rgb(255 255 255 / 9%);
    box-shadow: none;
  }

  .day.today { outline: 1px solid var(--text); }
  .day.lit { background: color-mix(in srgb, var(--accent) 45%, var(--panel)); }
  .day.lit.finished { background: var(--accent); }
  button.day { cursor: pointer; }
  button.day[aria-pressed='true'], button.day:focus-visible { outline: 2px solid var(--text); }

  .legend { display: flex; flex-wrap: wrap; justify-content: center; gap: 4px 16px; color: var(--muted); font-size: 0.85rem; }
  .legend li { display: flex; align-items: center; gap: 6px; }

  section, .books { display: grid; gap: 6px; }
  .books button { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 12px; width: 100%; text-align: left; }
  .title { overflow-wrap: anywhere; }
</style>
