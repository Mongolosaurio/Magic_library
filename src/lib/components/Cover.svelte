<!-- The saved cover picture, or a drawn cover in the colors of the spine. -->
<script lang="ts">
  import type { BookDetails } from '../data/types';
  import { fontFamily } from '../fonts/fonts';
  import { artUrl } from '../paint/art';
  import { readableOn } from '../theme/spines';

  let { book }: { book: BookDetails } = $props();

  let url = $state('');
  let naturalWidth = $state(0);
  /** Wider than it is ever shown: it is made smaller smoothly, or small letters would look broken. */
  const big = $derived(naturalWidth > 320);

  $effect(() => {
    if (!book.cover) return;
    const created = URL.createObjectURL(book.cover);
    url = created;
    return () => URL.revokeObjectURL(created);
  });
</script>

{#if book.coverArt}
  <div class="painted" style:background-image={artUrl(book.coverArt)} role="img" aria-label={book.title}></div>
{:else if book.cover && url}
  <img src={url} alt={book.title} class:big bind:naturalWidth />
{:else}
  <div
    class="drawn"
    style:background={book.spineColor}
    style:border-color={book.accentColor}
    style:color={readableOn(book.spineColor)}
  >
    <strong style:font-family={fontFamily(book.titleFont)} style:color={book.titleColor}>{book.title}</strong>
    <span>{book.author}</span>
  </div>
{/if}

<style>
  img, .drawn, .painted {
    width: var(--cover-width, 140px);
    height: calc(var(--cover-width, 140px) * 10 / 7);
    object-fit: cover;
    box-shadow: 4px 4px 0 #0008;
  }

  .big { image-rendering: auto; }

  .painted { background: #666 center / 100% 100%; }

  .drawn {
    /* Not the font of the window around it. */
    font-family: 'Pixelify Sans', system-ui, sans-serif;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 12px;
    overflow: hidden;
    border: 6px double;
    text-align: center;
    overflow-wrap: anywhere;
  }
</style>
