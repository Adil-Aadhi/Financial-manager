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
 * Category tabs. "vertical" is the desktop sidebar list, "horizontal" the scrollable mobile/tablet
 * strip. Both are one ARIA tablist with roving focus: arrow keys, Home and End move between tabs.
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
      className={vertical ? "flex flex-col gap-1" : "no-scrollbar flex min-w-0 flex-1 gap-1 overflow-x-auto"}
    >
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
            aria-selected={selected}
            aria-controls={settingsPanelId(id)}
            tabIndex={selected ? 0 : -1}
            onClick={() => onSelect(id)}
            onKeyDown={(event) => onKeyDown(event, index)}
            className={cn(
              "flex cursor-pointer items-center gap-3 text-left transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40",
              vertical ? "w-full rounded-xl px-3 py-2.5" : "h-10 shrink-0 rounded-xl px-3.5 text-sm font-medium",
              selected ? "bg-accent/12 text-accent" : "text-fg-muted hover:bg-glass-hover hover:text-fg"
            )}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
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
              label
            )}
          </button>
        );
      })}
    </div>
  );
}
