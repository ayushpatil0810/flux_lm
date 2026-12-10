import { Skeleton, SkeletonText } from "@/components/base/skeleton/skeleton";

export function WorkspaceViewSkeleton() {
  return (
    <div
      aria-busy
      className="flex h-dvh w-full gap-3 overflow-hidden bg-background-full p-2 sm:p-3"
    >
      {/* Left Sources Tray Skeleton */}
      <div className="hidden w-[280px] shrink-0 flex-col gap-3 rounded-3xl bg-background-secondary-default p-3 md:flex">
        <div className="flex items-center justify-between px-1 pt-0.5">
          <div className="flex items-center gap-2">
            <Skeleton className="size-6 rounded-lg" />
            <Skeleton shape="text" className="h-4 w-12" />
          </div>
          <Skeleton className="size-7 rounded-lg" />
        </div>
        <Skeleton className="h-9 w-full rounded-xl" />
        <Skeleton className="h-10 w-full rounded-xl" />
        <Skeleton className="h-10 w-full rounded-xl" />
        <Skeleton className="h-10 w-full rounded-xl" />
      </div>

      {/* Center Chat Card Skeleton */}
      <div className="relative flex min-w-0 flex-1 flex-col justify-between rounded-3xl bg-background-secondary-default p-4 sm:p-6">
        <div className="flex items-center justify-between">
          <Skeleton shape="text" className="h-5 w-36" />
          <div className="flex items-center gap-1.5">
            <Skeleton className="size-7 rounded-lg" />
            <Skeleton className="size-7 rounded-lg" />
            <Skeleton shape="circle" className="size-8" />
          </div>
        </div>

        <div className="mx-auto flex w-full max-w-2xl flex-col items-center gap-4">
          <Skeleton shape="text" className="h-7 w-56" />
          <SkeletonText lines={2} className="max-w-md" />
          <div className="flex flex-wrap justify-center gap-2">
            <Skeleton className="h-9 w-36 rounded-full" />
            <Skeleton className="h-9 w-40 rounded-full" />
            <Skeleton className="h-9 w-32 rounded-full" />
          </div>
        </div>

        <div className="mx-auto w-full max-w-3xl">
          <Skeleton className="h-[52px] w-full rounded-full bg-background-primary-default" />
        </div>
      </div>

      {/* Right Artifacts Tray Skeleton */}
      <div className="hidden w-[300px] shrink-0 flex-col gap-3 rounded-3xl bg-background-secondary-default p-3 lg:flex">
        <div className="flex items-center justify-between px-1 pt-0.5">
          <Skeleton shape="text" className="h-4 w-16" />
          <Skeleton className="size-7 rounded-lg" />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Skeleton className="h-16 rounded-2xl" />
          <Skeleton className="h-16 rounded-2xl" />
          <Skeleton className="h-16 rounded-2xl" />
          <Skeleton className="h-16 rounded-2xl" />
        </div>
      </div>
    </div>
  );
}
