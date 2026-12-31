import { AppShell } from "@/components/shell/app-shell";
import { NotFoundContent } from "@/components/shell/not-found-content";
import { pageMetadata } from "@/lib/page-metadata";
import { CRUMBS } from "@/lib/pages";

export const metadata = pageMetadata("/unknown");

/** For addresses that match no route at all. */
export default function NotFound() {
  return (
    <AppShell crumbs={CRUMBS}>
      <NotFoundContent />
    </AppShell>
  );
}
