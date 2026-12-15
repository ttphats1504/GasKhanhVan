import { createContext, useContext, useRef, useState, type ReactNode } from "react";
import { Modal } from "antd";
import { CircleCheck } from "lucide-react";
import { submitContact, type ContactDetails } from "@/apis/submitContact";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { clearCart } from "@/redux/slices/cartSlice";
import DeliveryAddress, { type AddressFields } from "@/components/common/DeliveryAddress";
import formatCurrency from "@/utils/formatCurrency";
import styles from "@/styles/common/OrderGlass.module.scss";

const emptyAddress: AddressFields = { house: "", street: "", commune: "", province: "" };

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
  const [details, setDetails] = useState<Omit<ContactDetails, "address">>({ customer_name: "", phone: "" });
  const [address, setAddress] = useState<AddressFields>(emptyAddress);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const sending = useRef(false);
  const token = useRef<string>();
  const pending = step === "pending";

  const phone = details.phone.trim().replace(/[\s.()-]/g, "").replace(/^\+84/, "0");
  const addressErrors = {
    street: address.street.trim() ? "" : "Vui lòng nhập tên đường hoặc thôn/ấp.",
    commune: address.commune.trim() ? "" : "Vui lòng nhập phường hoặc xã.",
    province: address.province.trim() ? "" : "Vui lòng nhập tỉnh hoặc thành phố.",
  };
  const fieldErrors = {
    customer_name: details.customer_name.trim() ? "" : "Vui lòng nhập họ và tên.",
    phone: !phone ? "Vui lòng nhập số điện thoại." : /^0\d{9,10}$/.test(phone) ? "" : "Nhập số điện thoại Việt Nam hợp lệ, ví dụ 0901234567.",
    ...addressErrors,
  };

  function open() {
    if (!items.length) return;
    setError("");
    setSubmitted(false);
    setStep("contact");
  }

  async function confirm(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending.current || !items.length) return;
    setSubmitted(true);
    setError("");
    const invalidField = Object.entries(fieldErrors).find(([, message]) => message);
    if (invalidField) {
      formRef.current?.querySelector<HTMLInputElement>(`input[name="${invalidField[0]}"]`)?.focus();
      return;
    }
    sending.current = true;
    setStep("pending");
    try {
      token.current ??= window.crypto.randomUUID?.();
      const streetLine = [address.house, address.street].map(part => part.trim()).filter(Boolean).join(" ");
      const fullAddress = [streetLine, address.commune.trim(), address.province.trim()].join(", ");
      await submitContact({ ...details, phone, address: fullAddress }, items, token.current);
      token.current = undefined;
      setStep("success");
      setDetails({ customer_name: "", phone: "" });
      setAddress(emptyAddress);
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
          <form ref={formRef} noValidate onSubmit={confirm} className="grid grid-cols-1 gap-3 pt-2 lg:gap-4" data-lenis-prevent>
            <div className="rounded-2xl border border-white bg-white/55 p-3 text-sm shadow-sm lg:p-4">
              <ul className="max-h-[18dvh] space-y-1 overflow-y-auto [overflow-wrap:anywhere]">
                {items.map(item => <li key={item.product_id}>{item.quantity} × {item.name}</li>)}
              </ul>
              <div className="mt-2 flex justify-between gap-2 border-t pt-2">
                Tạm tính <strong className="text-brand-700 lg:text-base">{formatCurrency(totalAmount)}</strong>
              </div>
            </div>
            <div>
              <label htmlFor="delivery-name" className="font-semibold">Họ và tên</label>
              <input id="delivery-name" className={field} name="customer_name" autoComplete="name" maxLength={255}
                disabled={pending} value={details.customer_name} aria-required="true"
                aria-invalid={submitted && !!fieldErrors.customer_name}
                aria-describedby={submitted && fieldErrors.customer_name ? "delivery-name-error" : undefined}
                onChange={e => setDetails({ ...details, customer_name: e.target.value })} />
              {submitted && fieldErrors.customer_name && <p id="delivery-name-error" role="alert" className="text-sm text-red-700">{fieldErrors.customer_name}</p>}
            </div>
            <div>
              <label htmlFor="delivery-phone" className="font-semibold">Số điện thoại</label>
              <input id="delivery-phone" className={field} name="phone" type="tel" autoComplete="tel" inputMode="tel"
                disabled={pending} value={details.phone} aria-required="true"
                aria-invalid={submitted && !!fieldErrors.phone}
                aria-describedby={submitted && fieldErrors.phone ? "delivery-phone-error" : undefined}
                onChange={e => setDetails({ ...details, phone: e.target.value })} />
              {submitted && fieldErrors.phone && <p id="delivery-phone-error" role="alert" className="text-sm text-red-700">{fieldErrors.phone}</p>}
            </div>
            <DeliveryAddress value={address} disabled={pending} onChange={setAddress} inputClassName={field}
              errors={submitted ? addressErrors : { street: "", commune: "", province: "" }} />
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
