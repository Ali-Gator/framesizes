import type { ReactNode } from "react";

/**
 * Design system WidgetCard: a titled card (`h2`, or `h3` under a section's own `h2`) with an optional
 * footer; untitled in a place that already names it.
 */
export function WidgetCard({
  title,
  label,
  actions,
  footer,
  children,
  className,
  level = 2,
}: {
  title?: string;
  /** The title's heading level. */
  level?: 2 | 3;
  /** The card's accessible name when it shows no title. */
  label?: string;
  /** Controls beside the title. */
  actions?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  const Title = level === 3 ? "h3" : "h2";
  return (
    <section className={`fs-widget${className ? ` ${className}` : ""}`} aria-label={label ?? title}>
      <header className="fs-widget-head">
        {title ? <Title className="fs-widget-title">{title}</Title> : null}
        {actions}
      </header>
      <div className="fs-widget-body">{children}</div>
      {footer ? <footer className="fs-widget-foot">{footer}</footer> : null}
    </section>
  );
}
