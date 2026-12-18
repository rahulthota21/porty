import type { ReactNode } from "react";

import { Reveal } from "./reveal";

export function PageHeader({
  title,
  intro,
  children,
}: {
  title: string;
  intro?: string | null;
  children?: ReactNode;
}) {
  return (
    <Reveal className="pb-10 pt-14 sm:pb-14 sm:pt-20">
      <h1 className="text-4xl font-semibold sm:text-5xl">{title}</h1>
      {intro && <p className="mt-4 max-w-xl text-lg text-muted-foreground">{intro}</p>}
      {children}
    </Reveal>
  );
}
