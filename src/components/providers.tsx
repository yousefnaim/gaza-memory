"use client";

import { Direction } from "radix-ui";

import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";

type ProvidersProps = {
  dir: "rtl" | "ltr";
  children: React.ReactNode;
};

/** Client-side context shared by every page. `dir` follows the active locale. */
export function Providers({ dir, children }: ProvidersProps) {
  return (
    <Direction.DirectionProvider dir={dir}>
      <TooltipProvider delayDuration={200}>
        {children}
        <Toaster position="top-center" dir={dir} closeButton />
      </TooltipProvider>
    </Direction.DirectionProvider>
  );
}
