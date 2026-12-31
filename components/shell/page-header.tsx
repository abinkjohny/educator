import type { ReactNode, Ref } from "react";

export interface PageHeaderProps {
  title: string;
  /** Lets a page move focus to its title. */
  titleRef?: Ref<HTMLHeadingElement>;
  /** Use `ModeText` if the summary depends on the explanation depth. */
  summary: ReactNode;
  actions?: ReactNode;
}

/** The title and summary at the top of every app page. It has the page's only `h1`. */
export function PageHeader({ title, titleRef, summary, actions }: PageHeaderProps) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div className="space-y-2">
        <h1
          ref={titleRef}
          tabIndex={titleRef ? -1 : undefined}
          className="text-3xl font-bold tracking-tight text-foreground"
        >
          {title}
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-muted sm:text-base">{summary}</p>
      </div>
      {actions}
    </div>
  );
}
