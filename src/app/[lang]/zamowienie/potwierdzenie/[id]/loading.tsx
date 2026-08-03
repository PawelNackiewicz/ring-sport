import { Container } from "@/components/shared/container";
import { Skeleton } from "@/components/ui/skeleton";

export default function OrderConfirmationLoading() {
  return (
    <Container className="flex flex-col gap-8 py-14">
      <Skeleton className="size-14 rounded-full" />
      <Skeleton className="h-10 w-96 max-w-full" />
      <Skeleton className="h-4 w-full max-w-xl" />
      <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr] lg:items-start">
        <Skeleton className="h-80 rounded-xl" />
        <Skeleton className="h-80 rounded-xl" />
      </div>
    </Container>
  );
}
