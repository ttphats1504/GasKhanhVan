"use client";

import Link from "next/link";
import Container from "./Container";
import {
  Pressable,
  Stagger,
  StaggerItem,
} from "@/components/motion/MotionBits";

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
      <Stagger className="grid grid-cols-3 gap-2 sm:gap-3" stagger={0.07}>
        {promos.map((p) => (
          <StaggerItem key={p.title}>
            <Pressable className="h-full">
              <Link
                href={p.href}
                className="flex h-full min-w-0 flex-col rounded-lg border border-slate-200 bg-white px-2 py-2.5 transition-colors active:bg-orange-50 hover:border-brand-300 hover:bg-orange-50/60 sm:rounded-xl sm:px-4 sm:py-3.5 md:px-5 md:py-4"
              >
                <span className="block bg-gradient-to-br from-brand-600 to-orange-500 bg-clip-text text-base font-extrabold leading-none tracking-tight text-transparent sm:text-xl md:text-2xl">
                  {p.badge}
                </span>
                <h3 className="mt-1 truncate text-[11px] font-bold leading-snug text-slate-900 sm:mt-1.5 sm:text-sm md:text-[15px]">
                  {p.title}
                </h3>
                <p className="mt-0.5 truncate text-[10px] leading-snug text-slate-500 sm:text-xs md:text-sm">
                  {p.sub}
                </p>
              </Link>
            </Pressable>
          </StaggerItem>
        ))}
      </Stagger>
    </Container>
  </section>
);

export default SaleBanner;
