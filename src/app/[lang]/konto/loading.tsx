import { Container } from "@/components/shared/container";
import { Skeleton } from "@/components/ui/skeleton";

export default function AccountLoading() {
  return (
    <Container className="flex flex-col gap-6 py-12">
      <Skeleton className="h-9 w-64" />
      <Skeleton className="h-4 w-48" />
      <Skeleton className="h-64 max-w-2xl rounded-xl" />
    </Container>
  );
}
