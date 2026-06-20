interface FormFieldProps {
  label: string;
  name: string;
  type?: "text" | "number" | "email" | "url" | "textarea" | "select" | "date" | "checkbox";
  error?: string;
  required?: boolean;
  placeholder?: string;
  /** Uncontrolled: initial value set on mount only. */
  defaultValue?: string | number;
  /** Controlled: current value. When set, overrides defaultValue. */
  value?: string;
  /** Controlled: change handler. Required when value is set on non-checkbox inputs. */
  onChange?: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
  options?: { value: string; label: string }[];
  rows?: number;
  /** Help text shown below the input. */
  help?: string;
}

/**
 * Reusable form field — label, input/textarea/select, error, help text.
 * Used across all admin CRUD forms.
 */
export function FormField({
  label,
  name,
  type = "text",
  error,
  required,
  placeholder,
  defaultValue,
  value,
  onChange,
  options,
  rows = 4,
  help,
}: FormFieldProps) {
  const isControlled = value !== undefined;
  const inputClasses =
    "block w-full rounded-md border px-3 py-2 text-sm shadow-sm text-gray-900 " +
    "placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-0 " +
    (error
      ? "border-red-300 focus:border-red-500 focus:ring-red-200"
      : "border-[var(--admin-border)] focus:border-[var(--admin-accent)] focus:ring-[var(--admin-accent)]/20");

  return (
    <div>
      {type !== "checkbox" && (
        <label
          htmlFor={name}
          className="block text-sm font-medium text-gray-900 mb-1"
        >
          {label}
          {required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
      )}

      {type === "checkbox" ? (
        <div className="flex items-center gap-2">
          <input
            id={name}
            name={name}
            type="checkbox"
            {...(isControlled
              ? { checked: value === "true", onChange }
              : { defaultChecked: defaultValue !== undefined && defaultValue !== "false" })}
            className="h-4 w-4 rounded border-[var(--admin-border)] text-[var(--admin-accent)] focus:ring-[var(--admin-accent)]"
          />
          <label htmlFor={name} className="text-sm text-gray-700">
            {label}
          </label>
        </div>
      ) : type === "textarea" ? (
        <textarea
          id={name}
          name={name}
          rows={rows}
          placeholder={placeholder}
          {...(isControlled
            ? { value, onChange }
            : { defaultValue })}
          className={inputClasses}
        />
      ) : type === "select" && options ? (
        <select
          id={name}
          name={name}
          {...(isControlled
            ? { value, onChange }
            : { defaultValue })}
          className={inputClasses}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      ) : (
        <input
          id={name}
          name={name}
          type={type}
          placeholder={placeholder}
          {...(isControlled
            ? { value, onChange }
            : { defaultValue })}
          className={inputClasses}
        />
      )}

      {help && !error && (
        <p className="mt-1 text-xs text-gray-500">{help}</p>
      )}
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
