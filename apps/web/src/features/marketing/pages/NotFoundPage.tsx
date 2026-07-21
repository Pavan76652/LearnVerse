import { Button, Container, Heading, Text } from '@learnverse/ui';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

export function NotFoundPage() {
  return (
    <Container className="flex min-h-[70vh] flex-col items-center justify-center py-16 text-center">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
        <p className="text-sm font-medium tracking-widest text-primary">404</p>
        <Heading level={1}>Page not found</Heading>
        <Text className="mx-auto max-w-md text-foreground-secondary">
          That route does not exist. Head back to your dashboard or browse the course catalog.
        </Text>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Button asChild>
            <Link to="/dashboard">Dashboard</Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/courses">Browse courses</Link>
          </Button>
          <Button asChild variant="ghost">
            <Link to="/">Home</Link>
          </Button>
        </div>
      </motion.div>
    </Container>
  );
}
