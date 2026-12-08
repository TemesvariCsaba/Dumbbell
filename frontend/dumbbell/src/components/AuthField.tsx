import { useId, useState } from "react";
import type { ComponentPropsWithoutRef } from "react";

type AuthFieldProps = ComponentPropsWithoutRef<"input"> & {
  label: string;
  hint?: string;
};

export function AuthField({ label, hint, type = "text", ...inputProps }: AuthFieldProps) {
  const id = useId();
  const [visible, setVisible] = useState(false);

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="field-control">
        <input
          {...inputProps}
          id={id}
          type={visible ? "text" : type}
          aria-describedby={hint ? `${id}-hint` : undefined}
        />
        {type === "password" && (
          <button
            className="password-toggle"
            type="button"
            onClick={() => setVisible(!visible)}
            aria-controls={id}
            aria-label={`${label} ${visible ? "elrejtése" : "mutatása"}`}
          >
            {visible ? "Elrejtés" : "Mutatás"}
          </button>
        )}
      </div>
      {hint && <small id={`${id}-hint`}>{hint}</small>}
    </div>
  );
}
