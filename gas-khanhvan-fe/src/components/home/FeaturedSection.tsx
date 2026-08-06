"use client";

import Container from "../common/Container";
import ProductCard from "../common/ProductCard";
import handleAPI from "@/apis/handleAPI";
import { useEffect, useState } from "react";
import Product from "@/models/Product";
import { useRouter } from "next/router";
import { Clock, ArrowRight, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { FadeIn, Stagger, StaggerItem } from "@/components/motion/MotionBits";

const useCountdown = () => {
  const [timeLeft, setTimeLeft] = useState({
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const end = new Date();
      end.setHours(23, 59, 59, 999);
      const diff = end.getTime() - now.getTime();
      if (diff > 0) {
        setTimeLeft({
          hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((diff / 1000 / 60) % 60),
          seconds: Math.floor((diff / 1000) % 60),
        });
      }
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, []);

  return timeLeft;
};

function useLimit() {
  const [limit, setLimit] = useState(6);
  useEffect(() => {
    const calc = () => {
      const w = window.innerWidth;
      if (w < 640) setLimit(4);
      else if (w < 1024) setLimit(6);
      else setLimit(12);
    };
    calc();
    window.addEventListener("resize", calc);
    return () => window.removeEventListener("resize", calc);
  }, []);
  return limit;
}

export default function FeaturedSection() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const limit = useLimit();
  const timeLeft = useCountdown();
  const router = useRouter();

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const res: any = await handleAPI(
          "/api/products?page=1&limit=" + limit + "&featured=true",
          "get",
        );
        if (!cancelled && res) setProducts(res.data || []);
      } catch (e) {
        console.error(e);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [limit]);

  if (!loading && products.length <= 0) return null;

  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <section className="bg-slate-50/70 py-5 md:py-7">
      <Container>
        <FadeIn className="mb-4 flex flex-col gap-3 sm:mb-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-600">
              Ưu đãi
            </p>
            <h2 className="mt-1 text-xl font-bold tracking-tight text-slate-900 md:text-2xl">
              Khuyến mãi hôm nay
            </h2>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
              <Zap className="h-3.5 w-3.5 text-brand-600" />
              Giá sốc · Số lượng có hạn
            </p>
          </div>
          <div className="inline-flex items-center gap-2 self-start rounded-lg bg-slate-900 px-3 py-2 text-white motion-safe:animate-ring-glow">
            <Clock className="h-4 w-4 shrink-0 text-brand-400 motion-safe:animate-pulse-soft" />
            <span className="font-mono text-sm font-bold tabular-nums tracking-wide">
              {pad(timeLeft.hours)}
              <span className="mx-0.5 animate-pulse text-brand-400">:</span>
              {pad(timeLeft.minutes)}
              <span className="mx-0.5 animate-pulse text-brand-400">:</span>
              {pad(timeLeft.seconds)}
            </span>
          </div>
        </FadeIn>

        <Stagger
          className={cn(
            "grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3",
            "md:grid-cols-4 md:gap-4 xl:grid-cols-6",
          )}
          stagger={0.045}
        >
          {products.map((product) => (
            <StaggerItem key={product.id}>
              <ProductCard product={product} />
            </StaggerItem>
          ))}
        </Stagger>

        <FadeIn className="mt-5 flex justify-center md:mt-6" delay={0.08}>
          <Button
            onClick={() => {
              window.scrollTo(0, 0);
              setTimeout(() => router.push("/khuyen-mai"), 10);
            }}
            className="gap-2"
          >
            Xem tất cả khuyến mãi
            <ArrowRight className="h-4 w-4" />
          </Button>
        </FadeIn>
      </Container>
    </section>
  );
}
