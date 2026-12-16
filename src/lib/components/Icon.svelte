<!-- Small pixel art icons for buttons, in the color of the text around them. -->
<script module lang="ts">
  // Each text is one line of pixels; "#" is a filled one.
  const ICONS = {
    locked: [
      '...######...',
      '..##....##..',
      '..##....##..',
      '..##....##..',
      '.##########.',
      '.##########.',
      '.####..####.',
      '.####..####.',
      '.##########.',
      '.##########.',
    ],
    unlocked: [
      '...######...',
      '..##....##..',
      '..##....##..',
      '..##........',
      '.##########.',
      '.##########.',
      '.####..####.',
      '.####..####.',
      '.##########.',
      '.##########.',
    ],
    stats: [
      '.........##.',
      '.........##.',
      '.....##..##.',
      '.....##..##.',
      '.....##..##.',
      '.##..##..##.',
      '.##..##..##.',
      '.##..##..##.',
      '............',
      '############',
    ],
    // A pile of books with a bookmark.
    wanted: [
      '........#...',
      '.#######.#..',
      '.#.....#.#..',
      '.#######....',
      '..########..',
      '..#......#..',
      '..########..',
      '.##########.',
      '.#........#.',
      '.##########.',
    ],
    settings: [
      '.....##.....',
      '..#.####.#..',
      '.##########.',
      '..###..###..',
      '####....####',
      '####....####',
      '..###..###..',
      '.##########.',
      '..#.####.#..',
      '.....##.....',
    ],
  };
</script>

<script lang="ts">
  let { name }: { name: keyof typeof ICONS } = $props();

  const path = $derived(
    ICONS[name]
      .flatMap((line, y) => [...line.matchAll(/#+/g)].map((run) => `M${run.index} ${y}h${run[0].length}v1h-${run[0].length}z`))
      .join(''),
  );
</script>

<svg viewBox="0 0 12 10" width="24" height="20" fill="currentColor" shape-rendering="crispEdges" aria-hidden="true">
  <path d={path} />
</svg>

<style>
  svg { flex: none; }
</style>
