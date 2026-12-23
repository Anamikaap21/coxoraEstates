import { useEffect, useRef } from "react";
import { acquireScrollLock, releaseScrollLock } from "../utils/scrollLock";

const topModalStack = [];

const FOCUSABLE_SELECTOR = [
  'a[href]:not([disabled]):not([tabindex="-1"])',
  'button:not([disabled]):not([tabindex="-1"])',
  'textarea:not([disabled]):not([tabindex="-1"])',
  'input:not([type="hidden"]):not([disabled]):not([tabindex="-1"])',
  'select:not([disabled]):not([tabindex="-1"])',
  '[tabindex]:not([tabindex="-1"]):not([disabled])',
].join(",");

/**
 * Shared modal behavior hook:
 * - Reference-counted scroll lock (desktop + mobile + AdminLayout main pane)
 * - Nested modal Escape stacking (only top-most modal closes on Escape)
 * - Keyboard focus trap + focus restoration on close/unmount
 */
export default function useModalBehavior({
  isOpen,
  onClose,
  containerRef,
  closeOnEscape = true,
}) {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!isOpen) return undefined;

    const modalId = Symbol("modal-instance");
    topModalStack.push(modalId);
    const lockToken = acquireScrollLock();

    const previousFocus =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const focusFrame = window.requestAnimationFrame(() => {
      const container = containerRef?.current;
      if (!container) return;
      if (!container.contains(document.activeElement)) {
        const focusable = container.querySelectorAll(FOCUSABLE_SELECTOR);
        if (focusable.length > 0 && focusable[0] instanceof HTMLElement) {
          focusable[0].focus({ preventScroll: true });
        } else {
          container.focus({ preventScroll: true });
        }
      }
    });

    const handleKeyDown = (e) => {
      const isTopMost = topModalStack[topModalStack.length - 1] === modalId;
      if (!isTopMost) return;

      if (e.key === "Escape" && closeOnEscape) {
        e.preventDefault();
        onCloseRef.current?.();
        return;
      }

      if (e.key === "Tab" && containerRef?.current) {
        const focusable = Array.from(
          containerRef.current.querySelectorAll(FOCUSABLE_SELECTOR)
        ).filter((el) => el instanceof HTMLElement && el.offsetParent !== null);

        if (focusable.length === 0) {
          e.preventDefault();
          containerRef.current.focus({ preventScroll: true });
          return;
        }

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey) {
          if (
            document.activeElement === first ||
            !containerRef.current.contains(document.activeElement)
          ) {
            e.preventDefault();
            last.focus({ preventScroll: true });
          }
        } else if (
          document.activeElement === last ||
          !containerRef.current.contains(document.activeElement)
        ) {
          e.preventDefault();
          first.focus({ preventScroll: true });
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.removeEventListener("keydown", handleKeyDown);
      const idx = topModalStack.indexOf(modalId);
      if (idx !== -1) topModalStack.splice(idx, 1);
      releaseScrollLock(lockToken);

      if (previousFocus && previousFocus.isConnected) {
        window.requestAnimationFrame(() => {
          previousFocus.focus({ preventScroll: true });
        });
      }
    };
    // Intentionally exclude onClose & ref objects so inline callbacks never reorder the stack
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, closeOnEscape]);
}
