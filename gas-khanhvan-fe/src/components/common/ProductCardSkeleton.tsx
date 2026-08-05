import { cn } from "@/lib/utils";

interface ProductCardSkeletonProps {
  count?: number;
  className?: string;
  /** @deprecated ant cols — ignored, kept for callers */
  columns?: Record<string, number>;
}

const ProductCardSkeleton = ({
  count = 8,
  className,
}: ProductCardSkeletonProps) => {
  return (
    <div
      className={cn(
        "grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 md:grid-cols-3 md:gap-4 xl:grid-cols-3",
        className,
      )}
    >
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-xl border border-slate-100 bg-white"
        >
          <div className="aspect-square animate-pulse bg-slate-100" />
          <div className="space-y-2 p-3">
            <div className="h-3.5 w-4/5 animate-pulse rounded bg-slate-100" />
            <div className="h-3 w-1/2 animate-pulse rounded bg-slate-100" />
            <div className="h-4 w-2/5 animate-pulse rounded bg-slate-200" />
          </div>
        </div>
      ))}
    </div>
  );
};

export default ProductCardSkeleton;
