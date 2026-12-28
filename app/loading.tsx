import { LoadingStatus, Skeleton } from "@/components/skeleton";

// The outline of app/page.tsx above the fold: masthead, 7/5 hero, schematic frame, spec strip.
export default function Loading() {
  return (
    <div data-route-skeleton>
      {/* Next sends this outline first and reveals the page with a script. Without scripts, CSS does it,
          from the theme layer because Tailwind's own [hidden] rule is !important in a later one. */}
      <noscript>
        <style>{'[data-route-skeleton]{display:none}@layer theme{div[hidden][id^="S:"]{display:block!important}}'}</style>
      </noscript>
      <LoadingStatus on>Loading Latch</LoadingStatus>
      <div className="border-b border-ink">
        <div className="mx-auto flex min-h-14 max-w-[1240px] items-center justify-between px-5 md:px-10">
          <Skeleton className="h-5 w-48" />
          <Skeleton className="h-3 w-80 max-lg:hidden" />
          <Skeleton className="h-3 w-16" />
        </div>
      </div>
      <div className="mx-auto max-w-[1240px] px-5 pt-10 md:px-10">
        <div className="grid gap-x-8 gap-y-14 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="space-y-3">
              {["w-[85%]", "w-[88%]", "w-full"].map((width) => <Skeleton key={width} className={`h-11 sm:h-14 ${width}`} />)}
            </div>
            <div className="mt-8 space-y-3">
              {["w-[94%]", "w-[90%]", "w-[92%]", "w-1/2"].map((width) => <Skeleton key={width} className={`h-3.5 ${width}`} />)}
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <Skeleton plate className="h-12 w-48" />
              <Skeleton className="h-12 w-60" />
            </div>
            <Skeleton plate className="mt-8 h-12 max-w-xl" />
          </div>
          <div className="lg:col-span-5">
            <Skeleton className="my-4 h-3 w-40" />
            <div className="board space-y-6 p-5">
              {[1, 2, 3, 4, 5].map((n) => <Skeleton key={n} className="h-12 w-3/4" />)}
              <div className="grid grid-cols-2 gap-3"><Skeleton className="h-24" /><Skeleton className="h-24" /></div>
            </div>
          </div>
        </div>
        <div className="mt-8 grid gap-4 border-t border-ink py-4 sm:grid-cols-5">
          {[1, 2, 3, 4, 5].map((n) => <div key={n} className="space-y-3"><Skeleton className="h-2.5 w-12" /><Skeleton className="h-3 w-32" /></div>)}
        </div>
      </div>
    </div>
  );
}
