import { Container } from "@/components/shared/container";
import { ProductGridSkeleton } from "@/components/shop/skeletons";
import { Skeleton } from "@/components/ui/skeleton";

export default function ProductLoading() {
  return (
    <Container className="flex flex-col gap-14 py-10 sm:py-14">
      <Skeleton className="h-4 w-64" />
      <div className="grid gap-10 lg:grid-cols-2">
        <Skeleton className="aspect-[4/3] w-full rounded-xl" />
        <div className="flex flex-col gap-4">
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-9 w-40" />
          <Skeleton className="h-11 w-56" />
        </div>
      </div>
      <ProductGridSkeleton count={4} />
    </Container>
  );
}
