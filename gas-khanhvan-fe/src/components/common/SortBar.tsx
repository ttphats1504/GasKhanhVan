"use client";

import { cn } from "@/lib/utils";

export type SortOption =
  | "default"
  | "price-asc"
  | "price-desc"
  | "name-asc"
  | "name-desc"
  | "newest"
  | "discount";

interface SortBarProps {
  value?: SortOption;
  onChange?: (value: SortOption) => void;
  totalItems?: number;
  className?: string;
}

const sortOptions: { label: string; value: SortOption }[] = [
  { label: "Mặc định", value: "default" },
  { label: "Giá: Thấp đến cao", value: "price-asc" },
  { label: "Giá: Cao đến thấp", value: "price-desc" },
  { label: "Tên: A → Z", value: "name-asc" },
  { label: "Tên: Z → A", value: "name-desc" },
  { label: "Mới nhất", value: "newest" },
  { label: "Khuyến mãi", value: "discount" },
];

/** Fiama shop-top: "Showing N results" + sort select */
const SortBar = ({
  value = "default",
  onChange,
  totalItems = 0,
  className,
}: SortBarProps) => {
  return (
    <div
      className={cn(
        "flex flex-col gap-2 border-b border-slate-100 pb-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4",
        className,
      )}
    >
      <p className="m-0 text-sm text-slate-500">
        {totalItems > 0 ? (
          <>
            Hiển thị{" "}
            <span className="font-semibold text-slate-800">{totalItems}</span>{" "}
            sản phẩm
          </>
        ) : (
          "Không có sản phẩm"
        )}
      </p>

      <label className="flex items-center gap-2 text-sm text-slate-600">
        <span className="shrink-0 whitespace-nowrap">Sắp xếp</span>
        <select
          value={value}
          onChange={(e) => onChange?.(e.target.value as SortOption)}
          className="h-9 min-w-[11rem] cursor-pointer rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-800 outline-none transition-colors focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15"
        >
          {sortOptions.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
};

export default SortBar;
