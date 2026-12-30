import { LearningModeSwitcher } from "@/components/learning/learning-mode-switcher";
import { ThemeSwitcher } from "@/components/theme/theme-switcher";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PrimitivesShowcase } from "@/components/ui/primitives-showcase";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata = pageMetadata("/settings");

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Settings
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
          Preferences are stored locally in your browser with no account
          required and sync across open tabs where supported.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Appearance Mode</CardTitle>
            <CardDescription>
              Choose Light, Dark, or follow your operating system setting.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center gap-3">
            <ThemeSwitcher />
            <ThemeToggle />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Explanation Depth</CardTitle>
            <CardDescription>
              Default reading mode used across previews and upcoming labs.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <LearningModeSwitcher />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Design System Preview</CardTitle>
          <CardDescription>
            Live M1 semantic UI primitives rendered with the active appearance
            mode.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <PrimitivesShowcase />
        </CardContent>
      </Card>
    </div>
  );
}
