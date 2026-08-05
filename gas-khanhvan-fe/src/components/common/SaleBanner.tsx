import Link from "next/link";
import Container from "./Container";

const promos = [
  {
    href: "/khuyen-mai",
    badge: "-15%",
    title: "Gas chính hãng",
    sub: "Ưu đãi trong tuần",
  },
  {
    href: "/san-pham",
    badge: "24/7",
    title: "Giao nhanh Q.7",
    sub: "Nội thành siêu tốc",
  },
  {
    href: "/san-pham",
    badge: "-10%",
    title: "Phụ kiện gas",
    sub: "Van · Dây · Bếp",
  },
];

const SaleBanner = () => (
  <section className="border-b border-slate-100 py-3 md:py-4">
    <Container>
      {/* 3 cột từ mobile — card gọn, không stack full-width */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {promos.map((p) => (
          <Link
            key={p.title}
            href={p.href}
            className="flex min-w-0 flex-col rounded-lg border border-slate-200 bg-white px-2 py-2.5 transition-colors active:bg-orange-50 hover:border-brand-300 hover:bg-orange-50/60 sm:rounded-xl sm:px-4 sm:py-3.5 md:px-5 md:py-4"
          >
            <span className="block text-base font-extrabold leading-none tracking-tight text-brand-600 sm:text-xl md:text-2xl md:text-slate-900">
              {p.badge}
            </span>
            <h3 className="mt-1 truncate text-[11px] font-bold leading-snug text-slate-900 sm:mt-1.5 sm:text-sm md:text-[15px]">
              {p.title}
            </h3>
            <p className="mt-0.5 truncate text-[10px] leading-snug text-slate-500 sm:text-xs md:text-sm">
              {p.sub}
            </p>
          </Link>
        ))}
      </div>
    </Container>
  </section>
);

export default SaleBanner;
