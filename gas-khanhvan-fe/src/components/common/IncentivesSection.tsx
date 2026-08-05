import React, { useEffect, useState } from "react";
import handleAPI from "@/apis/handleAPI";
import Incentive from "@/models/Incentive";
import { Truck, RotateCcw, ShieldCheck, Gift } from "lucide-react";
import { cn } from "@/lib/utils";
import Container from "./Container";

const fallback = [
  { id: "f1", name: "Giao hàng nhanh", desc: "Nội thành Q.7", icon: Truck },
  {
    id: "f2",
    name: "Đổi trả dễ dàng",
    desc: "Hỗ trợ tận tình",
    icon: RotateCcw,
  },
  {
    id: "f3",
    name: "Thanh toán an toàn",
    desc: "Bảo mật thông tin",
    icon: ShieldCheck,
  },
  { id: "f4", name: "Ưu đãi & quà tặng", desc: "Cho đơn lớn", icon: Gift },
];

const Incentives = () => {
  const [incentives, setIncentives] = useState<Incentive[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const run = async () => {
      setLoading(true);
      try {
        const data: any = await handleAPI("/api/incentives", "get");
        if (data?.length) {
          setIncentives([...data].sort((a: any, b: any) => a.order - b.order));
        }
      } catch {
        /* use fallback */
      } finally {
        setLoading(false);
      }
    };
    run();
  }, []);

  const items =
    !loading && incentives.length > 0
      ? incentives.slice(0, 4).map((item) => ({
          id: String(item.id),
          name: item.name,
          desc: "Dịch vụ tận tâm",
          image: item.image as string | null,
          Icon: null as null | typeof Truck,
        }))
      : fallback.map((f) => ({
          id: f.id,
          name: f.name,
          desc: f.desc,
          image: null as string | null,
          Icon: f.icon,
        }));

  return (
    <section className="border-b border-slate-200 bg-white">
      <Container className="py-0">
        <div className="grid grid-cols-2 md:grid-cols-4">
          {items.map((item, i) => (
            <div
              key={item.id}
              className={cn(
                "flex items-center gap-3 px-3 py-3.5 sm:gap-3.5 sm:px-4 sm:py-4 md:justify-center md:px-2",
                i % 2 === 0 && "border-r border-slate-100",
                i < 2 && "border-b border-slate-100 md:border-b-0",
                "md:border-r md:border-slate-100 md:[&:nth-child(4n)]:border-r-0",
              )}
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center text-brand-600 sm:h-10 sm:w-10">
                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-8 w-8 object-contain sm:h-9 sm:w-9"
                  />
                ) : item.Icon ? (
                  <item.Icon
                    className="h-6 w-6 sm:h-7 sm:w-7"
                    strokeWidth={1.6}
                  />
                ) : null}
              </div>
              <div className="min-w-0">
                <h4 className="truncate text-[13px] font-semibold leading-snug text-slate-900 sm:text-sm">
                  {item.name}
                </h4>
                <p className="truncate text-xs text-slate-500">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
};

export default Incentives;
