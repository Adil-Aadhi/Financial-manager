"use client";

import React, {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { cn } from "@/lib/cn";
import { backdropStrength, restAfterDrag } from "./sheetDrag";
import { playSheetExit } from "./sheetExit";

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
  size?: "sm" | "md" | "lg";
}

const emptySubscribe = () => () => {};
const MOBILE_MODAL_QUERY = "(max-width: 639px)";
const CLOSE_FALLBACK_MS = 450;
const SETTLE_MS = 300;
const SETTLE_EASING = "cubic-bezier(0.22, 1, 0.36, 1)";
/** Holding still this long before letting go means the drag has no speed left. */
const PAUSE_MS = 80;

interface DragState {
  pointerId: number;
  startY: number;
  startHeight: number;
  lastY: number;
  lastAt: number;
  velocity: number;
  moved: boolean;
  onGrabber: boolean;
}

/** Sheets can stack, and stacked ones may close together in any order. The last one unlocks the page. */
let scrollLocks = 0;
let unlockedOverflow = "";

function lockPageScroll() {
  if (scrollLocks === 0) {
    unlockedOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
  }
  scrollLocks += 1;
  return () => {
    scrollLocks -= 1;
    if (scrollLocks === 0) document.body.style.overflow = unlockedOverflow;
  };
}

function isTopSheet(root: HTMLElement | null) {
  const sheets = document.querySelectorAll('[role="dialog"][aria-modal="true"]');
  return sheets[sheets.length - 1] === root;
}

export function Modal({
  isOpen,
  onClose,
  title,
  description,
  children,
  className,
  size = "md",
}: ModalProps) {
  const isMounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const titleId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  /** The closing animation has already run, so removing the modal needs no other one. */
  const exitPlayedRef = useRef(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const dragZoneRef = useRef<HTMLDivElement>(null);
  const titleHandleRef = useRef<HTMLDivElement>(null);
  const isOpenRef = useRef(isOpen);
  const onCloseRef = useRef(onClose);
  const isClosingRef = useRef(false);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const settleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dragRef = useRef<DragState | null>(null);
  /** The height the sheet opened at, measured before the user first resizes it. */
  const normalHeightRef = useRef(0);
  /** The user has resized the sheet, so its height no longer follows its content. */
  const isResizedRef = useRef(false);
  const pointerEndedAtRef = useRef(0);
  const [isPresent, setIsPresent] = useState(isOpen);
  const [isEntering, setIsEntering] = useState(isOpen);
  const [isClosing, setIsClosing] = useState(false);
  const [closeIntent, setCloseIntent] = useState<"notify" | "external" | null>(null);
  const [previousIsOpen, setPreviousIsOpen] = useState(isOpen);
  const [isMobile, setIsMobile] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);

  if (isOpen !== previousIsOpen) {
    setPreviousIsOpen(isOpen);
    if (isOpen) {
      setIsPresent(true);
      setIsEntering(true);
      setIsClosing(false);
      setCloseIntent(null);
      setIsMinimized(false);
    } else if (isPresent && !isClosing) {
      setIsEntering(false);
      setIsClosing(true);
      setCloseIntent("external");
    }
  }

  useEffect(() => {
    isOpenRef.current = isOpen;
    onCloseRef.current = onClose;
  }, [isOpen, onClose]);

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const clearSettleTimer = useCallback(() => {
    if (settleTimerRef.current) {
      clearTimeout(settleTimerRef.current);
      settleTimerRef.current = null;
    }
  }, []);

  /** Back to the height the content gives the sheet. */
  const clearSize = useCallback(() => {
    clearSettleTimer();
    isResizedRef.current = false;
    if (panelRef.current) {
      panelRef.current.style.height = "";
      panelRef.current.style.transform = "";
      panelRef.current.style.transition = "";
    }
    if (backdropRef.current) {
      backdropRef.current.style.removeProperty("--sheet-focus");
      backdropRef.current.style.transition = "";
    }
  }, [clearSettleTimer]);

  const finishClose = useCallback(() => {
    if (!isClosingRef.current || !closeIntent) return;

    clearCloseTimer();
    isClosingRef.current = false;
    exitPlayedRef.current = true;

    if (closeIntent === "external") {
      setIsClosing(false);
      setCloseIntent(null);
      setIsPresent(false);
      return;
    }

    onCloseRef.current();
    closeTimerRef.current = setTimeout(() => {
      closeTimerRef.current = null;
      if (isOpenRef.current) {
        // A guarded onClose callback may intentionally keep the modal open.
        exitPlayedRef.current = false;
        setIsClosing(false);
        setCloseIntent(null);
        setIsMinimized(false);
        setIsEntering(true);
      } else {
        setIsClosing(false);
        setCloseIntent(null);
        setIsPresent(false);
      }
    }, 32);
  }, [clearCloseTimer, closeIntent]);

  const requestClose = useCallback(() => {
    if (isClosingRef.current || isClosing) return;

    isClosingRef.current = true;
    dragRef.current = null;
    setIsEntering(false);
    setIsClosing(true);
    setCloseIntent("notify");
  }, [isClosing]);

  useEffect(() => {
    if (!isClosing || !closeIntent) {
      isClosingRef.current = false;
      return;
    }

    isClosingRef.current = true;
    clearCloseTimer();
    closeTimerRef.current = setTimeout(finishClose, CLOSE_FALLBACK_MS);
    return clearCloseTimer;
  }, [clearCloseTimer, closeIntent, finishClose, isClosing]);

  useEffect(() => {
    const media = window.matchMedia(MOBILE_MODAL_QUERY);
    const update = () => {
      const mobile = media.matches;
      setIsMobile(mobile);
      if (!mobile) {
        dragRef.current = null;
        clearSize();
        setIsMinimized(false);
      }
    };

    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [clearSize]);

  // Every opening starts at the normal height, also when it reopens before it finished closing.
  useLayoutEffect(() => {
    if (isEntering) clearSize();
  }, [clearSize, isEntering]);

  // Most callers unmount the modal right after a save. Play its closing animation anyway.
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!isMounted || !isPresent || !root) return;
    exitPlayedRef.current = false;
    return () => {
      if (!exitPlayedRef.current && !isClosingRef.current) playSheetExit(root);
    };
  }, [isMounted, isPresent]);

  const measure = useCallback(() => {
    const panel = panelRef.current;
    const dragZone = dragZoneRef.current;
    const scrollArea = scrollRef.current;
    if (!panel || !dragZone || !scrollArea) return null;

    if (!isResizedRef.current) normalHeightRef.current = panel.offsetHeight;
    // The body's bottom padding clears the home indicator, so the minimized title must too.
    const minHeight = dragZone.offsetHeight + parseFloat(getComputedStyle(scrollArea).paddingBottom);
    const maxHeight = parseFloat(getComputedStyle(panel).maxHeight) || window.innerHeight;
    return { minHeight, normalHeight: Math.min(normalHeightRef.current, maxHeight) };
  }, []);

  /**
   * Sizes the sheet so `visible` px show. It really changes height, so the content stays scrollable
   * down to its last button. Below the title it slides off instead. Written straight to the
   * elements: a render per finger move would make the form inside pay for the drag.
   */
  const showHeight = useCallback((visible: number, settle: boolean) => {
    const panel = panelRef.current;
    const backdrop = backdropRef.current;
    const sizes = measure();
    if (!panel || !backdrop || !sizes) return;

    clearSettleTimer();
    if (settle && !isResizedRef.current) {
      // A transition needs a starting height; the content height is "auto".
      panel.style.height = `${panel.offsetHeight}px`;
      void panel.offsetHeight;
    }
    isResizedRef.current = true;
    panel.style.transition = settle
      ? `height ${SETTLE_MS}ms ${SETTLE_EASING}, transform ${SETTLE_MS}ms ${SETTLE_EASING}`
      : "none";
    panel.style.height = `${Math.max(visible, sizes.minHeight)}px`;
    panel.style.transform = `translate3d(0, ${Math.max(0, sizes.minHeight - visible)}px, 0)`;
    backdrop.style.transition = settle
      ? `backdrop-filter ${SETTLE_MS}ms ${SETTLE_EASING}, background-color ${SETTLE_MS}ms ${SETTLE_EASING}`
      : "none";
    backdrop.style.setProperty(
      "--sheet-focus",
      String(backdropStrength(visible, sizes.minHeight, sizes.normalHeight))
    );
  }, [clearSettleTimer, measure]);

  const minimize = useCallback(() => {
    const sizes = measure();
    if (!sizes) return;
    showHeight(sizes.minHeight, true);
    setIsMinimized(true);
    requestAnimationFrame(() => titleHandleRef.current?.focus({ preventScroll: true }));
  }, [measure, showHeight]);

  const restoreNormal = useCallback(() => {
    const sizes = measure();
    if (!sizes) return;
    showHeight(sizes.normalHeight, true);
    setIsMinimized(false);
    // Then let the content decide again, so a new field or error can grow the sheet.
    settleTimerRef.current = setTimeout(clearSize, SETTLE_MS);
  }, [clearSize, measure, showHeight]);

  const toggleMinimized = useCallback(() => {
    if (!isMobile || isEntering || isClosingRef.current) return;
    if (isMinimized) restoreNormal();
    else minimize();
  }, [isEntering, isMinimized, isMobile, minimize, restoreNormal]);

  // The heights were measured for the old orientation.
  useEffect(() => {
    if (!isPresent || !isMobile) return;
    const reset = () => {
      dragRef.current = null;
      clearSize();
      setIsMinimized(false);
    };
    window.addEventListener("orientationchange", reset);
    return () => window.removeEventListener("orientationchange", reset);
  }, [clearSize, isMobile, isPresent]);

  const handleDragStart = useCallback((event: React.PointerEvent<HTMLDivElement>) => {
    const panel = panelRef.current;
    if (!panel || !isMobile || isEntering || isClosingRef.current || dragRef.current) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;

    dragRef.current = {
      pointerId: event.pointerId,
      startY: event.clientY,
      startHeight: panel.getBoundingClientRect().height,
      lastY: event.clientY,
      lastAt: event.timeStamp,
      velocity: 0,
      moved: false,
      onGrabber: Boolean((event.target as HTMLElement).closest("[data-sheet-grabber]")),
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  }, [isEntering, isMobile]);

  const handleDragMove = useCallback((event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    if (!drag.moved) {
      if (Math.abs(event.clientY - drag.startY) <= 4) return;
      drag.moved = true;
      setIsMinimized(false);
    }
    const elapsed = event.timeStamp - drag.lastAt;
    if (elapsed > 0) {
      drag.velocity = (event.clientY - drag.lastY) / elapsed;
      drag.lastY = event.clientY;
      drag.lastAt = event.timeStamp;
    }
    // Never taller than it opened: extra height would only lift the buttons off the bottom.
    const tallest = measure()?.normalHeight ?? drag.startHeight;
    showHeight(Math.min(tallest, Math.max(0, drag.startHeight + drag.startY - event.clientY)), false);
  }, [measure, showHeight]);

  const handleDragEnd = useCallback((event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragRef.current = null;
    pointerEndedAtRef.current = event.timeStamp;

    if (!drag.moved) {
      if (event.type === "pointercancel") return;
      if (drag.onGrabber) toggleMinimized();
      else if (isMinimized) restoreNormal();
      return;
    }

    const sizes = measure();
    if (!sizes) return;
    const cancelled = event.type === "pointercancel";
    const endY = cancelled ? drag.lastY : event.clientY;
    const rest = restAfterDrag({
      ...sizes,
      height: Math.max(0, drag.startHeight + drag.startY - endY),
      velocity: cancelled || event.timeStamp - drag.lastAt > PAUSE_MS ? 0 : drag.velocity,
      startedMinimized: drag.startHeight <= sizes.minHeight + 1,
    });

    // The system taking over the touch must not close a form.
    if (rest.kind === "close" && !cancelled) requestClose();
    else if (rest.kind === "minimized" || rest.kind === "close") minimize();
    else if (rest.kind === "normal") restoreNormal();
    else showHeight(rest.height, true);
  }, [isMinimized, measure, minimize, requestClose, restoreNormal, showHeight, toggleMinimized]);

  useEffect(() => {
    if (!isPresent) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isTopSheet(rootRef.current)) {
        requestClose();
      }
    };

    const unlockPageScroll = lockPageScroll();
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      unlockPageScroll();
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isPresent, requestClose]);

  useEffect(() => () => {
    clearCloseTimer();
    clearSettleTimer();
  }, [clearCloseTimer, clearSettleTimer]);

  if (!isMounted || !isPresent) return null;

  const sizeClasses = {
    sm: "max-w-md",
    md: "max-w-lg",
    lg: "max-w-2xl",
  };

  // Mobile: bottom sheet that slides up and respects the home indicator.
  // sm+: centred floating dialog.
  const modalContent = (
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className={cn(
        "fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6",
        isClosing && "pointer-events-none"
      )}
    >
      {/* Backdrop */}
      <div
        ref={backdropRef}
        data-sheet-backdrop=""
        className={cn(
          "sheet-backdrop fixed inset-0",
          isClosing ? "animate-fade-out" : "animate-fade"
        )}
        onClick={requestClose}
        aria-hidden="true"
      />

      {/* Modal Surface */}
      <div
        ref={panelRef}
        data-sheet-panel=""
        onAnimationEnd={(event) => {
          if (event.currentTarget !== event.target) return;
          if (isClosingRef.current) finishClose();
          else setIsEntering(false);
        }}
        className={cn(
          "glass-strong glass-float glass-edge relative z-10 flex max-h-[92dvh] w-full flex-col rounded-t-[28px] text-fg shadow-glass",
          "sm:max-h-[calc(100dvh-3rem)] sm:rounded-3xl",
          isEntering && "animate-sheet sm:animate-rise",
          isClosing && "animate-sheet-out sm:animate-fall",
          sizeClasses[size],
          className
        )}
      >
        {/* Line and title: stays put while the body scrolls. On mobile, dragging it resizes the sheet. */}
        <div
          ref={dragZoneRef}
          onPointerDown={handleDragStart}
          onPointerMove={handleDragMove}
          onPointerUp={handleDragEnd}
          onPointerCancel={handleDragEnd}
          className="shrink-0 touch-none select-none px-4 sm:touch-auto sm:select-text sm:px-7 sm:pt-7"
        >
          <button
            type="button"
            data-sheet-grabber=""
            aria-label={isMinimized ? "Expand sheet" : "Minimize sheet"}
            aria-expanded={!isMinimized}
            onClick={(event) => {
              // Keyboard and screen readers. Taps and drags were already handled when the finger lifted.
              if (event.timeStamp - pointerEndedAtRef.current > 500) toggleMinimized();
            }}
            className="group/grabber flex h-7 w-full touch-none cursor-grab items-center justify-center rounded-full focus-visible:outline-none sm:hidden"
          >
            <span
              className={cn(
                "h-[5px] w-10 rounded-full transition-colors duration-200 group-focus-visible/grabber:bg-accent group-active/grabber:bg-accent",
                isMinimized ? "bg-accent" : "bg-line-strong"
              )}
            />
          </button>

          <div className="flex items-center justify-between gap-3 sm:items-start">
            <div
              ref={titleHandleRef}
              role={isMobile && isMinimized ? "button" : undefined}
              tabIndex={isMobile && isMinimized ? 0 : -1}
              aria-expanded={isMobile ? !isMinimized : undefined}
              aria-label={isMobile && isMinimized ? `Expand ${title}` : undefined}
              onKeyDown={(event) => {
                if (isMobile && isMinimized && (event.key === "Enter" || event.key === " ")) {
                  event.preventDefault();
                  restoreNormal();
                }
              }}
              className="min-w-0 flex-1"
            >
              <h2
                id={titleId}
                className="truncate text-base font-semibold tracking-tight text-fg sm:text-xl"
              >
                {title}
              </h2>
              {description && (
                <p className="mt-0.5 text-xs text-fg-muted sm:text-sm">
                  {description}
                </p>
              )}
            </div>

            <button
              type="button"
              onPointerDown={(event) => event.stopPropagation()}
              onClick={requestClose}
              aria-label="Close"
              className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-line bg-glass-hover text-fg-muted transition-colors hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div
          ref={scrollRef}
          data-sheet-scroll=""
          aria-hidden={isMinimized || undefined}
          inert={isMinimized || undefined}
          className="min-h-0 overflow-y-auto overscroll-contain px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 sm:rounded-b-3xl sm:px-7 sm:pb-7"
        >
          {children}
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
