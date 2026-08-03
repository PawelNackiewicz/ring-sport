import { Skeleton } from "@/components/ui/skeleton";

export default function AccountOrderLoading() {
  return (
    <div className="flex flex-col gap-8">
      <Skeleton className="h-8 w-72" />
      <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr] lg:items-start">
        <Skeleton className="h-96 rounded-xl" />
        <Skeleton className="h-96 rounded-xl" />
      </div>
    </div>
  );
}
