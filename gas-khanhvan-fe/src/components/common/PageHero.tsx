"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export type Crumb = { label: string; href?: string };

type Props = {
  title: string;
  crumbs?: Crumb[];
  className?: string;
};

/** Fiama-style centered page title + breadcrumb */
export default function PageHero({ title, crumbs = [], className }: Props) {
  return (
    <section
      className={cn(
        "border-b border-slate-100 bg-slate-50/80",
        className
      )}
    >
      <div className="mx-auto flex max-w-site flex-col items-center px-4 py-8 text-center sm:px-5 sm:py-10 md:px-6 md:py-12 lg:px-8 xl:px-12">
        <h1 className="m-0 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl md:text-[2rem]">
          {title}
        </h1>
        {crumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="mt-3">
            <ol className="flex flex-wrap items-center justify-center gap-1 text-sm text-slate-500">
              {crumbs.map((c, i) => {
                const last = i === crumbs.length - 1;
                return (
                  <li key={i} className="flex items-center gap-1">
                    {i > 0 && (
                      <ChevronRight
                        className="h-3.5 w-3.5 shrink-0 text-slate-300"
                        aria-hidden
                      />
                    )}
                    {c.href && !last ? (
                      <Link
                        href={c.href}
                        className="font-medium text-slate-500 transition-colors hover:text-brand-700"
                      >
                        {c.label}
                      </Link>
                    ) : (
                      <span
                        className={cn(
                          "font-medium",
                          last ? "text-slate-800" : "text-slate-500"
                        )}
                      >
                        {c.label}
                      </span>
                    )}
                  </li>
                );
              })}
            </ol>
          </nav>
        )}
      </div>
    </section>
  );
}
