import { CheckoutFooter } from "@/components/checkout/checkout-footer";
import { Skeleton } from "@/components/ui/skeleton";

/** Mirrors idle-state CheckoutExperience while merchant-link loads. */
export function CheckoutPageSkeleton() {
  return (
    <div
      className="checkout-root flex min-h-[100dvh] flex-col bg-white text-ink lg:grid lg:grid-cols-2"
      aria-busy
      aria-label="Loading checkout"
    >
      <div className="bg-surface px-5 py-5 sm:px-8 lg:flex lg:justify-end lg:px-16 lg:py-14">
        <div className="mx-auto flex w-full max-w-[400px] flex-col lg:mx-0">
          <div className="flex items-center gap-3">
            <Skeleton className="h-9 w-9 shrink-0 rounded-lg" />
            <Skeleton className="h-4 w-36" />
          </div>
          <Skeleton className="mt-11 hidden h-4 w-28 lg:block" />
          <Skeleton className="mt-5 h-9 w-44 lg:mt-3" />
          <div className="mt-auto hidden pt-12 lg:block">
            <CheckoutFooter inline />
          </div>
        </div>
      </div>
      <div className="flex flex-1 flex-col px-5 py-6 sm:px-8 lg:px-16 lg:py-14">
        <div className="mx-auto w-full max-w-[400px] flex-1 lg:mx-0">
          <Skeleton className="h-6 w-52 lg:mt-11" />
          {[0, 1, 2].map((i) => (
            <div key={i} className="mt-6">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="mt-2 h-12 w-full rounded-lg" />
            </div>
          ))}
          <Skeleton className="mt-8 h-12 w-full rounded-lg" />
        </div>
        <div className="mx-auto mt-10 flex w-full max-w-[400px] justify-center lg:hidden">
          <CheckoutFooter inline />
        </div>
      </div>
    </div>
  );
}
