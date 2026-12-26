"use client";

import React, { useLayoutEffect, useRef } from "react";
import { formatMoney } from "@/lib/format";
import type { SupportedCurrency } from "@/lib/supabase/profile";

const COUNT_MS = 450;

/**
 * A money amount that counts to its new value when it changes. The first value is shown at once,
 * and a currency change never animates. Frames write to the text node directly, so counting
 * doesn't re-render the card around it.
 */
export function AnimatedMoney({ value, currency }: { value: number; currency: SupportedCurrency }) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef({ value, currency });

  useLayoutEffect(() => {
    const text = ref.current?.firstChild;
    const from = shown.current.value;
    const sameCurrency = shown.current.currency === currency;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!text || from === value || !sameCurrency || reducedMotion) {
      if (text) text.nodeValue = formatMoney(value, currency);
      shown.current = { value, currency };
      return;
    }

    let frame = 0;
    let startedAt: number | null = null;
    const show = (amount: number) => {
      shown.current = { value: amount, currency };
      text.nodeValue = formatMoney(amount, currency);
    };
    const step = (now: number) => {
      startedAt ??= now;
      const progress = Math.min(1, (now - startedAt) / COUNT_MS);
      if (progress === 1) {
        show(value);
        return;
      }
      show(from + (value - from) * (1 - (1 - progress) ** 3));
      frame = requestAnimationFrame(step);
    };

    show(from);
    frame = requestAnimationFrame(step);
    // If it changes again midway, the next count starts from the amount on screen.
    return () => cancelAnimationFrame(frame);
  }, [currency, value]);

  return <span ref={ref}>{formatMoney(value, currency)}</span>;
}
