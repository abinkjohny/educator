import type { ReactNode } from "react";
import { AppShell } from "@/components/shell/app-shell";
import { CRUMBS } from "@/lib/pages";

export default function AppLayout({ children }: { children: ReactNode }) {
  return <AppShell crumbs={CRUMBS}>{children}</AppShell>;
}
