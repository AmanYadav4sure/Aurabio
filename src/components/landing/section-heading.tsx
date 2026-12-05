import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function SectionHeading({
  title,
  description,
  className,
}: {
  index?: string;
  label?: string;
  title: ReactNode;
  description?: string;
  className?: string;
}) {
  return (
    <div className={cn("mx-auto max-w-2xl text-center", className)}>
      <h2 className="font-sans text-[clamp(2.25rem,5vw,4rem)] leading-[1.08] font-semibold tracking-[-0.02em]">
        {title}
      </h2>
      {description ? (
        <p className="mx-auto mt-3 max-w-xl text-pretty text-body-lg leading-[1.47] font-medium text-muted-foreground">
          {description}
        </p>
      ) : null}
    </div>
  );
}
