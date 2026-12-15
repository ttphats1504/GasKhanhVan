import { createContext, useContext, useRef, useState, type ReactNode } from "react";
import { Modal } from "antd";
import { CircleCheck } from "lucide-react";
import { submitContact, type ContactDetails } from "@/apis/submitContact";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { clearCart } from "@/redux/slices/cartSlice";
import formatCurrency from "@/utils/formatCurrency";
import styles from "@/styles/common/OrderGlass.module.scss";

const ContactContext = createContext<() => void>(() => {});
const action = styles.primary + " flex w-full min-h-12 items-center justify-center rounded-2xl px-3 text-sm font-bold disabled:bg-slate-200 disabled:text-slate-600";
const field = "mt-1 block min-h-11 w-full rounded-xl border border-white bg-white/75 shadow-[inset_0_1px_4px_#5627090f,0_1px_3px_#56270912] px-3 py-2 text-base font-normal text-slate-900 focus:border-brand-500";

export function OrderContactButton() {
  const open = useContext(ContactContext);
  return (
    <button type="button" aria-haspopup="dialog" onClick={open} className={action}>
      Liên hệ đặt hàng
    </button>
  );
}

export function OrderContactProvider({ children }: { children: ReactNode }) {
  const dispatch = useAppDispatch();
  const { items, totalAmount } = useAppSelector(state => state.cart);
  const [step, setStep] = useState<"closed" | "contact" | "pending" | "success">("closed");
  const [details, setDetails] = useState<ContactDetails>({ customer_name: "", phone: "", address: "" });
  const [error, setError] = useState("");
  const sending = useRef(false);
  const token = useRef<string>();
  const pending = step === "pending";

  function open() {
    if (!items.length) return;
    setError("");
    setStep("contact");
  }

  async function confirm(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending.current || !items.length) return;
    sending.current = true;
    setStep("pending");
    setError("");
    try {
      token.current ??= window.crypto.randomUUID?.();
      await submitContact(details, items, token.current);
      token.current = undefined;
      setStep("success");
      setDetails({ customer_name: "", phone: "", address: "" });
      dispatch(clearCart());
    } catch (err) {
      setStep("contact");
      setError(err instanceof Error && !(err instanceof TypeError)
        ? err.message : "Chưa kết nối được với cửa hàng. Vui lòng thử lại.");
    } finally {
      sending.current = false;
    }
  }

  return (
    <ContactContext.Provider value={open}>
      {children}
      <Modal
        open={step !== "closed"}
        onCancel={() => { if (!sending.current) setStep("closed"); }}
        closable={!pending}
        maskClosable={false}
        keyboard={!pending}
        centered
        width={440}
        zIndex={1450}
        title={step === "success" ? null : "Thông tin giao hàng"}
        className={styles.dialog}
        classNames={{ mask: styles.mask }}
        footer={null}
      >
        {step === "success" ? (
          <div role="status" className="grid justify-items-center gap-4 py-3 text-center">
            <CircleCheck size={44} className="text-emerald-600" />
            <h2 className="text-xl font-bold">Đặt hàng thành công</h2>
            <p>Cửa hàng sẽ gọi lại để xác nhận thời gian giao hàng.</p>
            <button type="button" className={action} onClick={() => setStep("closed")}>Đóng</button>
          </div>
        ) : (
          <form onSubmit={confirm} className="grid grid-cols-1 gap-3 pt-2 lg:gap-4" data-lenis-prevent>
            <div className="rounded-2xl border border-white bg-white/55 p-3 text-sm shadow-sm lg:p-4">
              <ul className="max-h-[18dvh] space-y-1 overflow-y-auto [overflow-wrap:anywhere]">
                {items.map(item => <li key={item.product_id}>{item.quantity} × {item.name}</li>)}
              </ul>
              <div className="mt-2 flex justify-between gap-2 border-t pt-2">
                Tạm tính <strong className="text-brand-700 lg:text-base">{formatCurrency(totalAmount)}</strong>
              </div>
            </div>
            <label className="font-semibold">Họ và tên
              <input className={field} name="customer_name" autoComplete="name" required maxLength={255}
                pattern=".*\S.*" title="Vui lòng nhập họ và tên" disabled={pending} value={details.customer_name}
                onChange={e => setDetails({ ...details, customer_name: e.target.value })} />
            </label>
            <label className="font-semibold">Số điện thoại
              <input className={field} name="phone" type="tel" autoComplete="tel" inputMode="numeric" required
                pattern="[0-9]{10,11}" title="Nhập 10 hoặc 11 chữ số" disabled={pending} value={details.phone}
                onChange={e => setDetails({ ...details, phone: e.target.value })} />
            </label>
            <label className="font-semibold">Địa chỉ giao hàng
              <input className={field} name="address" autoComplete="street-address" required maxLength={500}
                pattern=".*\S.*" title="Vui lòng nhập địa chỉ" disabled={pending} value={details.address}
                onChange={e => setDetails({ ...details, address: e.target.value })} />
            </label>
            {error && <p role="alert" className="text-red-700">{error}</p>}
            <button type="submit" disabled={pending || !items.length} className={action}>
              {pending ? "Đang xác nhận…" : "Xác nhận đặt hàng"}
            </button>
          </form>
        )}
      </Modal>
    </ContactContext.Provider>
  );
}
