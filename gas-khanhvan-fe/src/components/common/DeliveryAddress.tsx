import { AutoComplete, Input } from "antd";
import { useEffect, useState } from "react";

export type AddressFields = {
  house: string;
  street: string;
  commune: string;
  province: string;
};

type PlaceFields = Omit<AddressFields, "house">;

type Props = {
  value: AddressFields;
  onChange: (value: AddressFields) => void;
  disabled: boolean;
  errors: Record<keyof PlaceFields, string>;
  inputClassName: string;
};

export default function DeliveryAddress({ value, onChange, disabled, errors, inputClassName }: Props) {
  const [query, setQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [result, setResult] = useState<{ query: string; suggestions: string[]; places?: Record<string, PlaceFields>; unavailable: boolean }>();

  useEffect(() => {
    const term = query.trim();
    if (disabled || term.length < 3 || term.length > 160) return;

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch("/api/address-suggestions?" + new URLSearchParams({ q: term }), {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error();
        const { suggestions, places } = await response.json();
        if (!controller.signal.aborted) setResult({ query, suggestions, places, unavailable: false });
      } catch {
        if (!controller.signal.aborted) setResult({ query, suggestions: [], unavailable: true });
      }
    }, 350);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, disabled]);

  const current = query === result?.query && query === value.street ? result : undefined;
  const describedBy = [errors.street ? "street-error" : "", current?.unavailable ? "delivery-address-status" : ""].filter(Boolean).join(" ");
  const localityFields = [
    { name: "commune", label: "Phường/xã", autocomplete: "address-level2" },
    { name: "province", label: "Tỉnh/thành phố", autocomplete: "address-level1" },
  ] as const;

  return (
    <fieldset className="grid min-w-0 gap-3">
      <legend className="mb-2 font-semibold">Địa chỉ giao hàng</legend>
      <div>
        <label htmlFor="delivery-address" className="font-semibold">Tên đường hoặc thôn/ấp</label>
        <AutoComplete id="delivery-address" className="w-full" value={value.street} disabled={disabled}
          defaultActiveFirstOption={false} filterOption={false} dropdownStyle={{ zIndex: 1600 }}
          open={!disabled && showSuggestions && !!current?.suggestions.length}
          options={(current?.suggestions ?? []).map(address => ({ value: address }))}
          onDropdownVisibleChange={setShowSuggestions}
          onChange={street => {
            onChange({ ...value, street });
            setQuery(street);
            setShowSuggestions(true);
          }}
          onSelect={selection => {
            const place = current?.places?.[selection];
            const streetLine = place?.street || selection.split(",")[0].trim();
            const numbered = streetLine.match(/^(\d+[A-Za-z\d./-]*)\s+(.+)$/);
            onChange({
              house: value.house || numbered?.[1] || "",
              street: numbered?.[2] || streetLine,
              commune: place?.commune || value.commune,
              province: place?.province || value.province,
            });
            setQuery("");
            setShowSuggestions(false);
          }}>
          <Input name="street" className={inputClassName} maxLength={180}
            placeholder="Ví dụ Nguyễn Thị Thập" aria-required="true" aria-invalid={!!errors.street}
            aria-describedby={describedBy || undefined} />
        </AutoComplete>
        {errors.street && <p id="street-error" role="alert" className="text-sm text-red-700">{errors.street}</p>}
        {current?.unavailable && <p id="delivery-address-status" role="status" className="mt-1 text-xs text-slate-600">
          Gợi ý chưa khả dụng. Bạn có thể nhập địa chỉ bằng tay.
        </p>}
      </div>
      <div>
        <label htmlFor="delivery-house" className="font-semibold">Số nhà, hẻm hoặc căn hộ</label>
        <input id="delivery-house" name="house" className={inputClassName} value={value.house}
          maxLength={100} disabled={disabled} autoComplete="address-line2" placeholder="Nếu có"
          onChange={event => onChange({ ...value, house: event.target.value })} />
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {localityFields.map(({ name, label, autocomplete }) => (
          <div key={name} className="min-w-0">
            <label htmlFor={name} className="font-semibold">{label}</label>
            <input id={name} name={name} className={inputClassName} value={value[name]}
              maxLength={100} disabled={disabled} autoComplete={autocomplete}
              aria-required="true" aria-invalid={!!errors[name]} aria-describedby={errors[name] ? name + "-error" : undefined}
              onChange={event => onChange({ ...value, [name]: event.target.value })} />
            {errors[name] && <p id={name + "-error"} role="alert" className="text-sm text-red-700">{errors[name]}</p>}
          </div>
        ))}
      </div>
    </fieldset>
  );
}
