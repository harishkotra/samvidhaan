import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Progressive-enhancement reveal: the content is visible in SSR and the
 * entrance animation runs in CSS, so a slow or failed script never hides it.
 */
export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <div
      className={cn("reveal", className)}
      style={delay ? { animationDelay: `${delay}ms` } : undefined}
    >
      {children}
    </div>
  );
}
