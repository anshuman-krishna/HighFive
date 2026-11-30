import type { ReactNode } from "react";

type FieldProps = {
  id: string;
  label: string;
  hint?: ReactNode;
  error?: string | null;
  optional?: boolean;
  aside?: ReactNode;
  children: ReactNode;
  as?: "div" | "fieldset";
};

export function Field({ id, label, hint, error, optional, aside, children, as = "div" }: FieldProps) {
  const Wrapper = as;
  const LabelTag = as === "fieldset" ? "legend" : "label";
  return (
    <Wrapper className="flex min-w-0 flex-col gap-2">
      <div className="flex items-baseline justify-between gap-3">
        <LabelTag
          {...(as === "fieldset" ? {} : { htmlFor: id })}
          className="text-sm font-medium text-ink"
        >
          {label}
          {optional && <span className="ml-1.5 font-normal text-ink-faint">optional</span>}
        </LabelTag>
        {aside && <span className="text-xs tabular-nums text-ink-faint">{aside}</span>}
      </div>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-xs font-medium text-rose-600">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-xs leading-relaxed text-ink-faint">
          {hint}
        </p>
      ) : null}
    </Wrapper>
  );
}

export function describedBy(id: string, error?: string | null, hint?: unknown) {
  if (error) return `${id}-error`;
  if (hint) return `${id}-hint`;
  return undefined;
}
