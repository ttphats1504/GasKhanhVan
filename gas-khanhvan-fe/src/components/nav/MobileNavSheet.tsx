"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { ChevronRight, Phone, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { isNavActive, NavNode } from "@/lib/nav";

type Props = { open: boolean; onClose: () => void; items: NavNode[] };

function Section({
  node,
  onNavigate,
  asPath,
}: {
  node: NavNode;
  onNavigate: (href: string) => void;
  asPath: string;
}) {
  const hasKids = !!(node.children && node.children.length);
  const active =
    isNavActive(node.href, asPath) ||
    node.children?.some(
      (c) =>
        isNavActive(c.href, asPath) ||
        c.children?.some((s) => isNavActive(s.href, asPath))
    );
  const [open, setOpen] = useState(!!active);

  useEffect(() => {
    if (active) setOpen(true);
  }, [active]);

  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl border",
        active ? "border-brand-200 bg-orange-50/40" : "border-slate-200 bg-white"
      )}
    >
      <div className="flex items-stretch">
        <button
          type="button"
          onClick={() => onNavigate(node.href)}
          className="min-w-0 flex-1 px-3.5 py-3.5 text-left"
        >
          <span
            className={cn(
              "block text-[15px] font-bold leading-snug",
              active ? "text-brand-800" : "text-slate-900"
            )}
          >
            {node.label}
          </span>
        </button>
        {hasKids && (
          <button
            type="button"
            aria-label={open ? "Thu gọn" : "Mở rộng"}
            onClick={() => setOpen((v) => !v)}
            className="flex w-12 shrink-0 items-center justify-center text-slate-500"
          >
            <ChevronRight
              className={cn(
                "h-5 w-5 transition-transform duration-200",
                open && "rotate-90 text-brand-600"
              )}
            />
          </button>
        )}
      </div>

      {hasKids && open && (
        <div className="border-t border-slate-100 bg-white px-2 py-2">
          {node.children!.map((child) => {
            const childActive =
              isNavActive(child.href, asPath) ||
              child.children?.some((s) => isNavActive(s.href, asPath));
            const nested = !!(child.children && child.children.length);
            return (
              <div key={child.key} className="mb-1 last:mb-0">
                <button
                  type="button"
                  onClick={() => onNavigate(child.href)}
                  className={cn(
                    "flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm font-semibold",
                    childActive
                      ? "bg-brand-600 text-white"
                      : "text-slate-700 hover:bg-slate-50"
                  )}
                >
                  <span className="truncate">{child.label}</span>
                  <ChevronRight className="h-4 w-4 shrink-0 opacity-60" />
                </button>
                {nested && (
                  <div className="ml-2 mt-1 space-y-0.5 border-l-2 border-slate-100 pl-2">
                    {child.children!.map((sub) => (
                      <button
                        key={sub.key}
                        type="button"
                        onClick={() => onNavigate(sub.href)}
                        className={cn(
                          "block w-full rounded-lg px-3 py-2 text-left text-[13px]",
                          isNavActive(sub.href, asPath)
                            ? "font-semibold text-brand-700"
                            : "font-medium text-slate-600"
                        )}
                      >
                        {sub.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function MobileNavSheet({ open, onClose, items }: Props) {
  const router = useRouter();
  const asPath = router.asPath.split("?")[0];

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (open) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const navigate = (href: string) => {
    onClose();
    router.push(href);
  };

  return (
    <div
      className={cn(
        "fixed inset-0 z-[1100] md:hidden",
        open ? "pointer-events-auto" : "pointer-events-none"
      )}
      aria-hidden={!open}
    >
      <button
        type="button"
        aria-label="Đóng menu"
        onClick={onClose}
        className={cn(
          "absolute inset-0 bg-slate-900/45 backdrop-blur-[2px] transition-opacity duration-200",
          open ? "opacity-100" : "opacity-0"
        )}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        className={cn(
          "absolute inset-y-0 left-0 flex w-[min(100%,21rem)] flex-col bg-[#f8fafc] shadow-2xl transition-transform duration-250 ease-out",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex items-center justify-between bg-white px-4 py-3 shadow-sm">
          <div className="flex min-w-0 items-center gap-2.5">
            <img
              src="/assets/logo.png"
              alt=""
              className="h-10 w-10 object-contain"
            />
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-slate-900">
                Gas Khánh Vân
              </p>
              <p className="truncate text-xs text-slate-500">Menu mua sắm</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-600"
            aria-label="Đóng"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-2.5 overflow-y-auto overscroll-contain p-3">
          {items.length === 0 ? (
            <p className="px-2 py-8 text-center text-sm text-slate-500">
              Đang tải menu...
            </p>
          ) : (
            items.map((item) => (
              <Section
                key={item.key}
                node={item}
                onNavigate={navigate}
                asPath={asPath}
              />
            ))
          )}
        </div>

        <div className="border-t border-slate-200 bg-white p-3">
          <a
            href="tel:02837731612"
            className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-brand-600 text-sm font-bold text-white shadow-sm shadow-orange-900/15 active:bg-brand-700"
          >
            <Phone className="h-4 w-4" />
            Gọi 028 3773 1612
          </a>
        </div>
      </aside>
    </div>
  );
}
