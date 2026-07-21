import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { ErrorState, Heading, Skeleton } from '@learnverse/ui';
import type { PlaygroundFile, PlaygroundMode } from '@learnverse/playground';
import { getPlaygroundShare } from '../api/playground-api';
import { PlaygroundIDE } from '../components/PlaygroundIDE';
import { getApiErrorMessage } from '../../../lib/api-client';

export function PlaygroundSharePage() {
  const { slug } = useParams<{ slug: string }>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<{
    title: string;
    mode: PlaygroundMode;
    files: PlaygroundFile[];
  } | null>(null);

  useEffect(() => {
    if (!slug) return;
    void (async () => {
      try {
        const share = await getPlaygroundShare(slug);
        setData({ title: share.title, mode: share.mode, files: share.files });
      } catch (err) {
        setError(getApiErrorMessage(err));
      } finally {
        setLoading(false);
      }
    })();
  }, [slug]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl space-y-4 p-8">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-[480px] w-full" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-7xl p-8">
        <ErrorState title="Share not found" description={error ?? 'This playground link is invalid or expired.'} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-4 md:p-8">
      <Heading level={1}>{data.title}</Heading>
      <PlaygroundIDE
        initialMode={data.mode}
        initialFiles={data.files}
        title={data.title}
        readOnly
      />
    </div>
  );
}
