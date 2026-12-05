"use client";

import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";

export function ToastDemo() {
  return (
    <div className="flex flex-wrap gap-3">
      <Button
        variant="outline"
        onClick={() =>
          toast.success("Profile published", {
            description: `Your page is live at ${siteConfig.profileDomain}/${siteConfig.demoHandle}.`,
          })
        }
      >
        Success
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          toast.info("Draft saved", {
            description: "Changes are private until you publish.",
          })
        }
      >
        Info
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          toast.warning("Custom domain pending", {
            description: "DNS records can take up to 24 hours to propagate.",
          })
        }
      >
        Warning
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          toast.error("Could not save changes", {
            description: "Check your connection and try again.",
          })
        }
      >
        Error
      </Button>
    </div>
  );
}
