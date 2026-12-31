"use client";

import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { EducatorMark } from "@/components/brand/educator-mark";
import { LearningModeSwitcher } from "@/components/learning/learning-mode-switcher";
import { Breadcrumbs } from "@/components/shell/breadcrumbs";
import { ThemeSwitcher } from "@/components/theme/theme-switcher";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Dialog } from "@/components/ui/dialog";
import { trailTo, type Crumb } from "@/lib/breadcrumbs";
import { cn } from "@/lib/cn";
import {
  APP_NAV_GROUPS,
  APP_NAV_ITEMS,
  GITHUB_REPO_URL,
} from "@/lib/navigation";
import {
  isSidebarCollapsed,
  setSidebarCollapsed,
  SIDEBAR_MEDIA_QUERY,
  subscribeToSidebar,
} from "@/lib/sidebar";

function SidebarNav({
  collapsed,
  pathname,
  onNavigate,
}: {
  collapsed: boolean;
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <nav aria-label="Learning workspace navigation" className="flex-1 space-y-5 overflow-y-auto p-3">
      {APP_NAV_GROUPS.map((group) => {
        const items = APP_NAV_ITEMS.filter((item) => item.group === group.id);
        return (
          <div key={group.id} className="space-y-1">
            <p className="px-2.5 pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted sidebar-collapsed:hidden">
              {group.label}
            </p>
            {items.map((item) => {
              const Icon = item.icon;
              const isActive =
                pathname === item.href ||
                (item.href !== "/dashboard" && pathname.startsWith(`${item.href}/`));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={isActive ? "page" : undefined}
                  title={collapsed ? item.label : undefined}
                  className={cn(
                    "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors sidebar-collapsed:justify-center sidebar-collapsed:px-2",
                    isActive
                      ? "bg-primary-subtle text-primary-text"
                      : "text-foreground-secondary hover:bg-surface-muted hover:text-foreground",
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="flex flex-1 items-center justify-between gap-2 truncate sidebar-collapsed:sr-only">
                    <span className="truncate">{item.label}</span>
                    {item.status === "planned" ? (
                      <span className="rounded bg-surface-muted px-1.5 py-0.5 text-[10px] font-medium text-muted">
                        {item.milestone}
                      </span>
                    ) : null}
                  </span>
                </Link>
              );
            })}
          </div>
        );
      })}
    </nav>
  );
}

export interface AppShellProps {
  /** Every page, for the breadcrumbs. */
  crumbs: readonly Crumb[];
  children: ReactNode;
}

export function AppShell({ crumbs, children }: AppShellProps) {
  const pathname = usePathname() ?? "/dashboard";
  const collapsed = useSyncExternalStore(subscribeToSidebar, isSidebarCollapsed, () => false);
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  const trail = trailTo(pathname, crumbs);
  const isTopLevel = trail[0]?.path === pathname;

  // An open menu blocks the page behind it, so it can't stay once the sidebar shows.
  useEffect(() => {
    if (!menuOpen) return;
    const desktop = window.matchMedia?.(SIDEBAR_MEDIA_QUERY);
    const closeOnDesktop = () => {
      if (desktop?.matches) setMenuOpen(false);
    };
    desktop?.addEventListener("change", closeOnDesktop);
    return () => desktop?.removeEventListener("change", closeOnDesktop);
  }, [menuOpen]);

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <a
        href="#workspace-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground"
      >
        Skip to content
      </a>

      {/* Desktop sidebar. Its collapsed look is CSS only, so it is right before React loads. */}
      <aside
        data-app-sidebar
        className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col self-start border-r border-border bg-surface transition-[width] sidebar-collapsed:w-16 lg:flex"
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-border px-3 sidebar-collapsed:h-auto sidebar-collapsed:flex-col sidebar-collapsed:px-0">
          <div className="flex items-center sidebar-collapsed:h-16 sidebar-collapsed:w-full sidebar-collapsed:justify-center sidebar-collapsed:border-b sidebar-collapsed:border-border">
            <Link href="/" className="inline-flex items-center rounded-md">
              <EducatorMark size={28} wordmarkClassName="sidebar-collapsed:sr-only" />
            </Link>
          </div>
          <button
            type="button"
            onClick={() => setSidebarCollapsed(!collapsed)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-muted hover:bg-surface-muted hover:text-foreground sidebar-collapsed:my-2"
          >
            <PanelLeftClose className="h-4 w-4 sidebar-collapsed:hidden" aria-hidden="true" />
            <PanelLeftOpen className="hidden h-4 w-4 sidebar-collapsed:block" aria-hidden="true" />
          </button>
        </div>

        <SidebarNav collapsed={collapsed} pathname={pathname} />

        <div className="border-t border-border p-3 text-xs text-muted sidebar-collapsed:hidden">
          <a
            href={GITHUB_REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-foreground hover:underline"
          >
            GitHub · Apache-2.0
          </a>
        </div>
      </aside>

      {/* Mobile and tablet menu */}
      <Dialog
        open={menuOpen}
        onClose={closeMenu}
        title="Navigation menu"
        closeLabel="Close navigation menu"
        placement="left"
        heading={
          <Link href="/" onClick={closeMenu} className="inline-flex items-center rounded-md">
            <EducatorMark size={28} />
          </Link>
        }
      >
        <SidebarNav collapsed={false} pathname={pathname} onNavigate={closeMenu} />
      </Dialog>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-border bg-surface px-4 sm:px-6 lg:px-10 xl:px-12">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open navigation menu"
              className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-border bg-surface text-foreground hover:bg-surface-muted lg:hidden"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>
            {isTopLevel ? (
              <span className="truncate text-sm font-semibold text-foreground sm:text-base">
                {trail[0].label}
              </span>
            ) : trail.length > 0 ? (
              <Breadcrumbs trail={trail} pathname={pathname} />
            ) : null}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <div className="hidden md:block">
              <LearningModeSwitcher compact />
            </div>
            <div className="hidden sm:block">
              <ThemeSwitcher />
            </div>
            <div className="sm:hidden">
              <ThemeToggle />
            </div>
          </div>
        </header>

        <div className="border-b border-border bg-surface-muted px-4 py-2 md:hidden">
          <LearningModeSwitcher />
        </div>

        <main
          id="workspace-main"
          className="w-full flex-1 px-4 py-8 sm:px-6 lg:px-10 xl:px-12"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
