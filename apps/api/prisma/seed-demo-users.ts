import { config } from 'dotenv';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

config({ path: resolve(dirname(fileURLToPath(import.meta.url)), '../../../.env') });

const prisma = new PrismaClient();
const DEMO_PASSWORD = 'Demo1234!';

async function upsertUser(input: {
  email: string;
  displayName: string;
  username: string;
  role: 'student' | 'instructor' | 'admin' | 'super_admin';
  passwordHash: string;
}) {
  return prisma.user.upsert({
    where: { email: input.email },
    create: {
      email: input.email,
      emailVerified: true,
      displayName: input.displayName,
      username: input.username,
      role: input.role,
      passwordHash: input.passwordHash,
      isActive: true,
    },
    update: {
      passwordHash: input.passwordHash,
      role: input.role,
      isActive: true,
      emailVerified: true,
    },
  });
}

async function main() {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
  const users = await Promise.all([
    upsertUser({
      email: 'student@learnverse.app',
      displayName: 'Demo Student',
      username: 'demo_student',
      role: 'student',
      passwordHash,
    }),
    upsertUser({
      email: 'admin@learnverse.app',
      displayName: 'Demo Admin',
      username: 'demo_admin',
      role: 'admin',
      passwordHash,
    }),
    upsertUser({
      email: 'instructor@learnverse.app',
      displayName: 'Demo Instructor',
      username: 'demo_instructor',
      role: 'instructor',
      passwordHash,
    }),
  ]);

  for (const user of users) {
    await prisma.userProfile.upsert({
      where: { userId: user.id },
      create: { userId: user.id },
      update: {},
    });
    console.log(`✅ ${user.email} (${user.role})`);
  }
  console.log(`Password for all: ${DEMO_PASSWORD}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
