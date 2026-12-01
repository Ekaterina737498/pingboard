import { useId, type ComponentProps } from "react";
import { FormError } from "./form-error";

type Props = ComponentProps<"input"> & { label: string; error?: string };

export function TextField({ label, error, ...inputProps }: Props) {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm text-muted">
        {label}
      </label>
      <input
        {...inputProps}
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className="field"
      />
      {error && <FormError id={errorId}>{error}</FormError>}
    </div>
  );
}
