/**
 * Plays the closing animation for a sheet that React removes straight away, which is what happens
 * after a save: the parent stops rendering the modal, so there is nothing left to animate.
 *
 * Call it from a layout-effect cleanup, while the sheet is still in the document. It animates a
 * lifeless copy, and only once the original is really gone (Strict Mode and hidden routes run
 * cleanups too, but keep the element).
 */
const EXIT_REMOVE_MS = 320;

export function playSheetExit(root: HTMLElement) {
  const ghost = root.cloneNode(true) as HTMLElement;
  const scrollTop = root.querySelector("[data-sheet-scroll]")?.scrollTop ?? 0;

  // cloneNode copies attributes, not what the user typed or picked.
  const fields = root.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>("input, textarea, select");
  ghost
    .querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>("input, textarea, select")
    .forEach((field, index) => {
      field.value = fields[index].value;
    });

  ghost.removeAttribute("role");
  ghost.removeAttribute("aria-modal");
  ghost.removeAttribute("aria-labelledby");
  ghost.setAttribute("aria-hidden", "true");
  ghost.setAttribute("data-sheet-ghost", "");
  ghost.inert = true;
  ghost.classList.add("pointer-events-none");

  const backdrop = ghost.querySelector("[data-sheet-backdrop]");
  backdrop?.classList.remove("animate-fade");
  backdrop?.classList.add("animate-fade-out");
  const panel = ghost.querySelector("[data-sheet-panel]");
  panel?.classList.remove("animate-sheet", "sm:animate-rise");
  panel?.classList.add("animate-sheet-out", "sm:animate-fall");

  queueMicrotask(() => {
    if (root.isConnected) return;
    document.body.append(ghost);
    const scrollArea = ghost.querySelector("[data-sheet-scroll]");
    if (scrollArea) scrollArea.scrollTop = scrollTop;
    window.setTimeout(() => ghost.remove(), EXIT_REMOVE_MS);
  });
}
