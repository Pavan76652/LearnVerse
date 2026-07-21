import type { JwtPayload } from '@learnverse/types';

declare global {
  namespace Express {
    interface Request {
      requestId: string;
      user?: JwtPayload;
    }
  }
}

export {};
