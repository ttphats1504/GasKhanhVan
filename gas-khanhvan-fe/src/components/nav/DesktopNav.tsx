"use client";

import Link from "next/link";
import { useRouter } from "next/router";
import { ChevronDown, Grid3X3 } from "lucide-react";
import { cn } from "@/lib/utils";
import { isNavActive, NavNode } from "@/lib/nav";

type Props = { items: NavNode[]; className?: string };

export default function DesktopNav({ items, className }: Props) {
  const router = useRouter();
  const asPath = router.asPath.split("?")[0];

  // First item is often "catalog" mega — render distinct CTA
  const catalog = items.find((i) => i.key === "catalog");
  const rest = items.filter((i) => i.key !== "catalog");

  return (
    <nav
      className={cn(
        "hidden border-b border-slate-200 bg-white md:block",
        className,
      )}
      aria-label="Main"
    >
      <ul className="mx-auto flex h-12 max-w-site flex-wrap items-center justify-center px-4 lg:px-8 xl:px-12">
        {catalog && (
          <li className="group relative flex h-full items-center">
            <Link
              href={catalog.href}
              className={cn(
                "relative flex h-full items-center gap-1.5 px-3.5 text-[13px] font-bold uppercase leading-none tracking-wide text-brand-700 transition-colors hover:text-brand-800 lg:px-4",
                "after:absolute after:inset-x-3.5 after:bottom-0 after:h-0.5 after:rounded-full after:bg-transparent after:content-[''] lg:after:inset-x-4",
                "hover:after:bg-brand-500/70",
                isNavActive(catalog.href, asPath) &&
                  "text-brand-800 after:bg-brand-600",
              )}
            >
              <Grid3X3 className="h-4 w-4 shrink-0" strokeWidth={2} />
              <span className="leading-none">{catalog.label}</span>
              {!!catalog.children?.length && (
                <ChevronDown className="h-3.5 w-3.5 shrink-0 opacity-60 transition-transform group-hover:rotate-180" />
              )}
            </Link>
            {!!catalog.children?.length && (
              <div className="invisible absolute left-1/2 top-full z-50 w-[min(92vw,720px)] -translate-x-1/2 pt-0 opacity-0 transition group-hover:visible group-hover:opacity-100">
                <div className="rounded-b-2xl border border-t-0 border-slate-200 bg-white p-4 shadow-xl shadow-slate-900/10">
                  <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
                    {catalog.children.map((child) => (
                      <div key={child.key} className="min-w-0">
                        <Link
                          href={child.href}
                          className={cn(
                            "block truncate rounded-lg px-2 py-1.5 text-sm font-bold text-slate-900 hover:bg-orange-50 hover:text-brand-700",
                            isNavActive(child.href, asPath) &&
                              "bg-orange-50 text-brand-700",
                          )}
                        >
                          {child.label}
                        </Link>
                        {!!child.children?.length && (
                          <ul className="mt-0.5 space-y-0.5 px-2">
                            {child.children.map((sub) => (
                              <li key={sub.key}>
                                <Link
                                  href={sub.href}
                                  className={cn(
                                    "block truncate rounded-md py-1 text-[13px] text-slate-600 hover:text-brand-700",
                                    isNavActive(sub.href, asPath) &&
                                      "font-semibold text-brand-700",
                                  )}
                                >
                                  {sub.label}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </li>
        )}

        {rest.map((item) => {
          const hasKids = !!(item.children && item.children.length);
          const active =
            isNavActive(item.href, asPath) ||
            item.children?.some(
              (c) =>
                isNavActive(c.href, asPath) ||
                c.children?.some((s) => isNavActive(s.href, asPath)),
            );

          return (
            <li
              key={item.key}
              className="group relative flex h-full items-center"
            >
              <Link
                href={item.href}
                className={cn(
                  "relative flex h-full items-center gap-1 px-3.5 text-[13px] font-semibold leading-none text-slate-700 transition-colors hover:text-brand-700 lg:px-4",
                  "after:absolute after:inset-x-3.5 after:bottom-0 after:h-0.5 after:rounded-full after:bg-transparent after:content-[''] lg:after:inset-x-4",
                  "hover:after:bg-brand-500/70",
                  active && "text-brand-700 after:bg-brand-600",
                )}
              >
                <span className="leading-none">{item.label}</span>
                {hasKids && (
                  <ChevronDown className="h-3.5 w-3.5 opacity-50 transition-transform group-hover:rotate-180" />
                )}
              </Link>

              {hasKids && (
                <div className="invisible absolute left-1/2 top-full z-50 w-56 -translate-x-1/2 pt-1 opacity-0 transition group-hover:visible group-hover:opacity-100">
                  <ul className="overflow-hidden rounded-2xl border border-slate-200 bg-white py-2 shadow-xl shadow-slate-900/10">
                    {item.children!.map((child) => {
                      const childActive =
                        isNavActive(child.href, asPath) ||
                        child.children?.some((s) =>
                          isNavActive(s.href, asPath),
                        );
                      return (
                        <li key={child.key}>
                          <Link
                            href={child.href}
                            className={cn(
                              "flex items-center justify-between gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-orange-50 hover:text-brand-700",
                              childActive &&
                                "bg-orange-50 font-semibold text-brand-700",
                            )}
                          >
                            <span className="truncate">{child.label}</span>
                          </Link>
                          {!!child.children?.length && (
                            <ul className="border-t border-slate-50 bg-slate-50/80 py-1">
                              {child.children.map((sub) => (
                                <li key={sub.key}>
                                  <Link
                                    href={sub.href}
                                    className={cn(
                                      "block px-5 py-2 text-[13px] text-slate-600 hover:text-brand-700",
                                      isNavActive(sub.href, asPath) &&
                                        "font-semibold text-brand-700",
                                    )}
                                  >
                                    {sub.label}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
