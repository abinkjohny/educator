"use client";

import {
  useEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type RefObject,
} from "react";
import { cn } from "@/lib/cn";

/**
 * Whether an element has content outside its visible box. Starts as true, so a
 * panel can be reached by keyboard before it has been measured.
 */
export function useScrollable(ref: RefObject<HTMLElement | null>): boolean {
  const [scrollable, setScrollable] = useState(true);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(() => {
      // Browsers round these sizes, so 1 px is not real overflow.
      setScrollable(
        element.scrollWidth - element.clientWidth > 1 ||
          element.scrollHeight - element.clientHeight > 1,
      );
    });
    observer.observe(element);
    for (const child of element.children) {
      observer.observe(child);
    }
    return () => observer.disconnect();
  }, [ref]);

  return scrollable;
}

export interface ScrollAreaProps extends HTMLAttributes<HTMLDivElement> {
  /** What the panel contains, read out when it takes focus. */
  label: string;
}

/**
 * Container for content that may be wider or taller than its space. While it
 * has something to scroll it is a named tab stop, so the arrow keys work.
 */
export function ScrollArea({ label, className, ...props }: ScrollAreaProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const scrollable = useScrollable(ref);

  return (
    <div
      ref={ref}
      role={scrollable ? "region" : undefined}
      aria-label={scrollable ? label : undefined}
      tabIndex={scrollable ? 0 : undefined}
      // The focus ring is drawn inside, because rounded cards clip their content.
      className={cn("overflow-auto -outline-offset-2!", className)}
      {...props}
    />
  );
}
