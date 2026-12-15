"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";
import { ChevronRight, LayoutGrid } from "lucide-react";
import { cn } from "@/lib/utils";
import { CategoryNode, findParentSlug, lastSlugFromQuery } from "@/lib/nav";
import { getCategoryOpenKeys, setCategoryOpenKeys } from "@/lib/navState";

type Props = {
  nodes: CategoryNode[];
  className?: string;
  onNavigateStart?: () => void;
  onNavigateEnd?: () => void;
};

/**
 * Shop-style category browser (not Ant submenu).
 * - Parent = section header (tap row = toggle; "Tất cả" = go parent)
 * - Children = large list rows with radio indicator
 * - openKeys / selected still tied to URL + module memory
 */
export default function CategoryTree({
  nodes,
  className,
  onNavigateStart,
  onNavigateEnd,
}: Props) {
  const router = useRouter();
  const selected = lastSlugFromQuery(
    router.query.slug as string | string[] | undefined
  );

  const routeOpen = useMemo(() => {
    const p = findParentSlug(nodes, selected);
    return p ? [p] : selected ? [selected] : [];
  }, [nodes, selected]);

  const [openKeys, setOpenKeys] = useState<string[]>(() => {
    const remembered = getCategoryOpenKeys();
    return Array.from(new Set([...remembered, ...routeOpen]));
  });

  useEffect(() => {
    setOpenKeys((prev) => {
      const next = new Set([...prev, ...routeOpen]);
      const valid = new Set(nodes.map((n) => n.slug));
      const merged = Array.from(next).filter((k) => valid.has(k));
      setCategoryOpenKeys(merged);
      return merged;
    });
  }, [routeOpen, nodes]);

  const toggle = (slug: string) => {
    setOpenKeys((prev) => {
      const next = prev.includes(slug)
        ? prev.filter((k) => k !== slug)
        : [...prev, slug];
      setCategoryOpenKeys(next);
      return next;
    });
  };

  const go = async (href: string) => {
    if (router.asPath.split("?")[0] === href) return;
    onNavigateStart?.();
    try {
      await router.push(href);
    } finally {
      onNavigateEnd?.();
    }
  };

  return (
    <nav className={cn("space-y-2", className)} aria-label="Danh mục sản phẩm">
      {nodes.map((node) => {
        const hasKids = !!(node.children && node.children.length);
        const isOpen = openKeys.includes(node.slug);
        const selfActive = selected === node.slug;
        const childActive = !!node.children?.some((c) => c.slug === selected);
        const branchActive = selfActive || childActive;
        const count = node.children?.length ?? 0;

        return (
          <div
            key={node.slug}
            className={cn(
              "overflow-hidden rounded-2xl border bg-white transition-shadow",
              branchActive
                ? "border-brand-200 shadow-sm shadow-orange-900/5"
                : "border-slate-200"
            )}
          >
            {/* Section header — whole row toggles; not an Ant title/item split */}
            <div
              className={cn(
                "flex items-center gap-1 pr-1",
                branchActive ? "bg-orange-50/80" : "bg-slate-50/60"
              )}
            >
              <button
                type="button"
                onClick={() => {
                  if (hasKids) toggle(node.slug);
                  else void go(node.href);
                }}
                className="flex min-w-0 flex-1 items-center gap-2.5 px-3 py-3 text-left"
                aria-expanded={hasKids ? isOpen : undefined}
              >
                <span
                  className={cn(
                    "flex h-8 w-8 shrink-0 items-center justify-center rounded-xl",
                    branchActive
                      ? "bg-brand-600 text-white"
                      : "bg-white text-slate-500 ring-1 ring-slate-200"
                  )}
                >
                  <LayoutGrid className="h-4 w-4" strokeWidth={1.75} />
                </span>
                <span className="min-w-0 flex-1">
                  <span
                    className={cn(
                      "block truncate text-[13px] font-bold leading-tight",
                      branchActive ? "text-brand-800" : "text-slate-800"
                    )}
                  >
                    {node.name}
                  </span>
                  {count > 0 && (
                    <span className="mt-0.5 block text-[11px] font-medium text-slate-400">
                      {count} danh mục con
                    </span>
                  )}
                </span>
                {hasKids && (
                  <ChevronRight
                    className={cn(
                      "h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200",
                      isOpen && "rotate-90 text-brand-600"
                    )}
                  />
                )}
              </button>

              {/* Explicit "view all" — always clear navigation to parent */}
              <button
                type="button"
                onClick={() => void go(node.href)}
                className={cn(
                  "mr-2 shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors",
                  selfActive
                    ? "bg-brand-600 text-white"
                    : "bg-white text-brand-700 ring-1 ring-brand-200 hover:bg-brand-600 hover:text-white"
                )}
              >
                Tất cả
              </button>
            </div>

            {/* Children — big rows, radio feel (shop filter), not nested Ant items */}
            {hasKids && isOpen && (
              <ul className="divide-y divide-slate-100 border-t border-slate-100">
                {node.children!.map((child) => {
                  const active = selected === child.slug;
                  return (
                    <li key={child.slug}>
                      <button
                        type="button"
                        onClick={() => void go(child.href)}
                        className={cn(
                          "flex w-full items-center gap-3 px-3 py-3 text-left transition-colors",
                          active
                            ? "bg-orange-50"
                            : "bg-white hover:bg-slate-50 active:bg-orange-50/70"
                        )}
                      >
                        <span
                          className={cn(
                            "flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2",
                            active
                              ? "border-brand-600 bg-brand-600"
                              : "border-slate-300 bg-white"
                          )}
                          aria-hidden
                        >
                          {active && (
                            <span className="h-1.5 w-1.5 rounded-full bg-white" />
                          )}
                        </span>
                        <span
                          className={cn(
                            "min-w-0 flex-1 text-[13px] leading-snug",
                            active
                              ? "font-semibold text-brand-800"
                              : "font-medium text-slate-700"
                          )}
                        >
                          {child.name}
                        </span>
                        <ChevronRight
                          className={cn(
                            "h-3.5 w-3.5 shrink-0",
                            active ? "text-brand-500" : "text-slate-300"
                          )}
                        />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        );
      })}
    </nav>
  );
}
