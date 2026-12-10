import { Skeleton, SkeletonText } from "@/components/base/skeleton/skeleton";

export function WorkspaceViewSkeleton() {
  return (
    <div
      aria-busy
      className="flex h-dvh w-full flex-col overflow-hidden bg-background-full"
    >
      {/* Topbar Skeleton */}
      <header className="flex h-14 shrink-0 items-center justify-between gap-3 px-3 sm:px-4">
        <div className="flex items-center gap-2.5">
          <Skeleton className="size-8 rounded-lg" />
          <Skeleton className="size-5 rounded-md" />
          <Skeleton shape="text" className="h-4 w-32 sm:w-44" />
        </div>
        <div className="flex items-center gap-2">
          <Skeleton className="hidden size-8 rounded-lg md:block" />
          <Skeleton className="hidden size-8 rounded-lg md:block" />
          <Skeleton className="size-8 rounded-lg" />
          <Skeleton className="h-7 w-14 rounded-full" />
          <Skeleton shape="circle" className="size-8" />
        </div>
      </header>

      {/* Three-column body skeleton */}
      <div className="flex min-h-0 flex-1 gap-2.5 px-0 pb-0 md:px-3 md:pb-3">
        {/* Left Sources Panel */}
        <div className="hidden w-[280px] shrink-0 flex-col gap-3 rounded-3xl border border-border-button-default bg-background-primary-default p-4 shadow-card md:flex">
          <div className="flex items-center justify-between">
            <Skeleton shape="text" className="h-5 w-20" />
            <Skeleton className="size-7 rounded-lg" />
          </div>
          <Skeleton className="h-9 w-full rounded-2lg" />
          <Skeleton className="h-11 w-full rounded-xl" />
          <Skeleton className="h-11 w-full rounded-xl" />
          <Skeleton className="h-11 w-full rounded-xl" />
        </div>

        {/* Center Chat Stage */}
        <div className="flex min-w-0 flex-1 flex-col justify-between bg-background-primary-default p-4 sm:p-6 md:rounded-3xl md:border md:border-border-button-default md:shadow-card">
          <Skeleton shape="text" className="h-5 w-16" />
          <div className="mx-auto flex w-full max-w-2xl flex-col gap-4">
            <Skeleton shape="text" className="mx-auto h-7 w-56" />
            <SkeletonText lines={3} className="mx-auto max-w-md" />
          </div>
          <Skeleton className="mx-auto h-20 w-full max-w-3xl rounded-2xl" />
        </div>
      </div>
    </div>
  );
}
