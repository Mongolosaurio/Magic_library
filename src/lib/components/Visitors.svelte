<!-- One lane of the landscape: visitors cross it one after another, chosen by chance. -->
<script lang="ts">
  import type { Visitor } from '../theme/scenery';
  import Living from './Living.svelte';

  let { actors, lane, wide, rows, first }: {
    actors: Visitor[]; lane: [from: number, to: number]; wide: number; rows: number;
    /** How far on its way the first one already is (0 to 1), so that the lane is not empty at the start. */
    first: number;
  } = $props();

  let turn = $state(0);
  const pick = (not?: Visitor) => {
    const others = actors.filter((actor) => actor !== not);
    return others[Math.floor(Math.random() * others.length)];
  };
  let actor = $state.raw(pick());
  let seed = $state(Math.floor(Math.random() * 1e6));
  let height = $state(Math.random());

  function next() {
    actor = pick(actor);
    seed = Math.floor(Math.random() * 1e6);
    height = Math.random();
    turn++;
  }

  const top = $derived(Math.round(rows * (lane[0] + (lane[1] - lane[0]) * height)) * 2);
  const steps = $derived(wide + actor.width * 2);
  // The first one is on its way; the others leave a while of empty sky.
  const delay = $derived(turn ? 5 : -first * actor.seconds);
</script>

{#key turn}
  <div
    class="visitor"
    style:top="{top}px"
    style:--start="{wide}px"
    style:animation-duration="{actor.seconds}s"
    style:animation-delay="{delay}s"
    style:animation-timing-function="steps({steps})"
    onanimationend={next}
  >
    <Living {actor} {seed} width={actor.width} height={actor.height} />
  </div>
{/key}

<style>
  .visitor {
    position: absolute;
    left: 0;
    /* Where it rests if the person prefers no movement. */
    transform: translateX(calc(var(--start) * 0.8));
    animation: cross linear both;
    will-change: transform;
  }

  @keyframes cross {
    from { transform: translateX(var(--start)); }
    to { transform: translateX(-100%); }
  }
</style>
