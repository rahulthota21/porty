import type { ReactElement } from "react";

import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

/**
 * Small hover/focus text for controls whose meaning is not obvious on their own.
 * The text comes from `content_blocks`; an empty text shows no hint.
 */
export function Hint({ text, children }: { text: string | undefined; children: ReactElement }) {
  if (!text?.trim()) return children;
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent className="bg-foreground text-background">{text}</TooltipContent>
    </Tooltip>
  );
}
