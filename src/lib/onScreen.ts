// Tells when an element comes near the visible part of the page, once.
// Used to draw books only when they are about to be seen: big libraries open faster.

type Callback = () => void;
const waiting = new Map<Element, Callback>();
let observer: IntersectionObserver | undefined;

/** Svelte action: `use:onScreen={() => ...}` calls it the first time the element is near. */
export function onScreen(node: Element, callback: Callback) {
  if (typeof IntersectionObserver === 'undefined') {
    callback();
    return {};
  }
  observer ??= new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        waiting.get(entry.target)?.();
        waiting.delete(entry.target);
        observer!.unobserve(entry.target);
      }
    },
    // A screen's height of margin, so books are ready before they scroll into view.
    { rootMargin: '100% 50%' },
  );
  waiting.set(node, callback);
  observer.observe(node);
  return {
    destroy() {
      waiting.delete(node);
      observer?.unobserve(node);
    },
  };
}
