import { useEffect, useId, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import type { RoomId } from '../core/types.js';

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  /** 'sheet' fills the screen height from the right edge. */
  variant?: 'dialog' | 'sheet';
  /** Defaults to the room of whatever had focus when the modal opened. */
  room?: RoomId;
}

export function Modal({ open, onClose, title, children, variant = 'dialog', room }: ModalProps) {
  const titleId = useId();
  const panel = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const roomRef = useRef<string | undefined>(room);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  if (open && opener.current === null && typeof document !== 'undefined') {
    opener.current = document.activeElement as HTMLElement | null;
    roomRef.current = room ?? opener.current?.closest<HTMLElement>('[data-room]')?.dataset.room;
  }

  useEffect(() => {
    if (!open) return;
    const root = panel.current;
    if (!root) return;
    const focusables = () => [...root.querySelectorAll<HTMLElement>(FOCUSABLE)];
    (focusables()[0] ?? root).focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        closeRef.current();
        return;
      }
      if (e.key !== 'Tab') return;
      const items = focusables();
      const first = items[0];
      const last = items[items.length - 1];
      if (!first || !last) {
        e.preventDefault();
        return;
      }
      const current = document.activeElement;
      if (e.shiftKey && (current === first || !root.contains(current))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (current === last || !root.contains(current))) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      const back = opener.current;
      opener.current = null;
      if (back?.isConnected) back.focus();
    };
  }, [open]);

  if (!open) return null;
  const sheet = variant === 'sheet';
  return createPortal(
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions -- backdrop click only repeats the Close button and Escape.
    <div
      data-room={roomRef.current}
      className={`fixed inset-0 z-50 flex bg-black/70 ${sheet ? 'justify-end' : 'items-center justify-center p-4'}`}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`panel flex flex-col overflow-y-auto overscroll-contain ${
          sheet ? 'h-full w-full max-w-md rounded-none' : 'max-h-full w-full max-w-2xl'
        }`}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-rule bg-surface px-4 py-3">
          <h2 id={titleId} className="text-xl">
            {title}
          </h2>
          <button type="button" onClick={onClose} className="min-h-touch rounded-md border border-rule px-3">
            Close
          </button>
        </div>
        <div className="p-4 sm:p-5">{children}</div>
      </div>
    </div>,
    document.body,
  );
}
