"use client";

import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

type BackgroundBeamsProps = {
  className?: string;
  children?: ReactNode;
};

export default function BackgroundBeams({
  className,
  children,
}: BackgroundBeamsProps) {
  return (
    <div className={cn("relative isolate overflow-hidden", className)}>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-gradient-hero"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -left-24 top-0 -z-10 h-72 w-72 rounded-full bg-brand-400/20 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-16 bottom-0 -z-10 h-80 w-80 rounded-full bg-accent-400/20 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-px bg-gradient-to-r from-transparent via-brand-400/50 to-transparent"
      />
      {children}
    </div>
  );
}
