"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/router";
import { ChevronDown, DollarSign, Tags, Star, Zap, Trophy } from "lucide-react";
import handleAPI from "@/apis/handleAPI";
import Brand from "@/models/Brand";
import { getCategories } from "@/lib/categories";
import { buildCategoryTree, CategoryNode } from "@/lib/nav";
import CategoryTree from "@/components/nav/CategoryTree";
import { cn } from "@/lib/utils";
import formatCurrency from "@/utils/formatCurrency";
import {
  getRememberedFilters,
  setRememberedFilters,
} from "@/lib/navState";

export interface FilterOptions {
  priceRange?: [number, number];
  brands?: number[];
  featured?: boolean;
  isNew?: boolean;
  isBestSeller?: boolean;
}

type FilterSideBarProps = {
  title: string;
  onFilterChange?: (filters: FilterOptions) => void;
};

const PRICE_MIN = 0;
const PRICE_MAX = 5000000;
const PRICE_STEP = 100000;

function FilterSection({
  title,
  icon,
  defaultOpen = true,
  children,
}: {
  title: string;
  icon: ReactNode;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="rounded-lg border border-slate-100 bg-slate-50/80">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm font-semibold text-slate-800"
      >
        <span className="text-brand-600">{icon}</span>
        <span className="flex-1">{title}</span>
        <ChevronDown
          className={cn(
            "h-4 w-4 text-slate-400 transition-transform",
            open && "rotate-180",
          )}
        />
      </button>
      {open && (
        <div className="border-t border-slate-100 px-3 py-3">{children}</div>
      )}
    </div>
  );
}

const FilterSideBar = ({ title, onFilterChange }: FilterSideBarProps) => {
  const router = useRouter();
  const [nodes, setNodes] = useState<CategoryNode[]>([]);
  const [loading, setLoading] = useState(true);
  const [navigating, setNavigating] = useState(false);

  const [brands, setBrands] = useState<Brand[]>([]);
  const remembered = getRememberedFilters();
  const [priceRange, setPriceRange] = useState<[number, number]>(
    remembered.priceRange || [PRICE_MIN, PRICE_MAX]
  );
  const [selectedBrands, setSelectedBrands] = useState<number[]>(
    remembered.selectedBrands || []
  );
  const [filterOptions, setFilterOptions] = useState<FilterOptions>(() => ({
    priceRange: remembered.priceRange,
    brands: remembered.selectedBrands,
    featured: remembered.featured,
    isNew: remembered.isNew,
    isBestSeller: remembered.isBestSeller,
  }));

  // Load categories (cached) + brands once; survive soft navigations via layout remounts sharing cache
  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const [cats, brandsRes] = await Promise.all([
          getCategories(),
          handleAPI("/api/brands", "get") as Promise<any>,
        ]);
        if (cancelled) return;
        const tree = buildCategoryTree(cats);
        setNodes(tree);
        setBrands(brandsRes?.data || []);

        // Prefetch category routes
        tree.forEach((n) => {
          router.prefetch(n.href);
          n.children?.forEach((c) => router.prefetch(c.href));
        });
      } catch (e) {
        console.error("Failed to load sidebar data:", e);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Push filter state up + remember across page navigations
  useEffect(() => {
    onFilterChange?.(filterOptions);
    setRememberedFilters({
      priceRange: priceRange,
      selectedBrands,
      featured: filterOptions.featured,
      isNew: filterOptions.isNew,
      isBestSeller: filterOptions.isBestSeller,
    });
  }, [filterOptions, onFilterChange, priceRange, selectedBrands]);

  // Keep open/selected via CategoryTree reading router.query — no local selectedSlug drift
  // Reset navigate flag when path settles
  useEffect(() => {
    setNavigating(false);
  }, [router.asPath]);

  const handlePriceChange = useCallback((min: number, max: number) => {
    const range: [number, number] = [min, max];
    setPriceRange(range);
    setFilterOptions((prev) => ({ ...prev, priceRange: range }));
  }, []);

  const handleBrandChange = (brandId: number, checked: boolean) => {
    const next = checked
      ? [...selectedBrands, brandId]
      : selectedBrands.filter((id) => id !== brandId);
    setSelectedBrands(next);
    setFilterOptions((prev) => ({ ...prev, brands: next }));
  };

  const handleStatusChange = (key: keyof FilterOptions, checked: boolean) => {
    setFilterOptions((prev) => ({ ...prev, [key]: checked }));
  };

  const priceLabel = useMemo(
    () => ({
      min: formatCurrency(priceRange[0]),
      max: formatCurrency(priceRange[1]),
    }),
    [priceRange],
  );

  const busy = loading || navigating;

  return (
    <aside className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4">
      <h3 className="mb-3 text-base font-bold text-slate-900">{title}</h3>

      {busy && nodes.length === 0 ? (
        <div className="space-y-2 py-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-10 animate-pulse rounded-lg bg-slate-100"
            />
          ))}
        </div>
      ) : (
        <>
          <CategoryTree
            nodes={nodes}
            onNavigateStart={() => setNavigating(true)}
            onNavigateEnd={() => setNavigating(false)}
          />

          <div className="my-4 h-px bg-slate-100" />

          <div className="flex flex-col gap-2">
            <FilterSection
              title="Khoảng giá"
              icon={<DollarSign className="h-4 w-4" />}
            >
              <div className="space-y-3">
                <input
                  type="range"
                  min={PRICE_MIN}
                  max={PRICE_MAX}
                  step={PRICE_STEP}
                  value={priceRange[0]}
                  onChange={(e) => {
                    const v = Math.min(Number(e.target.value), priceRange[1]);
                    handlePriceChange(v, priceRange[1]);
                  }}
                  className="w-full accent-brand-600"
                  aria-label="Giá tối thiểu"
                />
                <input
                  type="range"
                  min={PRICE_MIN}
                  max={PRICE_MAX}
                  step={PRICE_STEP}
                  value={priceRange[1]}
                  onChange={(e) => {
                    const v = Math.max(Number(e.target.value), priceRange[0]);
                    handlePriceChange(priceRange[0], v);
                  }}
                  className="w-full accent-brand-600"
                  aria-label="Giá tối đa"
                />
                <div className="flex justify-between text-[11px] text-slate-500">
                  <span>{priceLabel.min}</span>
                  <span>{priceLabel.max}</span>
                </div>
              </div>
            </FilterSection>

            {brands.length > 0 && (
              <FilterSection
                title="Thương hiệu"
                icon={<Tags className="h-4 w-4" />}
              >
                <div className="flex flex-col gap-2">
                  {brands.slice(0, 8).map((brand) => (
                    <label
                      key={brand.id}
                      className="flex cursor-pointer items-center gap-2 text-sm text-slate-700"
                    >
                      <input
                        type="checkbox"
                        className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                        checked={selectedBrands.includes(brand.id)}
                        onChange={(e) =>
                          handleBrandChange(brand.id, e.target.checked)
                        }
                      />
                      <span>{brand.name}</span>
                    </label>
                  ))}
                </div>
              </FilterSection>
            )}

            <FilterSection
              title="Trạng thái"
              icon={<Star className="h-4 w-4" />}
            >
              <div className="flex flex-col gap-2">
                <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                    checked={!!filterOptions.featured}
                    onChange={(e) =>
                      handleStatusChange("featured", e.target.checked)
                    }
                  />
                  <Zap className="h-3.5 w-3.5 text-red-500" />
                  <span>Khuyến mãi</span>
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                    checked={!!filterOptions.isNew}
                    onChange={(e) =>
                      handleStatusChange("isNew", e.target.checked)
                    }
                  />
                  <Star className="h-3.5 w-3.5 text-green-600" />
                  <span>Sản phẩm mới</span>
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                    checked={!!filterOptions.isBestSeller}
                    onChange={(e) =>
                      handleStatusChange("isBestSeller", e.target.checked)
                    }
                  />
                  <Trophy className="h-3.5 w-3.5 text-amber-500" />
                  <span>Bán chạy</span>
                </label>
              </div>
            </FilterSection>
          </div>
        </>
      )}
    </aside>
  );
};

export default FilterSideBar;
