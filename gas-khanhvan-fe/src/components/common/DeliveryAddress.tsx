import { AutoComplete, Input } from "antd";
import { useEffect, useState } from "react";

type Props = {
  value: string;
  onChange: (value: string) => void;
  disabled: boolean;
  invalid: boolean;
  inputClassName: string;
};

export default function DeliveryAddress({ value, onChange, disabled, invalid, inputClassName }: Props) {
  const [query, setQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [result, setResult] = useState<{ query: string; suggestions: string[]; unavailable: boolean }>();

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
        const { suggestions } = await response.json();
        if (!controller.signal.aborted) setResult({ query, suggestions, unavailable: false });
      } catch {
        if (!controller.signal.aborted) setResult({ query, suggestions: [], unavailable: true });
      }
    }, 350);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, disabled]);

  const current = query === result?.query && query === value ? result : undefined;
  const describedBy = [invalid ? "delivery-address-error" : "", current?.unavailable ? "delivery-address-status" : ""].filter(Boolean).join(" ");
  return (
    <>
      <AutoComplete id="delivery-address" className="w-full" value={value} disabled={disabled} defaultActiveFirstOption={false}
        options={(current?.suggestions ?? []).map(address => ({ value: address }))}
        filterOption={false}
        dropdownStyle={{ zIndex: 1600 }}
        open={!disabled && showSuggestions && !!current?.suggestions.length}
        onOpenChange={setShowSuggestions}
        onChange={address => {
          onChange(address);
          setQuery(address);
          setShowSuggestions(true);
        }}
        onSelect={() => {
          setQuery("");
          setShowSuggestions(false);
        }}>
        <Input name="address" className={inputClassName}
          autoComplete="street-address" maxLength={500}
          placeholder="Nhập tên đường, ví dụ Nguyễn Thị Thập"
          aria-required="true" aria-invalid={invalid}
          aria-describedby={describedBy || undefined} />
      </AutoComplete>
      {current?.unavailable && (
        <p id="delivery-address-status" role="status" className="mt-1 text-xs text-slate-600">
          Gợi ý chưa khả dụng. Bạn có thể nhập đầy đủ địa chỉ.
        </p>
      )}
    </>
  );
}
