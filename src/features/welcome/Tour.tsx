import { useEffect, useLayoutEffect, useRef } from 'react';
import { Button } from '../../components/Button';
import { playSheetExit } from '../../components/sheetExit';
import styles from './Tour.module.css';
import { TourPicture } from './TourPicture';
import { useTourViewModel } from './useTourViewModel';

/** What MRNY does, in a few pages to swipe through. Opens by itself the first time, and later from Settings. */
export function Tour({ onClose }: { onClose: (readDataWarning: boolean) => void }) {
  const vm = useTourViewModel(onClose);
  const dialog = useRef<HTMLDialogElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    // Otherwise the browser picks "Skip" and draws a ring around it.
    element?.focus();
    return () => element?.close();
  }, []);

  useLayoutEffect(() => {
    const element = dialog.current;
    return () => {
      if (element) playSheetExit(element);
    };
  }, []);

  const next = () => {
    const element = track.current;
    if (vm.isLast || !element) return vm.close();
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    element.scrollTo({ left: (vm.index + 1) * element.clientWidth, behavior: reduced ? 'auto' : 'smooth' });
  };

  return (
    <dialog
      ref={dialog}
      tabIndex={-1}
      className={styles.tour}
      aria-label="How MRNY works"
      onCancel={(event) => {
        event.preventDefault();
        vm.close();
      }}
    >
      <div className={styles.content}>
        <div className={styles.top}>
          {!vm.isLast && (
            <Button variant="text" onClick={vm.close}>
              Skip
            </Button>
          )}
        </div>

        {/* A row that scrolls and stops at each page, so the browser does the swiping. */}
        <div
          ref={track}
          className={styles.track}
          onScroll={(event) => {
            const { scrollLeft, clientWidth } = event.currentTarget;
            vm.setIndex(Math.round(scrollLeft / clientWidth));
          }}
        >
          {vm.pages.map((page, index) => (
            <section key={page.id} className={styles.page} aria-hidden={index !== vm.index}>
              <div className={styles.picture} aria-hidden={page.id !== 'install'}>
                <TourPicture page={page.id} />
              </div>
              <h2 className={styles.title}>{page.title}</h2>
              <p className={styles.text}>{page.text}</p>
            </section>
          ))}
        </div>

        <div className={styles.bottom}>
          <div className={styles.dots} role="img" aria-label={`Page ${vm.index + 1} of ${vm.pages.length}`}>
            {vm.pages.map((page, index) => (
              <span key={page.id} className={styles.dot} data-on={index === vm.index} />
            ))}
          </div>
          <Button variant="primary" onClick={next}>
            {vm.buttonLabel}
          </Button>
        </div>
      </div>
    </dialog>
  );
}
