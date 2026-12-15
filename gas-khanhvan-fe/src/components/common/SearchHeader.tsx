"use client";

import { useEffect, useRef, useState } from "react";
import { useMobileCart } from "./CartFeedback";
import { useRouter } from "next/router";
import Link from "next/link";
import {
  Menu,
  Search,
  ShoppingCart,
  User,
  Phone,
  X,
} from "lucide-react";
import handleAPI from "@/apis/handleAPI";
import formatCurrency from "@/utils/formatCurrency";
import Product from "@/models/Product";
import { useAppSelector } from "@/redux/hooks";
import { useCategoriesNav } from "@/hooks/useCategoriesNav";
import MobileNavSheet from "@/components/nav/MobileNavSheet";
import { cn } from "@/lib/utils";

type Suggest = { slug: string; name: string; image: string; price: number; old_price: number };

const SearchHeader = () => {
  const router = useRouter();
  const openCart = useMobileCart();
  const cartTotalQuantity = useAppSelector((state) => state.cart.totalQuantity);
  const { items: navItems } = useCategoriesNav();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [q, setQ] = useState("");
  const [suggests, setSuggests] = useState<Suggest[]>([]);
  const [loading, setLoading] = useState(false);
  const [openSuggest, setOpenSuggest] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 50);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!boxRef.current?.contains(e.target as Node)) setOpenSuggest(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const runSearch = (value: string) => {
    setQ(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!value.trim()) {
      setSuggests([]);
      setOpenSuggest(false);
      return;
    }
    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        const res: any = await handleAPI(
          "/api/products?search=" + encodeURIComponent(value),
          "get"
        );
        const products: Product[] = res?.data || [];
        setSuggests(
          products.slice(0, 8).map((p) => ({
            slug: p.slug,
            name: p.name,
            image: p.image,
            price: p.price,
            old_price: p.old_price,
          }))
        );
        setOpenSuggest(true);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }, 280);
  };

  const goHome = (e: React.MouseEvent) => {
    e.preventDefault();
    window.scrollTo(0, 0);
    router.push("/");
  };

  const submitSearch = (e?: React.FormEvent) => {
    e?.preventDefault();
    const v = q.trim();
    if (!v) return;
    setOpenSuggest(false);
    router.push("/search?q=" + encodeURIComponent(v));
  };

  const pickProduct = (slug: string) => {
    setOpenSuggest(false);
    setQ("");
    router.push("/san-pham/" + slug);
  };

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-[1000] border-b border-slate-200 bg-white",
          isScrolled && "shadow-sm"
        )}
      >
        {/* Brand row — always visible, compact on mobile */}
        <div className="mx-auto flex max-w-site items-center gap-3 px-4 py-2.5 sm:px-5 md:gap-6 md:px-6 md:py-3 lg:px-8 xl:px-12">
          {/* Mobile menu */}
          <button
            type="button"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-800 hover:bg-slate-100 md:hidden"
            aria-label="Mở menu"
            onClick={() => setDrawerOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </button>

          <a href="/" onClick={goHome} className="flex min-w-0 items-center gap-2.5 md:gap-3">
            <img
              src="/assets/logo.png"
              alt="Gas Khánh Vân"
              className={cn(
                "object-contain",
                isScrolled ? "h-10 w-10 md:h-12 md:w-12" : "h-11 w-11 md:h-14 md:w-14"
              )}
            />
            <span className="min-w-0">
              <span className="block truncate text-sm font-bold leading-tight text-slate-900 md:text-base">
                Gas Khánh Vân
              </span>
              <span className="block truncate text-[11px] font-medium text-slate-500 md:text-xs">
                Gas Quận 7 · Giao nhanh
              </span>
            </span>
          </a>

          {/* Desktop search */}
          <div ref={boxRef} className="relative mx-auto hidden min-w-0 flex-1 max-w-xl md:block">
            <form onSubmit={submitSearch} className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={q}
                onChange={(e) => runSearch(e.target.value)}
                onFocus={() => suggests.length && setOpenSuggest(true)}
                placeholder="Tìm kiếm sản phẩm, danh mục..."
                className="h-11 w-full rounded-full border border-slate-200 bg-slate-50 pl-10 pr-10 text-sm text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:ring-2 focus:ring-brand-500/20"
              />
              {q && (
                <button
                  type="button"
                  onClick={() => {
                    setQ("");
                    setSuggests([]);
                    setOpenSuggest(false);
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </form>
            {openSuggest && (
              <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
                {loading && (
                  <p className="px-4 py-3 text-sm text-slate-500">Đang tìm...</p>
                )}
                {!loading && suggests.length === 0 && (
                  <p className="px-4 py-3 text-sm text-slate-500">Không tìm thấy</p>
                )}
                {!loading &&
                  suggests.map((p) => (
                    <button
                      key={p.slug}
                      type="button"
                      onClick={() => pickProduct(p.slug)}
                      className="flex w-full items-center gap-3 px-3 py-2.5 text-left hover:bg-slate-50"
                    >
                      <img
                        src={p.image}
                        alt=""
                        className="h-12 w-12 rounded-lg object-cover"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-slate-900">
                          {p.name}
                        </span>
                        <span className="text-sm font-bold text-brand-700">
                          {formatCurrency(p.price)}
                        </span>
                      </span>
                    </button>
                  ))}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-2 md:gap-3">
            <a
              href="tel:02837731612"
              className="hidden items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-slate-50 lg:flex"
            >
              <Phone className="h-5 w-5 text-brand-600" />
              <span className="leading-tight">
                <span className="block text-[11px] font-medium text-slate-500">
                  Hotline
                </span>
                <span className="block text-sm font-bold text-slate-900">
                  028 3773 1612
                </span>
              </span>
            </a>

            <Link
              href="/gio-hang"
              id="cart-link"
              onClick={openCart}
              aria-label={"Giỏ hàng, " + cartTotalQuantity + " sản phẩm"}
              className="relative flex min-h-11 min-w-11 flex-col items-center justify-center rounded-xl bg-brand-50 px-2 py-1.5 text-slate-800 hover:bg-slate-50"
            >
              <span className="relative">
                <ShoppingCart className="h-5 w-5 md:h-[22px] md:w-[22px]" />
                {cartTotalQuantity > 0 && (
                  <span className="absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-600 px-1 text-[10px] font-bold text-white">
                    {cartTotalQuantity > 99 ? "99+" : cartTotalQuantity}
                  </span>
                )}
              </span>
              <span className="mt-0.5 hidden text-[11px] font-medium text-slate-500 sm:block">
                Giỏ hàng
              </span>
            </Link>

            <Link
              href="/tai-khoan"
              className="hidden flex-col items-center rounded-lg px-2 py-1.5 text-slate-800 hover:bg-slate-50 sm:flex"
            >
              <User className="h-5 w-5 md:h-[22px] md:w-[22px]" />
              <span className="mt-0.5 text-[11px] font-medium text-slate-500">
                Tài khoản
              </span>
            </Link>
          </div>
        </div>

        {/* Mobile search row */}
        <div className="border-t border-slate-100 px-4 py-2 md:hidden">
          <form onSubmit={submitSearch} className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={q}
              onChange={(e) => runSearch(e.target.value)}
              onFocus={() => suggests.length && setOpenSuggest(true)}
              placeholder="Tìm sản phẩm..."
              className="h-10 w-full rounded-full border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm outline-none placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:ring-2 focus:ring-brand-500/20"
            />
          </form>
          {openSuggest && (
            <div className="absolute left-4 right-4 z-50 mt-1.5 max-h-72 overflow-auto rounded-xl border border-slate-200 bg-white shadow-lg">
              {loading && (
                <p className="px-4 py-3 text-sm text-slate-500">Đang tìm...</p>
              )}
              {!loading &&
                suggests.map((p) => (
                  <button
                    key={p.slug}
                    type="button"
                    onClick={() => pickProduct(p.slug)}
                    className="flex w-full items-center gap-3 px-3 py-2.5 text-left hover:bg-slate-50"
                  >
                    <img
                      src={p.image}
                      alt=""
                      className="h-11 w-11 rounded-lg object-cover"
                    />
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium">
                        {p.name}
                      </span>
                      <span className="text-sm font-bold text-brand-700">
                        {formatCurrency(p.price)}
                      </span>
                    </span>
                  </button>
                ))}
            </div>
          )}
        </div>
      </header>

      <MobileNavSheet
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        items={navItems}
      />
    </>
  );
};

export default SearchHeader;
