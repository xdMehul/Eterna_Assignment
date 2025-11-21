import { FastifyInstance } from 'fastify';
import { SocketStream } from '@fastify/websocket';
import { registerListener } from '../core/statusPublisher';
import { URL } from 'url';

export async function wsRoutes(app: FastifyInstance) {
  // ❌ REMOVE THIS — already added in server.ts
  // app.register(fastifyWebsocket);

  app.get('/ws/orders', { websocket: true }, (connection: SocketStream, req) => {
    console.log('🌐 WebSocket handler ACTIVATED');

    const ws = connection.socket; // Guaranteed to exist now

    const fullUrl = new URL(req.url ?? '', `http://${req.headers.host}`);
    const orderId = fullUrl.searchParams.get('orderId');
    console.log('🆔 orderId:', orderId);

    if (!orderId) {
      ws.send(JSON.stringify({ error: 'orderId is required' }));
      ws.close();
      return;
    }

    registerListener(orderId, ws);
    ws.send(JSON.stringify({ status: 'connected', orderId }));
  });
}