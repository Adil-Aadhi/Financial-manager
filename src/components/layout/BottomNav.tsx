"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { Ellipsis, Plus } from "lucide-react";
import { cn } from "@/lib/cn";
import { swallowNextClick, usePopoverExit } from "@/components/ui/popoverExit";
import {
  MOBILE_LEFT_NAV_ITEMS,
  MOBILE_RIGHT_NAV_ITEMS,
  MORE_NAV_ITEMS,
  isActivePath,
} from "./nav-items";
import { useFAB } from "./FABContext";
import { useTappedPath } from "./useTappedPath";

const emptySubscribe = () => () => {};

/** iPhone-style tab bar: 2 tabs · raised Add · 1 tab + More. Sits above the home indicator. */
export function BottomNav() {
  const { pathname, highlightedPath, setTappedPath } = useTappedPath();
  const { triggerAction, fabTooltip } = useFAB();
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const moreExit = usePopoverExit(isMoreOpen);
  const [prevPathname, setPrevPathname] = useState(pathname);

  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setIsMoreOpen(false);
  }

  const isMounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  // Close the More menu on Escape key press
  useEffect(() => {
    if (!isMoreOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsMoreOpen(false);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isMoreOpen]);

  const isMoreActive =
    MORE_NAV_ITEMS.some(({ href }) => isActivePath(highlightedPath, href)) || isMoreOpen;

  // The bar has five equal slots: left tabs, Add, right tabs, More. -1: no tab owns this page.
  const slotHrefs = [...MOBILE_LEFT_NAV_ITEMS.map(({ href }) => href), null, ...MOBILE_RIGHT_NAV_ITEMS.map(({ href }) => href)];
  const activeSlot = isMoreActive
    ? slotHrefs.length
    : slotHrefs.findIndex((href) => href !== null && isActivePath(highlightedPath, href));

  const renderTab = ({
    label,
    href,
    icon: Icon,
  }: (typeof MOBILE_LEFT_NAV_ITEMS)[number]) => {
    const active = !isMoreOpen && isActivePath(highlightedPath, href);
    return (
      <Link
        key={href}
        href={href}
        onNavigate={() => setTappedPath(href)}
        aria-current={isActivePath(pathname, href) ? "page" : undefined}
        className={cn(
          "relative flex min-w-0 flex-1 flex-col items-center justify-center gap-1 py-2 text-[10px] font-medium transition-colors",
          active ? "text-accent" : "text-fg-subtle active:text-fg"
        )}
      >
        <Icon className="h-[22px] w-[22px]" strokeWidth={active ? 2.3 : 1.9} />
        {label}
      </Link>
    );
  };

  return (
    <>
      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden"
      >
        <div className="glass-strong glass-float glass-edge mx-auto flex max-w-md items-stretch rounded-[26px] px-1">
          {/* Highlight that slides to the tapped tab */}
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-y-1 left-1 w-[calc((100%-0.5rem)/5)] px-0.5 transition-[transform,opacity] duration-300 ease-smooth",
              activeSlot < 0 && "opacity-0"
            )}
            style={{ transform: `translateX(${Math.max(activeSlot, 0) * 100}%)` }}
          >
            <span className="block h-full rounded-[20px] bg-accent/12" />
          </span>

          {MOBILE_LEFT_NAV_ITEMS.map(renderTab)}

          <div className="flex flex-1 items-start justify-center">
            <button
              type="button"
              onClick={triggerAction}
              aria-label={fabTooltip}
              title={fabTooltip}
              className="relative -mt-5 flex h-14 w-14 cursor-pointer items-center justify-center overflow-hidden rounded-full bg-brand text-accent-fg shadow-glow ring-4 ring-canvas transition-transform active:scale-95"
            >
              <span className="absolute inset-0 bg-gradient-to-b from-white/30 to-transparent" />
              <Plus className="relative h-6 w-6" strokeWidth={2.6} />
            </button>
          </div>

          {MOBILE_RIGHT_NAV_ITEMS.map(renderTab)}

          <button
            type="button"
            onClick={() => setIsMoreOpen((prev) => !prev)}
            aria-expanded={isMoreOpen}
            aria-haspopup="dialog"
            aria-label="More navigation options"
            className={cn(
              "relative flex min-w-0 flex-1 cursor-pointer touch-manipulation flex-col items-center justify-center gap-1 py-2 text-[10px] font-medium transition-colors",
              isMoreActive ? "text-accent" : "text-fg-subtle active:text-fg"
            )}
          >
            <Ellipsis
              className="h-[22px] w-[22px]"
              strokeWidth={isMoreActive ? 2.3 : 1.9}
            />
            More
          </button>
        </div>
      </nav>

      {/* Popover More Menu portalled to body to prevent stacking context or blur issues */}
      {isMounted &&
        moreExit.isPresent &&
        createPortal(
          <div className={cn("lg:hidden", moreExit.isClosing && "pointer-events-none")}>
            {/* Backdrop. Closes on touch, not on the click that follows once the finger lifts. */}
            <div
              className={cn(
                "sheet-backdrop fixed inset-0 z-50 touch-manipulation",
                moreExit.isClosing ? "animate-fade-out" : "animate-fade"
              )}
              onPointerDown={() => {
                swallowNextClick();
                setIsMoreOpen(false);
              }}
              onAnimationEnd={moreExit.onAnimationEnd}
              aria-hidden="true"
            />

            {/* Menu Popover */}
            <div
              role="dialog"
              aria-label="More options"
              inert={moreExit.isClosing}
              className={cn(
                "glass-strong glass-float glass-edge fixed bottom-[calc(4.75rem+max(0.75rem,env(safe-area-inset-bottom)))] right-3 z-50 w-56 max-w-[calc(100vw-1.5rem)] rounded-2xl p-2 text-fg shadow-glass",
                moreExit.isClosing ? "animate-fall" : "animate-rise"
              )}
            >
              <div className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-fg-subtle">
                More
              </div>
              <div className="space-y-1">
                {MORE_NAV_ITEMS.map(({ label, href, icon: ItemIcon }) => {
                  const active = isActivePath(highlightedPath, href);
                  return (
                    <Link
                      key={href}
                      href={href}
                      onClick={() => setIsMoreOpen(false)}
                      onNavigate={() => setTappedPath(href)}
                      aria-current={isActivePath(pathname, href) ? "page" : undefined}
                      className={cn(
                        "flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors",
                        active
                          ? "border border-accent/25 bg-accent/12 text-accent"
                          : "text-fg-muted hover:bg-glass-hover hover:text-fg active:bg-glass-hover"
                      )}
                    >
                      <ItemIcon
                        className={cn(
                          "h-4 w-4 shrink-0",
                          active ? "text-accent" : "text-fg-subtle"
                        )}
                        strokeWidth={active ? 2.3 : 2}
                      />
                      <span>{label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
