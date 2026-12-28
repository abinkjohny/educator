"use client";

import { useRef, type KeyboardEvent } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/theme/theme-provider";
import type { ThemeMode } from "@/lib/theme";

interface ThemeOption {
  value: ThemeMode;
  label: string;
  icon: typeof Sun;
}

const OPTIONS: readonly ThemeOption[] = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
];

export interface ThemeSwitcherProps {
  className?: string;
}

export function ThemeSwitcher({ className }: ThemeSwitcherProps) {
  const { theme, mounted, setTheme } = useTheme();
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex = -1;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      nextIndex = (index + 1) % OPTIONS.length;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      nextIndex = (index - 1 + OPTIONS.length) % OPTIONS.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = OPTIONS.length - 1;
    }
    if (nextIndex === -1) {
      return;
    }
    event.preventDefault();
    const nextOption = OPTIONS[nextIndex];
    setTheme(nextOption.value);
    buttonRefs.current[nextIndex]?.focus();
  };

  const activeMode = mounted ? theme : "system";

  return (
    <div
      role="radiogroup"
      aria-label="Appearance mode"
      className={[
        "inline-flex items-center gap-0.5 rounded-lg border border-border bg-surface-muted p-0.5",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {OPTIONS.map(({ value, label, icon: Icon }, index) => {
        const isSelected = activeMode === value;
        return (
          <button
            key={value}
            ref={(el) => {
              buttonRefs.current[index] = el;
            }}
            type="button"
            role="radio"
            aria-checked={isSelected}
            tabIndex={isSelected ? 0 : -1}
            onClick={() => setTheme(value)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={[
              "inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors",
              isSelected
                ? "bg-surface text-foreground shadow-sm"
                : "text-muted hover:text-foreground",
            ].join(" ")}
          >
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{label}</span>
          </button>
        );
      })}
    </div>
  );
}
