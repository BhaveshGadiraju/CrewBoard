import type { ComponentProps } from "react";
import Link from "next/link";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const button = cva(
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold whitespace-nowrap disabled:pointer-events-none disabled:opacity-50 motion-safe:transition-colors",
  {
    variants: {
      variant: {
        primary: "bg-primary text-primary-foreground hover:bg-primary/85",
        secondary: "border border-input/60 bg-card hover:bg-tint",
        ghost: "hover:bg-foreground/8",
        destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/85",
        bright: "bg-butter text-ink hover:bg-butter/85",
      },
    },
    defaultVariants: { variant: "primary" },
  },
);

export type ButtonVariant = VariantProps<typeof button>["variant"];
type ButtonProps = ComponentProps<"button"> & { variant?: ButtonVariant };

export function Button({ className, variant, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={cn(button({ variant }), className)} {...props} />;
}

export function ButtonLink({
  className,
  variant,
  ...props
}: ComponentProps<typeof Link> & { variant?: ButtonVariant }) {
  return <Link className={cn(button({ variant }), className)} {...props} />;
}
