<script lang="ts">
  import { t } from '../i18n';
  import type { ui } from '../ui.svelte';
  import Modal from './Modal.svelte';

  let { question }: { question: NonNullable<typeof ui.question> } = $props();

  let value = $derived(question.initial ?? '');
  const asksText = $derived(question.initial !== undefined);

  function submit(event: SubmitEvent) {
    event.preventDefault();
    question.answer(value);
  }
</script>

<Modal title={question.message} onclose={() => question.answer(null)}>
  <form class="stack" onsubmit={submit}>
    {#if asksText}
      <!-- svelte-ignore a11y_autofocus -->
      <input bind:value required maxlength="80" aria-label={$t('name')} autofocus />
    {/if}
    <div class="actions end">
      <button type="button" onclick={() => question.answer(null)}>{$t('cancel')}</button>
      <button class="primary">{$t('accept')}</button>
    </div>
  </form>
</Modal>
