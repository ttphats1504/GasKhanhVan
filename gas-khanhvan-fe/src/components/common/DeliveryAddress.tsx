import { AutoComplete, Input, Select } from "antd";
import { useEffect, useState, type ReactElement } from "react";
import styles from "@/styles/common/OrderGlass.module.scss";
import divisions from "@/lib/vietnam-delivery-divisions.json";

function normalizeLocality(name: string) {
  const normalized = name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d").replace(/^(thanh pho|tinh|phuong|xa|dac khu|tp\.?)\s+/, "").trim();
  return normalized === "hcm" || normalized === "tphcm" || normalized === "sai gon" ? "ho chi minh" : normalized;
}

function localityMatches(name: string, query: string) {
  return normalizeLocality(name).includes(normalizeLocality(query));
}

const provinces = divisions.provinces;
const provinceOptions = provinces.map(province => ({ value: province.name, label: province.name }));

export type AddressFields = {
  street: string;
  commune: string;
  province: string;
};

type PlaceFields = AddressFields;

type Props = {
  value: AddressFields;
  onChange: (value: AddressFields) => void;
  disabled: boolean;
  errors: Record<keyof PlaceFields, string>;
  inputClassName: string;
};

const popupProps = {
  virtual: false,
  popupClassName: styles.addressDropdown,
  dropdownStyle: { zIndex: 1600 },
  dropdownRender: (menu: ReactElement) => (
    <div data-lenis-prevent onWheel={event => event.stopPropagation()}>
      {menu}
    </div>
  ),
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
  const selectedProvince = provinces.find(province => province.name === value.province);
  const communeOptions = (selectedProvince?.wards ?? []).map(name => ({ value: name, label: name }));
  const filterLocality = (input: string, option?: { label: string }) =>
    !!option && localityMatches(option.label, input);

  return (
    <fieldset className="grid min-w-0 gap-3">
      <legend className="mb-2 font-semibold">Địa chỉ giao hàng</legend>
      <div>
        <label htmlFor="delivery-address" className="font-semibold">Số nhà và tên đường</label>
        <AutoComplete id="delivery-address" className="w-full" value={value.street} disabled={disabled}
          defaultActiveFirstOption={false} filterOption={false} {...popupProps}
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
            const province = place?.province
              ? provinces.find(item => normalizeLocality(item.name) === normalizeLocality(place.province))
              : selectedProvince;
            const commune = place?.commune
              ? province?.wards.find(name => normalizeLocality(name) === normalizeLocality(place.commune))
              : province?.wards.find(name => name === value.commune);
            onChange({ street: streetLine, province: province?.name ?? "", commune: commune ?? "" });
            setQuery("");
            setShowSuggestions(false);
          }}>
          <Input name="street" className={inputClassName} maxLength={250}
            placeholder="Ví dụ 91 Nguyễn Thị Thập" aria-required="true" aria-invalid={!!errors.street}
            aria-describedby={describedBy || undefined} />
        </AutoComplete>
        {errors.street && <p id="street-error" role="alert" className="text-sm text-red-700">{errors.street}</p>}
        {current?.unavailable && <p id="delivery-address-status" role="status" className="mt-1 text-xs text-slate-600">
          Gợi ý chưa khả dụng. Bạn có thể nhập địa chỉ bằng tay.
        </p>}
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="min-w-0">
          <label htmlFor="province" className="font-semibold">Tỉnh/thành phố</label>
          <Select id="province" className={styles.addressSelect + " mt-1 w-full"} size="large" showSearch filterOption={filterLocality}
            {...popupProps} placeholder="Chọn tỉnh/thành phố" options={provinceOptions}
            value={value.province || undefined} disabled={disabled}
            aria-required="true" aria-invalid={!!errors.province} aria-describedby={errors.province ? "province-error" : undefined}
            onChange={province => onChange({ ...value, province, commune: "" })} />
          {errors.province && <p id="province-error" role="alert" className="text-sm text-red-700">{errors.province}</p>}
        </div>
        <div className="min-w-0">
          <label htmlFor="commune" className="font-semibold">Phường/xã</label>
          <Select id="commune" className={styles.addressSelect + " mt-1 w-full"} size="large" showSearch filterOption={filterLocality}
            {...popupProps} placeholder={selectedProvince ? "Chọn phường/xã" : "Chọn tỉnh/thành phố trước"}
            options={communeOptions} value={value.commune || undefined} disabled={disabled || !selectedProvince}
            aria-required="true" aria-invalid={!!errors.commune} aria-describedby={errors.commune ? "commune-error" : undefined}
            onChange={commune => onChange({ ...value, commune })} />
          {errors.commune && <p id="commune-error" role="alert" className="text-sm text-red-700">{errors.commune}</p>}
        </div>
      </div>
    </fieldset>
  );
}
