import { cn } from "@/lib/utils";

export function CheckoutStatusIcon({
  variant,
}: {
  variant: "success" | "error" | "pending";
}) {
  const isSuccess = variant === "success";

  return (
    <div
      className={cn(
        "mx-auto flex h-11 w-11 items-center justify-center rounded-full",
        isSuccess
          ? "bg-[#1e7b4a] text-white"
          : variant === "pending"
            ? "bg-[#9a6700] text-white"
            : "bg-danger text-white"
      )}
      aria-hidden
    >
      {isSuccess ? (
        <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      ) : variant === "pending" ? (
        <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" stroke="currentColor" strokeWidth={2.5}>
          <circle cx="12" cy="12" r="8.5" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 7.5V12l3 2" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
        </svg>
      )}
    </div>
  );
}
