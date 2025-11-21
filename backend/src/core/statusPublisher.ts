import { OrderStatus } from './types';

// We allow ANY WS type (native or Fastify)
type Listener = any;

// 👈 FIX: You must DECLARE this MAP!
const listeners = new Map<string, Set<Listener>>();

export function registerListener(orderId: string, ws: Listener) {
  if (!listeners.has(orderId)) {
    listeners.set(orderId, new Set());
  }
  listeners.get(orderId)?.add(ws);

  // Remove when socket closes
  ws.on?.('close', () => {
    const set = listeners.get(orderId);
    set?.delete(ws);
    if (set?.size === 0) listeners.delete(orderId);
  });
}

export function publishStatus(
  orderId: string,
  status: OrderStatus,
  payload: Record<string, unknown> = {}
) {
  const set = listeners.get(orderId);
  if (!set) return;

  const message = JSON.stringify({ orderId, status, ...payload });

  // Send to all live connections
  for (const ws of set) {
    try {
      if (ws.readyState === ws.OPEN || ws.readyState === 1) {
        ws.send?.(message);
      }
    } catch (err) {
      console.error('Failed to send WebSocket message:', err);
    }
  }
}