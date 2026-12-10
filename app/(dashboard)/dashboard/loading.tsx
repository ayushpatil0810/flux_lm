import { Skeleton, SkeletonText } from "@/components/base/skeleton/skeleton";

export default function DashboardLoading() {
  return (
    <div
      aria-busy
      className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-2">
          <Skeleton shape="text" className="h-7 w-56" />
          <Skeleton shape="text" className="h-4 w-32" />
        </div>
        <Skeleton className="h-9 w-36 rounded-2lg" />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Skeleton className="h-9 w-full max-w-sm rounded-full" />
        <Skeleton className="h-9 w-40 rounded-full" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (
          <div
            key={index}
            className="flex flex-col justify-between gap-6 rounded-3xl border border-border-button-default bg-background-primary-default p-5 shadow-card"
          >
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <Skeleton className="size-10 rounded-2lg" />
                <Skeleton shape="circle" className="size-8" />
              </div>
              <div className="flex flex-col gap-2">
                <Skeleton shape="text" className="h-5 w-3/4" />
                <SkeletonText lines={2} lineClassName="h-3.5" />
              </div>
            </div>
            <div className="flex items-center justify-between">
              <Skeleton shape="text" className="h-3.5 w-24" />
              <Skeleton className="h-5 w-20 rounded-full" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
