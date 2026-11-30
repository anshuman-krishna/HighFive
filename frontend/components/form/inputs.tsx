"use client";

import { forwardRef, useState, type InputHTMLAttributes, type TextareaHTMLAttributes } from "react";

const base =
  "w-full rounded-xl border bg-white px-3.5 text-[15px] text-ink placeholder:text-ink-faint/80 transition focus:outline-none focus-visible:ring-0";

function tone(invalid?: boolean) {
  return invalid
    ? "border-rose-400 focus:border-rose-500 focus:shadow-[0_0_0_3px_rgba(244,63,94,0.15)]"
    : "border-ink/15 hover:border-ink/30 focus:border-brand-500 focus:shadow-glow";
}

type TextInputProps = InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean };

export const TextInput = forwardRef<HTMLInputElement, TextInputProps>(function TextInput(
  { invalid, className = "", ...rest },
  ref,
) {
  return (
    <input
      ref={ref}
      aria-invalid={invalid || undefined}
      className={`${base} h-11 ${tone(invalid)} ${className}`}
      {...rest}
    />
  );
});

export const PasswordInput = forwardRef<HTMLInputElement, TextInputProps>(function PasswordInput(
  { invalid, className = "", ...rest },
  ref,
) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <input
        ref={ref}
        type={visible ? "text" : "password"}
        aria-invalid={invalid || undefined}
        className={`${base} h-11 pr-16 ${tone(invalid)} ${className}`}
        {...rest}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? "hide password" : "show password"}
        aria-pressed={visible}
        className="absolute inset-y-1.5 right-1.5 rounded-lg px-2.5 font-mono text-[11px] uppercase tracking-wider text-ink-faint transition hover:bg-surface-muted hover:text-ink"
      >
        {visible ? "hide" : "show"}
      </button>
    </div>
  );
});

type TextAreaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & { invalid?: boolean };

export function TextArea({ invalid, className = "", rows = 3, ...rest }: TextAreaProps) {
  return (
    <textarea
      rows={rows}
      aria-invalid={invalid || undefined}
      className={`${base} resize-none py-3 leading-relaxed ${tone(invalid)} ${className}`}
      {...rest}
    />
  );
}

type CheckboxProps = {
  id: string;
  checked: boolean;
  onChange: (next: boolean) => void;
  children: React.ReactNode;
  invalid?: boolean;
  describedBy?: string;
};

export function Checkbox({ id, checked, onChange, children, invalid, describedBy }: CheckboxProps) {
  return (
    <label htmlFor={id} className="group flex cursor-pointer items-start gap-3 text-sm text-ink-soft">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        className="peer sr-only"
      />
      <span
        aria-hidden
        className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md border transition peer-focus-visible:ring-2 peer-focus-visible:ring-brand-500 peer-focus-visible:ring-offset-2 ${
          checked
            ? "border-ink bg-ink text-white"
            : invalid
              ? "border-rose-400 bg-white"
              : "border-ink/25 bg-white group-hover:border-ink/50"
        }`}
      >
        {checked && (
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path d="M2.5 6.2 5 8.5 9.5 3.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </span>
      <span className="leading-relaxed">{children}</span>
    </label>
  );
}

type SwitchProps = {
  id: string;
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  detail?: string;
};

export function Switch({ id, checked, onChange, label, detail }: SwitchProps) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="min-w-0">
        <label htmlFor={id} className="text-sm font-medium text-ink">
          {label}
        </label>
        {detail && <p className="text-xs text-ink-faint">{detail}</p>}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-7 w-12 shrink-0 rounded-full border transition ${
          checked ? "border-ink bg-ink" : "border-ink/15 bg-surface-deep"
        }`}
      >
        <span
          className={`absolute top-0.5 h-[22px] w-[22px] rounded-full bg-white shadow-soft transition-transform duration-200 ${
            checked ? "translate-x-[22px]" : "translate-x-0.5"
          }`}
        />
      </button>
    </div>
  );
}
