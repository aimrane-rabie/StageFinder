import { forwardRef, useId } from "react";

const FieldShell = ({ id, label, error, hint, required, children }) => (
  <div>
    {label ? (
      <label htmlFor={id} className="label">
        {label}
        {required ? <span className="ml-0.5 text-rose-500">*</span> : null}
      </label>
    ) : null}
    {children}
    {error ? (
      <p id={`${id}-error`} className="error-text" role="alert">
        {error}
      </p>
    ) : hint ? (
      <p id={`${id}-hint`} className="help-text">
        {hint}
      </p>
    ) : null}
  </div>
);

const controlProps = (id, error, hint, required) => ({
  id,
  "aria-invalid": Boolean(error),
  "aria-describedby": error ? `${id}-error` : hint ? `${id}-hint` : undefined,
  required,
});

export const Input = forwardRef(function Input(
  { label, error, hint, required = false, id, className = "", ...props },
  ref,
) {
  const generatedId = useId();
  const inputId = id || generatedId;

  return (
    <FieldShell id={inputId} label={label} error={error} hint={hint} required={required}>
      <input
        ref={ref}
        className={`input ${error ? "input-error" : ""} ${className}`}
        {...controlProps(inputId, error, hint, required)}
        {...props}
      />
    </FieldShell>
  );
});

export const Textarea = forwardRef(function Textarea(
  { label, error, hint, required = false, id, className = "", rows = 4, ...props },
  ref,
) {
  const generatedId = useId();
  const inputId = id || generatedId;

  return (
    <FieldShell id={inputId} label={label} error={error} hint={hint} required={required}>
      <textarea
        ref={ref}
        rows={rows}
        className={`input resize-y ${error ? "input-error" : ""} ${className}`}
        {...controlProps(inputId, error, hint, required)}
        {...props}
      />
    </FieldShell>
  );
});

export const Select = forwardRef(function Select(
  { label, error, hint, required = false, id, className = "", children, ...props },
  ref,
) {
  const generatedId = useId();
  const inputId = id || generatedId;

  return (
    <FieldShell id={inputId} label={label} error={error} hint={hint} required={required}>
      <select
        ref={ref}
        className={`input ${error ? "input-error" : ""} ${className}`}
        {...controlProps(inputId, error, hint, required)}
        {...props}
      >
        {children}
      </select>
    </FieldShell>
  );
});
