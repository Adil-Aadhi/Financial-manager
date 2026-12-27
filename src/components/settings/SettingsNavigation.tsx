"use client";

import { useRef, type KeyboardEvent } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";

export interface SettingsCategory<Id extends string = string> {
  id: Id;
  label: string;
  description: string;
  Icon: LucideIcon;
  /** Small status label shown beside the name in the sidebar, e.g. "Soon". */
  badge?: string;
}

export const settingsPanelId = (id: string) => `settings-panel-${id}`;

/**
 * Category tabs. "vertical" is the desktop sidebar list, "horizontal" the mobile/tablet
 * strip: icons only on phones, so every category is visible without scrolling, and names from sm up. On phones one highlight
 * slides to the selected icon, like the bottom navbar. Both are one ARIA tablist with roving focus: arrow keys, Home and End move between tabs.
 */
export function SettingsNavigation<Id extends string>({
  categories,
  active,
  onSelect,
  orientation,
}: {
  categories: readonly SettingsCategory<Id>[];
  active: Id;
  onSelect: (id: Id) => void;
  orientation: "vertical" | "horizontal";
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const vertical = orientation === "vertical";
  const activeIndex = Math.max(0, categories.findIndex(({ id }) => id === active));

  const onKeyDown = (event: KeyboardEvent, index: number) => {
    const prev = vertical ? "ArrowUp" : "ArrowLeft";
    const next = vertical ? "ArrowDown" : "ArrowRight";
    let target: number | null = null;
    if (event.key === prev) target = (index - 1 + categories.length) % categories.length;
    else if (event.key === next) target = (index + 1) % categories.length;
    else if (event.key === "Home") target = 0;
    else if (event.key === "End") target = categories.length - 1;
    if (target === null) return;
    event.preventDefault();
    onSelect(categories[target].id);
    refs.current[target]?.focus();
  };

  return (
    <div
      role="tablist"
      aria-label="Settings categories"
      aria-orientation={orientation}
      className={vertical ? "flex flex-col gap-1" : "no-scrollbar relative flex min-w-0 flex-1 gap-1 overflow-x-auto"}
    >
      {/* Phones: equal slots, so the highlight moves by its own width plus the gap (gap-1). */}
      {!vertical && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 rounded-xl bg-accent/12 transition-transform duration-300 ease-smooth sm:hidden"
          style={{
            width: `calc((100% - ${categories.length - 1} * 0.25rem) / ${categories.length})`,
            transform: `translateX(calc(${activeIndex} * (100% + 0.25rem)))`,
          }}
        />
      )}
      {categories.map(({ id, label, description, Icon, badge }, index) => {
        const selected = id === active;
        return (
          <button
            key={id}
            ref={(node) => {
              refs.current[index] = node;
            }}
            type="button"
            role="tab"
            id={`settings-tab-${orientation}-${id}`}
            aria-label={vertical ? undefined : label}
            aria-selected={selected}
            aria-controls={settingsPanelId(id)}
            tabIndex={selected ? 0 : -1}
            onClick={() => onSelect(id)}
            onKeyDown={(event) => onKeyDown(event, index)}
            className={cn(
              "flex cursor-pointer items-center gap-3 text-left transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40",
              vertical ? "w-full rounded-xl px-3 py-2.5" : "relative h-10 min-w-0 flex-1 justify-center rounded-xl text-sm font-medium sm:flex-none sm:shrink-0 sm:px-3.5",
              selected ? cn("text-accent", vertical ? "bg-accent/12" : "sm:bg-accent/12") : cn("text-fg-muted hover:text-fg", vertical ? "hover:bg-glass-hover" : "sm:hover:bg-glass-hover")
            )}
          >
            <Icon className={cn("shrink-0", vertical ? "h-4 w-4" : cn("h-5 w-5 sm:h-4 sm:w-4 sm:[stroke-width:2]", selected ? "[stroke-width:2.3]" : "[stroke-width:1.9]"))} aria-hidden="true" />
            {vertical ? (
              <span className="min-w-0">
                <span className="flex items-center gap-1.5 text-sm font-medium">
                  {label}
                  {badge && (
                    <span className="rounded-full bg-accent/10 px-1.5 py-px text-[10px] font-semibold uppercase tracking-wide text-accent">
                      {badge}
                    </span>
                  )}
                </span>
                <span className={cn("block truncate text-xs", selected ? "text-accent/80" : "text-fg-subtle")}>
                  {description}
                </span>
              </span>
            ) : (
              <span className="hidden sm:inline">{label}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
