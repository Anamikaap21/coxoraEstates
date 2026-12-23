/**
 * Centralized reference-counted background scroll lock manager.
 * Locks both document/body AND scoped scroll containers (e.g. AdminLayout <main>)
 * while preserving scroll positions and supporting nested modals.
 */

const activeLocks = new Set();
let snapshot = null;

const SCROLL_KEYS = new Set([
  " ",
  "Spacebar",
  "PageUp",
  "PageDown",
  "End",
  "Home",
  "ArrowUp",
  "ArrowDown",
]);

const preventBackgroundWheel = (e) => {
  const target = e.target;
  if (!(target instanceof Element)) {
    e.preventDefault();
    return;
  }

  const scrollBody = target.closest('[data-modal-scroll="true"]');
  if (!scrollBody) {
    e.preventDefault();
    return;
  }

  // If modal body doesn't actually overflow, prevent wheel chaining
  if (scrollBody.scrollHeight <= scrollBody.clientHeight) {
    e.preventDefault();
  }
};

const preventBackgroundTouchMove = (e) => {
  const target = e.target;
  if (!(target instanceof Element)) {
    e.preventDefault();
    return;
  }

  const scrollBody = target.closest('[data-modal-scroll="true"]');
  if (!scrollBody || scrollBody.scrollHeight <= scrollBody.clientHeight) {
    e.preventDefault();
  }
};

const preventBackgroundKeyScroll = (e) => {
  if (!SCROLL_KEYS.has(e.key)) return;
  const active = document.activeElement;
  if (!active) return;

  const tag = active.tagName;
  if (
    ["INPUT", "TEXTAREA", "SELECT", "OPTION"].includes(tag) ||
    active.isContentEditable ||
    active.closest('[data-modal-scroll="true"]')
  ) {
    return;
  }

  e.preventDefault();
};

export const acquireScrollLock = () => {
  const token = Symbol("modal-scroll-lock");
  if (typeof document === "undefined" || typeof window === "undefined") {
    activeLocks.add(token);
    return token;
  }

  if (activeLocks.size === 0) {
    const html = document.documentElement;
    const body = document.body;
    const scrollbarWidth = Math.max(0, window.innerWidth - html.clientWidth);

    const lockedTargets = [];
    document
      .querySelectorAll('[data-scroll-lock-target="true"]')
      .forEach((el) => {
        lockedTargets.push({
          el,
          scrollTop: el.scrollTop,
          scrollLeft: el.scrollLeft,
          overflowY: el.style.overflowY,
          overflowX: el.style.overflowX,
          overscrollBehavior: el.style.overscrollBehavior,
        });
        el.style.overflowY = "hidden";
        el.style.overflowX = "hidden";
        el.style.overscrollBehavior = "none";
      });

    snapshot = {
      scrollX: window.scrollX || 0,
      scrollY: window.scrollY || 0,
      htmlOverflow: html.style.overflow,
      bodyOverflow: body.style.overflow,
      bodyPaddingRight: body.style.paddingRight,
      bodyOverscrollBehavior: body.style.overscrollBehavior,
      lockedTargets,
    };

    if (scrollbarWidth > 0) {
      const computedPad =
        parseFloat(window.getComputedStyle(body).paddingRight || "0") || 0;
      body.style.paddingRight = `${computedPad + scrollbarWidth}px`;
    }

    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    body.style.overscrollBehavior = "none";

    document.addEventListener("wheel", preventBackgroundWheel, {
      passive: false,
    });
    document.addEventListener("touchmove", preventBackgroundTouchMove, {
      passive: false,
    });
    document.addEventListener("keydown", preventBackgroundKeyScroll);
  }

  activeLocks.add(token);
  return token;
};

export const releaseScrollLock = (token) => {
  if (!token || !activeLocks.has(token)) return;
  activeLocks.delete(token);

  if (
    activeLocks.size === 0 &&
    snapshot &&
    typeof document !== "undefined" &&
    typeof window !== "undefined"
  ) {
    document.removeEventListener("wheel", preventBackgroundWheel);
    document.removeEventListener("touchmove", preventBackgroundTouchMove);
    document.removeEventListener("keydown", preventBackgroundKeyScroll);

    const html = document.documentElement;
    const body = document.body;

    html.style.overflow = snapshot.htmlOverflow;
    body.style.overflow = snapshot.bodyOverflow;
    body.style.paddingRight = snapshot.bodyPaddingRight;
    body.style.overscrollBehavior = snapshot.bodyOverscrollBehavior;

    for (const item of snapshot.lockedTargets) {
      if (item.el && item.el.isConnected) {
        item.el.style.overflowY = item.overflowY;
        item.el.style.overflowX = item.overflowX;
        item.el.style.overscrollBehavior = item.overscrollBehavior;
        item.el.scrollTop = item.scrollTop;
        item.el.scrollLeft = item.scrollLeft;
      }
    }

    snapshot = null;
  }
};

export const getActiveScrollLockCount = () => activeLocks.size;
