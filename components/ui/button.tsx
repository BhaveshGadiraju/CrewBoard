import type { ComponentProps } from "react";
import Link from "next/link";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const button = cva(
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 font-bold whitespace-nowrap disabled:pointer-events-none disabled:opacity-50 motion-safe:transition-[background-color,scale,translate] motion-safe:duration-200 motion-safe:ease-spring motion-safe:active:scale-94 motion-safe:active:duration-75",
  {
    variants: {
      variant: {
        primary:
          "bg-action text-action-foreground hover:bg-action/85 motion-safe:hover:-translate-y-0.5",
        secondary: "border border-input/60 bg-card hover:bg-tint",
        ghost: "hover:bg-foreground/10",
        destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/85",
        paper: "bg-cream text-ink hover:bg-cream/85 motion-safe:hover:-translate-y-0.5",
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
