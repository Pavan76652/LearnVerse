import { Button, Text, cn } from '@learnverse/ui';
import { Award, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';

export interface ProfileCertificatesPlaceholderProps {
  earnedCount?: number;
  className?: string;
}

/** Certificates slot — placeholder until credentials are issued. */
export function ProfileCertificatesPlaceholder({
  earnedCount = 0,
  className,
}: ProfileCertificatesPlaceholderProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.section
      initial={reduceMotion ? false : { opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.35 }}
      className={cn(
        'relative overflow-hidden rounded-3xl border border-dashed border-border/70 bg-gradient-to-br from-indigo-500/8 via-surface/80 to-violet-500/8 p-6 shadow-sm backdrop-blur-xl',
        className,
      )}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-300">
            <Award className="h-6 w-6" aria-hidden />
          </span>
          <div>
            <Text className="font-semibold">Certificates</Text>
            <Text size="sm" className="mt-1 max-w-md text-foreground-muted">
              {earnedCount > 0
                ? `You have ${earnedCount} certificate${earnedCount === 1 ? '' : 's'}. Full gallery coming soon on this profile.`
                : 'Verified course credentials will appear here. Complete an eligible course to earn your first certificate.'}
            </Text>
            <span className="mt-2 inline-flex items-center gap-1 rounded-full border border-border/60 bg-background/50 px-2.5 py-1 text-caption font-medium text-foreground-muted">
              <Lock className="h-3 w-3" aria-hidden /> Placeholder showcase
            </span>
          </div>
        </div>
        <Button asChild variant="outline" size="sm">
          <Link to="/certificates">Open certificates</Link>
        </Button>
      </div>
    </motion.section>
  );
}
