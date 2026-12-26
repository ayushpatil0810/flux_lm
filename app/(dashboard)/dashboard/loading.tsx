import { Skeleton } from "@/components/base/skeleton/skeleton";

export default function DashboardLoading() {
  return (
    <div
      aria-busy="true"
      className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 pt-8 pb-8 sm:gap-8 sm:px-6 sm:pt-12 md:px-8 md:pt-16"
    >
      <div className="flex flex-col gap-2">
        <Skeleton shape="text" className="h-10 w-64 max-w-full" />
        <Skeleton shape="text" className="h-5 w-28" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
        {Array.from({ length: 3 }, (_, index) => (
          <Skeleton
            key={index}
            className="min-h-44 rounded-2xl border border-border-button-default sm:min-h-48"
          />
        ))}
      </div>
    </div>
  );
}
