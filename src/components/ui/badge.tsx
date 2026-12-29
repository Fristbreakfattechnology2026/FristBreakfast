import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/** Small pill label (shadcn style API, site colours). */
export const badgeVariants = cva(
  "inline-flex w-fit items-center gap-1.5 whitespace-nowrap rounded-full text-xs font-semibold transition-colors [&_svg]:size-3.5 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-teal-900 px-2.5 py-0.5 text-white",
        accent: "bg-sun-400 px-2.5 py-0.5 text-teal-950",
        secondary: "bg-teal-50 px-2.5 py-0.5 text-teal-800",
        outline: "bg-white px-2.5 py-0.5 text-teal-800 ring-1 ring-inset ring-line",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

export function Badge({ className, variant, ...props }: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
