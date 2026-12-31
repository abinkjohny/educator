import Link from "next/link";
import { PageHeader } from "@/components/shell/page-header";
import { APP_NAV_ITEMS } from "@/lib/navigation";

/** Next.js sends this along with every page, so keep it small. */
export function NotFoundContent() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Page not found"
        summary="There is no page at this address. The link may be old or have a typo."
      />
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {APP_NAV_ITEMS.filter((item) => item.group === "labs").map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              className="block h-full rounded-xl border border-border bg-surface p-4 hover:bg-surface-muted"
            >
              <span className="font-semibold text-primary-text">{item.label}</span>
              <span className="mt-1 block text-sm text-muted">{item.shortDescription}</span>
            </Link>
          </li>
        ))}
      </ul>
      <Link href="/dashboard" className="text-sm font-medium text-primary-text hover:underline">
        See all pages on the dashboard
      </Link>
    </div>
  );
}
