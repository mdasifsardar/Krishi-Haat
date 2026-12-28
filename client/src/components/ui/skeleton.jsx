import { cn } from "cn";

function Skeleton({ className, ...props }) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden="true"
      className={cn("animate-pulse rounded-md bg-[#E6EFE2]", className)}
      {...props}
    />
  );
}

export { Skeleton };
