import { Skeleton, SkeletonText } from "@/components/base/skeleton/skeleton";

export function WorkspaceViewSkeleton() {
  return (
    <div
      aria-busy
      className="flex h-dvh w-full flex-col overflow-hidden bg-background-full"
    >
      {/* Split-Edge Pill Navbar Skeleton */}
      <header className="flex w-full shrink-0 items-center justify-between gap-4 pt-3 pb-2 sm:pt-4">
        <div className="flex h-11 items-center gap-2 rounded-e-full border border-s-0 border-border-button-default bg-background-primary-default ps-3 pe-5 sm:h-12">
          <Skeleton shape="circle" className="size-7" />
          <Skeleton className="size-6 rounded-md" />
          <Skeleton shape="text" className="h-4 w-10" />
        </div>
        <Skeleton className="h-10 w-44 rounded-full sm:h-11 sm:w-64" />
        <div className="flex h-11 items-center gap-2 rounded-s-full border border-e-0 border-border-button-default bg-background-primary-default ps-4 pe-4 sm:h-12">
          <Skeleton shape="circle" className="size-7" />
          <Skeleton shape="circle" className="size-7" />
          <Skeleton shape="circle" className="size-7" />
          <Skeleton shape="circle" className="size-8" />
        </div>
      </header>

      <div className="flex min-h-0 flex-1 gap-3 px-2 pt-1 pb-2 sm:px-3 sm:pb-3">
        {/* Left Sources Rail Skeleton */}
        <div className="hidden w-[260px] shrink-0 flex-col gap-3 rounded-3xl border border-border-button-white bg-background-secondary-default p-3 shadow-sidebar md:flex">
          <div className="flex items-center justify-between gap-2">
            <Skeleton className="h-9 flex-1 rounded-xl" />
            <Skeleton className="size-7 rounded-md" />
          </div>
          <Skeleton shape="text" className="mx-2 h-3.5 w-14" />
          <Skeleton className="h-8.5 w-full rounded-xl" />
          <Skeleton className="h-8.5 w-full rounded-xl" />
          <Skeleton className="h-8.5 w-full rounded-xl" />
        </div>

        {/* Center Chat Card Skeleton */}
        <div className="relative flex min-w-0 flex-1 flex-col justify-between rounded-3xl bg-background-secondary-default p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <Skeleton shape="text" className="h-4 w-12" />
            <Skeleton className="size-7 rounded-md" />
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

        {/* Right Artifacts Rail Skeleton */}
        <div className="hidden w-[272px] shrink-0 flex-col gap-3 rounded-3xl bg-background-secondary-default p-3 md:flex">
          <div className="flex items-center justify-between gap-2">
            <Skeleton className="h-9 flex-1 rounded-xl" />
            <Skeleton className="size-7 rounded-md" />
          </div>
          <div className="grid grid-cols-2 gap-1">
            <Skeleton className="h-8 rounded-xl" />
            <Skeleton className="h-8 rounded-xl" />
            <Skeleton className="h-8 rounded-xl" />
            <Skeleton className="h-8 rounded-xl" />
          </div>
          <Skeleton shape="text" className="mx-2 h-3.5 w-16" />
          <Skeleton className="h-8.5 w-full rounded-xl" />
          <Skeleton className="h-8.5 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}
