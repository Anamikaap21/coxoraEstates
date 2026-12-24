import { useRef } from "react";
import { X } from "lucide-react";
import useModalBehavior from "../../hooks/useModalBehavior";

export default function Modal({
  isOpen,
  onClose,
  title,
  children,
  footer = null,
  maxWidth = "max-w-xl",
}) {
  const dialogRef = useRef(null);

  useModalBehavior({
    isOpen,
    onClose,
    containerRef: dialogRef,
  });

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/70 p-3 backdrop-blur-sm sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        data-modal-content="true"
        className={`cx-modal-panel relative flex w-full ${maxWidth} min-h-0 flex-col overflow-hidden rounded-2xl border border-beige bg-white shadow-luxury focus:outline-none`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Modal Header */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-beige bg-white px-4 py-3 sm:px-6 sm:py-4">
          <h3 className="min-w-0 break-words font-heading text-lg font-semibold text-charcoal sm:text-xl">
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-lg p-1.5 text-neutral-500 transition hover:bg-ivory hover:text-charcoal"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Modal Body */}
        <div
          data-modal-scroll="true"
          className="cx-modal-body min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-4 py-4 sm:px-6 sm:py-5"
        >
          {children}
        </div>

        {/* Optional Sticky Footer */}
        {footer && (
          <div className="shrink-0 border-t border-beige bg-ivory/60 px-4 py-3 sm:px-6 sm:py-4">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
