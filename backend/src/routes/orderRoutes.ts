import { FastifyInstance } from 'fastify';
import { createOrder } from '../config/db';
import { CreateOrderDto, OrderStatus, OrderType } from '../core/types';
import { orderQueue } from '../queue/orderQueue';

export async function orderRoutes(app: FastifyInstance) {
  app.post<{
    Body: CreateOrderDto;
  }>('/api/orders/execute', async (request, reply) => {
    const body = request.body;

    if (body.type !== OrderType.MARKET) {
      return reply.status(400).send({ error: 'Only market orders are supported in this version.' });
    }

    if (body.amount <= 0) {
      return reply.status(400).send({ error: 'Amount must be > 0' });
    }

    const order = await createOrder({
      ...body,
      status: OrderStatus.PENDING,
    } as any);

    await orderQueue.add('execute-order', { order }, {
      attempts: 3,
      backoff: { type: 'exponential', delay: 1000 },
    });

    return reply.status(201).send({ orderId: order.id });
  });
}