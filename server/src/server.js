import app from './app.js';
import prisma from './config/db.js';
import { env } from './config/env.js';

const server = app.listen(env.port, () => {
  console.log(`Sweety API server running on http://localhost:${env.port}`);
});

async function shutdown(signal) {
  console.log(`Received ${signal}. Closing server gracefully...`);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
