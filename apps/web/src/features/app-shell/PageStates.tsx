import { Button, Container, Heading, Skeleton, Text } from '@learnverse/ui';

export function PageLoadingState({ label = 'Loading…' }: { label?: string }) {
  return (
    <Container className="space-y-6 py-8">
      <div className="space-y-2">
        <Skeleton height={28} width={220} />
        <Skeleton height={16} width={320} />
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} height={160} className="rounded-2xl" />
        ))}
      </div>
      <Text size="sm" className="text-foreground-muted">
        {label}
      </Text>
    </Container>
  );
}

export function PageErrorState({
  title = 'Something went wrong',
  message = 'We could not load this page. Check your connection and try again.',
  onRetry,
}: {
  title?: string;
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <Container className="flex min-h-[50vh] flex-col items-center justify-center py-16 text-center">
      <Heading level={2}>{title}</Heading>
      <Text className="mt-2 max-w-md text-foreground-secondary">{message}</Text>
      {onRetry ? (
        <Button className="mt-6" onClick={onRetry}>
          Try again
        </Button>
      ) : null}
    </Container>
  );
}
