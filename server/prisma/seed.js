import bcrypt from 'bcrypt';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';

dotenv.config();

const prisma = new PrismaClient();

function formatUtcOffsetDate(baseDate, offsetDays) {
  const d = new Date(
    Date.UTC(
      baseDate.getFullYear(),
      baseDate.getMonth(),
      baseDate.getDate() + offsetDays
    )
  );
  return d;
}

async function main() {
  console.log('Seeding demonstration data for Sweety - Blood Glucose Tracker...');

  const demoPasswordHash = await bcrypt.hash('Demo@12345', 12);

  const demoUser = await prisma.user.upsert({
    where: { email: 'demo@example.com' },
    update: {
      name: 'Demo User',
      password: demoPasswordHash,
    },
    create: {
      name: 'Demo User',
      email: 'demo@example.com',
      password: demoPasswordHash,
    },
  });

  const now = new Date();

  // Demonstration glucose readings (non-future dates, covering all 4 slots)
  const demoSchedule = [
    { offsetDays: 0, slot: 'Morning (fasting)', value: 98 },
    { offsetDays: 0, slot: 'After breakfast', value: 134 },
    { offsetDays: -1, slot: 'Morning (fasting)', value: 94 },
    { offsetDays: -1, slot: 'After breakfast', value: 129 },
    { offsetDays: -1, slot: 'After lunch', value: 142 },
    { offsetDays: -1, slot: 'After dinner', value: 126 },
    { offsetDays: -2, slot: 'Morning (fasting)', value: 102 },
    { offsetDays: -2, slot: 'After lunch', value: 148 },
    { offsetDays: -2, slot: 'After dinner', value: 131 },
    { offsetDays: -5, slot: 'Morning (fasting)', value: 96 },
    { offsetDays: -5, slot: 'After breakfast', value: 138 },
    { offsetDays: -32, slot: 'Morning (fasting)', value: 105 },
    { offsetDays: -32, slot: 'After lunch', value: 152 },
    { offsetDays: -35, slot: 'After breakfast', value: 140 },
    { offsetDays: -35, slot: 'After dinner', value: 128 },
  ];

  for (const item of demoSchedule) {
    const date = formatUtcOffsetDate(now, item.offsetDays);
    await prisma.glucoseReading.upsert({
      where: {
        userId_date_slot: {
          userId: demoUser.id,
          date,
          slot: item.slot,
        },
      },
      update: {},
      create: {
        userId: demoUser.id,
        date,
        slot: item.slot,
        value: item.value,
      },
    });
  }

  console.log(
    `Seeded Demo User (${demoUser.email}) with ${demoSchedule.length} demonstration glucose readings.`
  );
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
