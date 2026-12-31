import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/shell/page-header";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { APP_NAV_ITEMS } from "@/lib/navigation";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata = pageMetadata("/dashboard");

export default function DashboardPage() {
  const destinations = APP_NAV_ITEMS.filter((item) => item.href !== "/dashboard");

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        summary="Use the sidebar to switch between interactive laboratories, revision tools, and preferences. No sign-in is required."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {destinations.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.href} className="flex flex-col">
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface-muted text-primary-text">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <Badge variant={item.status === "ready" ? "success" : "neutral"}>
                    {item.status === "ready" ? "Ready" : item.milestone}
                  </Badge>
                </div>
                <CardTitle className="pt-2">{item.label}</CardTitle>
                <CardDescription>{item.shortDescription}</CardDescription>
              </CardHeader>
              <CardContent className="mt-auto pt-3">
                <Link
                  href={item.href}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-primary-text hover:underline"
                >
                  <span>Open {item.label}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
