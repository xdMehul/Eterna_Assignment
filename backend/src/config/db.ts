import { Pool } from 'pg';
import { Order, OrderStatus, DexVenue } from '../core/types';

const pool = new Pool({
  connectionString: "postgresql://neondb_owner:npg_aoWt1gG3sCDM@ep-lucky-recipe-a41kq3h3-pooler.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require",
});

export async function createOrder(partial: Omit<Order, 'id' | 'createdAt' | 'updatedAt' | 'status'> & { status?: OrderStatus }): Promise<Order> {
  const result = await pool.query<Order>(
    `INSERT INTO orders (id, token_in, token_out, amount, side, type, status)
     VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [partial.tokenIn, partial.tokenOut, partial.amount, partial.side, partial.type, partial.status ?? OrderStatus.PENDING],
  );
  return result.rows[0];
}

export async function updateOrderStatus(
  id: string,
  status: OrderStatus,
  fields: Partial<Pick<Order, 'chosenDex' | 'executedPrice' | 'txHash' | 'failureReason'>>,
): Promise<void> {
  await pool.query(
    `UPDATE orders
     SET status = $2,
         chosen_dex = COALESCE($3, chosen_dex),
         executed_price = COALESCE($4, executed_price),
         tx_hash = COALESCE($5, tx_hash),
         failure_reason = COALESCE($6, failure_reason),
         updated_at = now()
     WHERE id = $1`,
    [id, status, fields.chosenDex, fields.executedPrice, fields.txHash, fields.failureReason],
  );
}