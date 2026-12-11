import styles from './Sheet.module.css';

/**
 * Lets a closed sheet glide away. React removes the real sheet at once, so every action stays instant.
 * This shows a lifeless copy in its place, which slides down and then deletes itself.
 */
export function playSheetExit(sheet: HTMLElement): void {
  const scrollTop = sheet.scrollTop;
  // Rows that scroll sideways. A copy would jump back to their start.
  const rows = [...sheet.querySelectorAll('*')].map((element) => element.scrollLeft);

  // Wait until React has really removed the sheet. This still runs before the next frame is drawn.
  queueMicrotask(() => {
    if (sheet.isConnected) return;

    const copy = document.createElement('div');
    copy.className = sheet.className;
    copy.append(...[...sheet.childNodes].map((node) => node.cloneNode(true)));

    const layer = document.createElement('div');
    layer.className = styles.exit ?? '';
    layer.inert = true;
    layer.append(copy);
    document.body.append(layer);
    copy.scrollTop = scrollTop;
    copy.querySelectorAll('*').forEach((element, index) => {
      if (rows[index]) element.scrollLeft = rows[index];
    });

    const animations = layer.getAnimations({ subtree: true });
    void Promise.allSettled(animations.map((animation) => animation.finished)).then(() => layer.remove());
  });
}
