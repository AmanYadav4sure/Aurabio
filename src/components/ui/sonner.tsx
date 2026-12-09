"use client";

import { CheckCircle as CircleCheck, Info, CircleNotch as LoaderCircle, XCircle as OctagonX, Warning as TriangleExclamationPoint } from "@phosphor-icons/react/ssr";
import { Toaster as Sonner, type ToasterProps } from "sonner";

const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="dark"
      className="toaster group"
      icons={{
        success: <CircleCheck className="size-4" />,
        info: <Info className="size-4" />,
        warning: <TriangleExclamationPoint className="size-4" />,
        error: <OctagonX className="size-4" />,
        loading: <LoaderCircle className="size-4 animate-spin" />,
      }}
      style={
        {
          "--normal-bg": "var(--surface-raised)",
          "--normal-text": "var(--foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius)",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast:
            "!border !border-border !bg-surface-glass/95 !text-foreground !shadow-lift !backdrop-blur-xl",
          title: "!text-sm !font-medium",
          description: "!text-body-sm !text-muted-foreground",
          actionButton: "!bg-primary !text-primary-foreground",
          cancelButton: "!bg-secondary !text-secondary-foreground",
          icon: "!text-brand-bright",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
