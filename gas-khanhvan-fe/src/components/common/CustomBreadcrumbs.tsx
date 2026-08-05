"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export type CustomBreadcrumbItem = {
  label: string;
  href?: string;
};

type CustomBreadcrumbsProps = {
  items: CustomBreadcrumbItem[];
  className?: string;
  /** kept for older callers */
  style?: React.CSSProperties;
};

const CustomBreadcrumbs = ({ items, className }: CustomBreadcrumbsProps) => {
  if (!items?.length) return null;
  return (
    <nav aria-label="Breadcrumb" className={cn("w-full", className)}>
      <ol className="flex flex-wrap items-center gap-1 text-sm text-slate-500">
        {items.map((item, index) => {
          const last = index === items.length - 1;
          return (
            <li key={index} className="flex items-center gap-1">
              {index > 0 && (
                <ChevronRight
                  className="h-3.5 w-3.5 shrink-0 text-slate-300"
                  aria-hidden
                />
              )}
              {item.href && !last ? (
                <Link
                  href={item.href}
                  className="font-medium transition-colors hover:text-brand-700"
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  className={cn(
                    "font-medium",
                    last ? "text-slate-800" : "text-slate-500",
                  )}
                >
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

export default CustomBreadcrumbs;
