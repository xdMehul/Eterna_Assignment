export type OrderSide = 'buy' | 'sell';

export enum OrderType {
  MARKET = 'market',
  // LIMIT = 'limit',
  // SNIPER = 'sniper',
}

export enum OrderStatus {
  PENDING = 'pending',
  ROUTING = 'routing',
  BUILDING = 'building',
  SUBMITTED = 'submitted',
  CONFIRMED = 'confirmed',
  FAILED = 'failed',
}

export enum DexVenue {
  RAYDIUM = 'raydium',
  METEORA = 'meteora',
}

export interface CreateOrderDto {
  tokenIn: string;
  tokenOut: string;
  amount: number;
  side: OrderSide;
  type: OrderType; // we’ll validate that it's MARKET for now
}

export interface Order extends CreateOrderDto {
  id: string;
  status: OrderStatus;
  chosenDex?: DexVenue;
  executedPrice?: number;
  txHash?: string;
  failureReason?: string | null;
  createdAt: Date;
  updatedAt: Date;
}