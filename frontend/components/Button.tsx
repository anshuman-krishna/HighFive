import type { ComponentPropsWithoutRef, ElementType, ReactNode } from "react";

type Variant = "primary" | "ghost" | "soft" | "outline" | "accent" | "dark" | "mint";
type Size = "sm" | "md" | "lg";

type ButtonOwnProps = {
  variant?: Variant;
  size?: Size;
  children: ReactNode;
  className?: string;
};

type ButtonProps<T extends ElementType> = ButtonOwnProps & {
  as?: T;
} & Omit<ComponentPropsWithoutRef<T>, keyof ButtonOwnProps | "as">;

// the look lives in toybox.css (.hf-key*): jelly keys with an edge that press down
const variantClasses: Record<Variant, string> = {
  primary: "hf-key hf-key-coral",
  accent: "hf-key hf-key-sun",
  dark: "hf-key hf-key-ink",
  ghost: "hf-key hf-key-cream",
  soft: "hf-key hf-key-soft",
  mint: "hf-key hf-key-mint",
  outline:
    "rounded-2xl border-2 border-ink/80 bg-transparent text-ink transition hover:bg-ink hover:text-white disabled:opacity-50",
};

const sizeClasses: Record<Size, string> = {
  sm: "h-9 px-4 text-sm",
  md: "h-11 px-5 text-sm",
  lg: "h-14 px-7 text-base",
};

const base =
  "group relative inline-flex select-none items-center justify-center gap-2 font-semibold disabled:cursor-not-allowed";

export function Button<T extends ElementType = "button">(props: ButtonProps<T>) {
  const { as, variant = "primary", size = "md", className = "", children, ...rest } = props;
  const Component = (as ?? "button") as ElementType;
  const classes = `${base} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`.trim();

  return (
    <Component className={classes} {...rest}>
      {children}
    </Component>
  );
}
