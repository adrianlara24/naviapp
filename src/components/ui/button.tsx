import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "~/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "gradient-primary text-primary-foreground shadow-ambient-sm hover:shadow-ambient hover:scale-[1.01] active:scale-[0.99]",
        destructive:
          "bg-destructive text-destructive-foreground shadow-ambient-sm hover:bg-destructive/90",
        outline:
          "bg-surface-container-lowest ghost-border hover:bg-surface-container-low text-foreground",
        secondary:
          "bg-secondary-container text-on-secondary-container hover:bg-secondary-container/80",
        ghost:
          "hover:bg-surface-container-low text-foreground",
        tertiary:
          "text-primary font-bold hover:text-primary-container bg-transparent",
        link:
          "text-primary underline-offset-4 hover:underline font-medium",
      },
      size: {
        default: "h-11 px-6 py-2 rounded-[1.5rem]",
        sm: "h-9 px-4 text-xs rounded-[1rem]",
        lg: "h-12 px-8 text-base rounded-[2rem]",
        xl: "h-14 px-10 text-lg rounded-[3rem]",
        icon: "h-10 w-10 rounded-full",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
