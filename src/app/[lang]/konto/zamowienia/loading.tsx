import { Skeleton } from "@/components/ui/skeleton";

export default function AccountOrdersLoading() {
  return (
    <div className="flex flex-col gap-4">
      <Skeleton className="h-4 w-32" />
      <div className="flex flex-col divide-y divide-border overflow-hidden rounded-xl border border-border">
        {Array.from({ length: 3 }, (_, index) => (
          <div key={index} className="flex items-center gap-6 p-4">
            <Skeleton className="h-10 w-40" />
            <Skeleton className="h-6 w-24" />
            <Skeleton className="ml-auto h-7 w-28" />
          </div>
        ))}
      </div>
    </div>
  );
}
