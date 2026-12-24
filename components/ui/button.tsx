import type { ComponentProps } from "react";
import Link from "next/link";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const button = cva(
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 font-bold whitespace-nowrap disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary:
          "press bg-action text-action-foreground [--ledge:color-mix(in_oklab,var(--action),black_35%)] hover:bg-action-hover",
        secondary:
          "press border-2 border-input bg-card hover:border-primary hover:bg-primary hover:text-primary-foreground",
        ghost:
          "bg-foreground/8 transition-colors duration-150 hover:bg-primary hover:text-primary-foreground active:bg-primary active:text-primary-foreground",
        destructive:
          "press bg-destructive text-destructive-foreground [--ledge:color-mix(in_oklab,var(--destructive),black_35%)]",
        paper: "press bg-cream text-ink hover:bg-ink hover:text-cream",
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
