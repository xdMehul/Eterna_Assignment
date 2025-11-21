import { buildServer } from './server';
import { startOrderWorker } from './queue/orderWorker';
async function start() {
  const app = await buildServer();

  // Start worker for BullMQ queue
  startOrderWorker();

  const port = Number(process.env.PORT) || 3000;
  const host = '0.0.0.0';

  try {
    await app.listen({ port, host });
    console.log(`🚀 Server running at http://${host}:${port}`);
  } catch (err) {
    console.error('❌ Error while starting server:', err);
    process.exit(1);
  }
}

start();