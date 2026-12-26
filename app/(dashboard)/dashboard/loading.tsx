import { Skeleton } from "@/components/base/skeleton/skeleton";

export default function DashboardLoading() {
  return (
    <div
      aria-busy="true"
      className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 pt-8 pb-12 sm:gap-8 sm:px-6 sm:pt-12 md:px-8 md:pt-14"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-2">
          <Skeleton shape="text" className="h-9 w-60 max-w-full sm:h-10" />
          <Skeleton shape="text" className="h-4 w-44" />
        </div>
        <div className="flex items-center gap-2.5">
          <Skeleton className="h-10 w-32 rounded-full" />
          <Skeleton className="h-10 w-36 rounded-full" />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (
          <div
            key={index}
            className="flex min-h-[184px] flex-col justify-between gap-5 rounded-3xl border border-border-button-default bg-background-primary-default p-5 shadow-card"
          >
            <div className="flex flex-col gap-4">
              <div className="flex items-start justify-between gap-3">
                <Skeleton className="size-11 shrink-0 rounded-2xl" />
                <Skeleton className="size-8 shrink-0 rounded-xl" />
              </div>

              <div className="flex flex-col gap-2">
                <Skeleton shape="text" className="h-5 w-2/3" />
                <Skeleton shape="text" className="h-3.5 w-full" />
                <Skeleton shape="text" className="h-3.5 w-3/4" />
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-separator-border pt-3.5">
              <Skeleton shape="text" className="h-3.5 w-24" />
              <Skeleton shape="text" className="h-3.5 w-14" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
