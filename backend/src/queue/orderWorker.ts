import { Worker, JobsOptions } from 'bullmq';
import { redis } from '../config/redis';
import { ORDER_QUEUE_NAME } from './orderQueue';
import { MockDexRouter } from '../dex/mockDexRouter';
import { publishStatus } from '../core/statusPublisher';
import { updateOrderStatus } from '../config/db';
import { OrderStatus, DexVenue } from '../core/types';

const dexRouter = new MockDexRouter();

export function startOrderWorker() {
  const worker = new Worker(
    ORDER_QUEUE_NAME,
    async (job) => {
      const { order } = job.data as { order: any }; // you can strongly type this

      const orderId = order.id;

      // 1. pending
      publishStatus(orderId, OrderStatus.PENDING);
      await updateOrderStatus(orderId, OrderStatus.PENDING, {});

      // 2. routing
      publishStatus(orderId, OrderStatus.ROUTING);
      const quote = await dexRouter.getBestQuote(order.tokenIn, order.tokenOut, order.amount);

      await updateOrderStatus(orderId, OrderStatus.ROUTING, {
        chosenDex: quote.venue,
      });

      // 3. building
      publishStatus(orderId, OrderStatus.BUILDING);

      // simulate tx building delay
      await new Promise((res) => setTimeout(res, 300));

      // 4. submitted
      publishStatus(orderId, OrderStatus.SUBMITTED);
      await updateOrderStatus(orderId, OrderStatus.SUBMITTED, {});

      // 5. confirmed (or failure)
      const result = await dexRouter.executeSwap(quote.venue as DexVenue, order, quote);

      publishStatus(orderId, OrderStatus.CONFIRMED, {
        txHash: result.txHash,
        executedPrice: result.executedPrice,
        dex: quote.venue,
      });

      await updateOrderStatus(orderId, OrderStatus.CONFIRMED, {
        chosenDex: quote.venue,
        txHash: result.txHash,
        executedPrice: result.executedPrice,
      });

      return result;
    },
    {
      connection: redis,
      concurrency: 10,
    },
  );

  worker.on('failed', async (job, err) => {
    if (!job) return;
    const { order } = job.data;
    const orderId = order.id;

    publishStatus(orderId, OrderStatus.FAILED, { error: err.message });
    await updateOrderStatus(orderId, OrderStatus.FAILED, {
      failureReason: err.message,
    });
  });

  return worker;
}