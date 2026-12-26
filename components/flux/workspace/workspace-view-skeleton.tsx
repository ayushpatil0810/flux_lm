import { Skeleton, SkeletonText } from "@/components/base/skeleton/skeleton";

export function WorkspaceViewSkeleton() {
  return (
    <div
      aria-busy
      className="flex h-dvh w-full flex-col overflow-hidden bg-background-full"
    >
      <div className="flex min-h-0 flex-1 gap-3 p-2 sm:p-3">
        {/* Left Sources Panel Skeleton */}
        <div className="hidden w-[260px] shrink-0 flex-col gap-3 rounded-3xl bg-background-secondary-default p-3 lg:flex">
          <div className="flex items-center justify-between gap-2">
            <Skeleton shape="text" className="ms-1 h-4 w-16" />
            <Skeleton className="size-7 rounded-lg" />
          </div>
          <Skeleton className="h-9 w-full rounded-full" />
          <Skeleton className="h-8.5 w-full rounded-xl" />
          <Skeleton className="h-8.5 w-full rounded-xl" />
          <Skeleton className="h-8.5 w-full rounded-xl" />
        </div>

        {/* Center Chat Card Skeleton */}
        <div className="relative flex min-w-0 flex-1 flex-col justify-between rounded-3xl bg-background-secondary-default p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Skeleton className="size-8 rounded-lg" />
              <Skeleton shape="text" className="h-4 w-36" />
            </div>
            <div className="flex items-center gap-1.5">
              <Skeleton className="hidden size-8 rounded-lg sm:block" />
              <Skeleton className="hidden size-8 rounded-lg sm:block" />
              <Skeleton className="hidden size-8 rounded-lg sm:block" />
              <Skeleton shape="circle" className="size-8" />
            </div>
          </div>

          <div className="mx-auto flex w-full max-w-xl flex-col items-center gap-4">
            <Skeleton shape="text" className="h-7 w-52" />
            <SkeletonText lines={1} className="max-w-sm" />
            <div className="flex flex-wrap justify-center gap-2">
              <Skeleton className="h-9 w-36 rounded-full" />
              <Skeleton className="h-9 w-36 rounded-full" />
              <Skeleton className="h-9 w-32 rounded-full" />
            </div>
          </div>

          <div className="mx-auto flex w-full max-w-3xl flex-col gap-2.5">
            <Skeleton className="h-[52px] w-full rounded-full bg-background-primary-default" />
            <div className="flex items-center justify-between px-1">
              <Skeleton shape="text" className="h-4 w-36" />
              <Skeleton shape="text" className="h-4 w-24" />
            </div>
          </div>
        </div>

        {/* Right Artifacts Panel Skeleton */}
        <div className="hidden w-[272px] shrink-0 flex-col gap-3 rounded-3xl bg-background-secondary-default p-3 lg:flex">
          <div className="flex items-center justify-between gap-2">
            <Skeleton shape="text" className="ms-1 h-4 w-16" />
            <Skeleton className="size-7 rounded-lg" />
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <Skeleton className="h-9 rounded-xl" />
            <Skeleton className="h-9 rounded-xl" />
            <Skeleton className="h-9 rounded-xl" />
            <Skeleton className="h-9 rounded-xl" />
            <Skeleton className="h-9 rounded-xl" />
            <Skeleton className="h-9 rounded-xl" />
          </div>
          <Skeleton shape="text" className="mx-2 h-3.5 w-14" />
          <Skeleton className="h-8.5 w-full rounded-xl" />
          <Skeleton className="h-8.5 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}
