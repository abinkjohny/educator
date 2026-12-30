import { ShellWorkspace } from "@/components/labs/shell/shell-workspace";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata = pageMetadata("/shell");

export default function ShellPage() {
  return <ShellWorkspace />;
}
