import { ChevronDownIcon } from "lucide-react";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface SelectFieldProps {
  id: string;
  label?: string;
  ariaLabel?: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  size?: "md" | "sm";
  disabled?: boolean;
  title?: string;
}

export function SelectField({
  id,
  label,
  ariaLabel,
  value,
  options,
  onChange,
  placeholder,
  className = "",
  size = "md",
  disabled = false,
  title,
}: SelectFieldProps) {
  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="mb-1.5 block text-[13px] font-semibold text-ink">
          {label}
        </label>
      )}
      <div className="relative">
        <select
          id={id}
          aria-label={!label ? ariaLabel : undefined}
          value={value}
          disabled={disabled}
          title={title}
          onChange={(e) => onChange(e.target.value)}
          className={`w-full appearance-none rounded-md border border-line bg-white pl-3 pr-9 text-ink outline-none transition-colors duration-150 hover:border-ink-faint focus:border-brand focus:ring-2 focus:ring-brand/15 disabled:cursor-not-allowed disabled:bg-field disabled:opacity-70 ${
            size === "md" ? "h-11 text-sm" : "h-9 text-[13px]"
          } ${value === "" ? "text-ink-faint" : ""}`}
        >
          {placeholder !== undefined && <option value="">{placeholder}</option>}
          {options.map((opt) => (
            <option
              key={opt.value}
              value={opt.value}
              disabled={opt.disabled}
              className="text-ink"
            >
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDownIcon
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
          aria-hidden="true"
        />
      </div>
    </div>
  );
}
