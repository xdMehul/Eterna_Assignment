import Fastify from 'fastify';
import cors from '@fastify/cors';
import websocket from '@fastify/websocket';  // MUST be here

import { orderRoutes } from './routes/orderRoutes';
import { wsRoutes } from './routes/wsRoutes';

export async function buildServer() {
  const app = Fastify({ logger: true });

  // Register CORS
  await app.register(cors, { origin: '*' });

  // Register WEBSOCKET PLUGIN ONE TIME ONLY ⚠️
  await app.register(websocket);

  // Register routes
  await app.register(orderRoutes);
  await app.register(wsRoutes);

  return app;
}