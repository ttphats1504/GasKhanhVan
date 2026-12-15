import { createContext, useContext, useState, type ReactNode } from "react";
import { Modal } from "antd";
import { Check, Copy, Phone } from "lucide-react";
import { BUSINESS } from "@/lib/seo";
import { useAppSelector } from "@/redux/hooks";
import type { CartItem } from "@/redux/slices/cartSlice";
import styles from "@/styles/common/OrderGlass.module.scss";

type OrderLine = Pick<CartItem, "name" | "quantity">;
const ContactContext = createContext<(item?: OrderLine) => void>(() => {});

export function OrderContactButton({ item, className = "" }: { item?: OrderLine; className?: string }) {
  const open = useContext(ContactContext);
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      onClick={() => open(item)}
      className={styles.contact + " " + className}
    >
      <Phone size={16} aria-hidden />
      <span>Liên hệ đặt hàng</span>
    </button>
  );
}

export function OrderContactProvider({ children }: { children: ReactNode }) {
  const items = useAppSelector(state => state.cart.items);
  const [lines, setLines] = useState<OrderLine[] | null>(null);
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "manual">("idle");
  const summary = lines?.map(line => line.quantity + " × " + line.name).join("\n");

  async function copyOrder() {
    try {
      await navigator.clipboard.writeText("Chào cửa hàng, tôi muốn đặt các sản phẩm sau.\n" + summary);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("manual");
    }
  }

  function open(item?: OrderLine) {
    setCopyStatus("idle");
    setLines(item ? [item] : items);
  }

  return (
    <ContactContext.Provider value={open}>
      {children}
      <Modal
        open={lines !== null}
        onCancel={() => setLines(null)}
        centered
        width={400}
        zIndex={1450}
        title="Liên hệ đặt hàng"
        className={styles.dialog}
        footer={null}
      >
        <div className="grid grid-cols-1 gap-3 pt-2" data-lenis-prevent>
          {summary && (
            <div className="rounded-2xl border border-white bg-white/60 px-3 pt-3">
              <p className="max-h-[22dvh] select-text overflow-y-auto whitespace-pre-line font-medium text-slate-800 [overflow-wrap:anywhere]">{summary}</p>
              <button type="button" onClick={copyOrder} aria-live="polite"
                className="flex min-h-11 items-center gap-2 text-left text-sm font-semibold text-brand-800">
                {copyStatus === "copied" ? <Check size={16} /> : <Copy size={16} />}
                {copyStatus === "copied" ? "Đã sao chép" : copyStatus === "manual" ? "Chọn nội dung bên trên để sao chép" : "Sao chép để gửi qua tin nhắn"}
              </button>
            </div>
          )}
          <a href={"tel:" + BUSINESS.phone} className={styles.primary + " flex min-h-12 items-center justify-center gap-2 rounded-2xl font-bold"}>
            <Phone size={18} /> Gọi {BUSINESS.phoneDisplay}
          </a>
          <div className="grid grid-cols-2 gap-2">
            <a href="https://zalo.me/0937762979" target="_blank" rel="noopener noreferrer" className={styles.chat}>
              <img src="/assets/zalo.png" width={22} height={22} alt="" /> Zalo
            </a>
            <a href="https://m.me/khanhvangas" target="_blank" rel="noopener noreferrer" className={styles.chat}>
              <img src="/assets/messenger.png" width={22} height={22} alt="" /> Messenger
            </a>
          </div>
        </div>
      </Modal>
    </ContactContext.Provider>
  );
}
