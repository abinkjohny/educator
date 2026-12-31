import type { ReactNode } from "react";
import { AppShell } from "@/components/shell/app-shell";
import { CRUMBS } from "@/lib/pages";

/**
 * Every app page is built ahead of time, and the build fails if one can't be.
 * It also makes an unknown lab answer 404: without it, Next.js starts sending
 * the page, with status 200, before it finds out that the lab doesn't exist.
 */
export const ensureStatic = "navigation";

export default function AppLayout({ children }: { children: ReactNode }) {
  return <AppShell crumbs={CRUMBS}>{children}</AppShell>;
}
