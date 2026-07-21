import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  Badge,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Container,
  Heading,
  Skeleton,
  Text,
} from '@learnverse/ui';
import { Award, Copy, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import { getCertificates } from '../../learning-progress/api/progress-api';

function useCertificates() {
  return useQuery({
    queryKey: ['gamification', 'certificates'],
    queryFn: getCertificates,
  });
}

export function CertificatesPage() {
  const { data, isLoading } = useCertificates();
  const certificates = data ?? [];

  return (
    <Container className="space-y-8 py-8">
      <div>
        <Heading level={1}>Certificates</Heading>
        <Text className="mt-2 text-foreground-secondary">
          Verified credentials for courses you've completed.
        </Text>
      </div>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-48 rounded-lv" />
          ))}
        </div>
      ) : certificates.length === 0 ? (
        <Card className="border-border bg-surface">
          <CardContent className="flex flex-col items-center py-12 text-center">
            <Award className="mb-4 h-12 w-12 text-foreground-muted" />
            <Heading level={3} className="mb-2">
              No certificates yet
            </Heading>
            <Text className="max-w-md text-foreground-muted">
              Complete a course with certificate eligibility to earn your first credential.
            </Text>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {certificates.map((cert, index) => (
            <CertificateCard key={cert.id} cert={cert} index={index} />
          ))}
        </div>
      )}
    </Container>
  );
}

function CertificateCard({
  cert,
  index,
}: {
  cert: {
    id: string;
    title: string;
    courseTitle?: string;
    issuedAt: string;
    verificationCode: string;
  };
  index: number;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(cert.verificationCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.3 }}
    >
      <Card className="overflow-hidden border-border bg-surface">
        <div className="bg-gradient-to-br from-primary/20 via-primary/10 to-transparent px-6 py-4">
          <div className="flex items-center gap-2">
            <Award className="h-5 w-5 text-primary" />
            <Badge variant="success">Verified</Badge>
          </div>
        </div>
        <CardHeader>
          <CardTitle>{cert.title}</CardTitle>
          {cert.courseTitle ? (
            <Text size="sm" className="text-foreground-muted">
              {cert.courseTitle}
            </Text>
          ) : null}
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center gap-2 text-foreground-muted">
            <CheckCircle2 className="h-4 w-4 text-success" />
            <Text size="sm">
              Issued {new Date(cert.issuedAt).toLocaleDateString(undefined, {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </Text>
          </div>
          <div className="rounded-lv border border-border bg-background p-3">
            <Text size="sm" className="text-foreground-muted">
              Verification code
            </Text>
            <div className="mt-1 flex items-center justify-between gap-2">
              <code className="font-mono text-body-sm text-foreground">{cert.verificationCode}</code>
              <button
                type="button"
                onClick={() => void handleCopy()}
                className="rounded-lv p-1.5 text-foreground-muted hover:bg-muted hover:text-foreground"
                aria-label="Copy verification code"
              >
                {copied ? (
                  <CheckCircle2 className="h-4 w-4 text-success" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
