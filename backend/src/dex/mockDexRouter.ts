import { DexVenue, Order } from '../core/types';

const basePrice = 10; // arbitrary base for mock

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function generateMockTxHash() {
  return '0x' + Math.random().toString(16).slice(2).padEnd(64, '0');
}

export interface DexQuote {
  price: number;
  fee: number;
  venue: DexVenue;
}

export class MockDexRouter {
  async getRaydiumQuote(tokenIn: string, tokenOut: string, amount: number): Promise<DexQuote> {
    await sleep(200 + Math.random() * 200);
    const price = basePrice * (0.98 + Math.random() * 0.04);
    return { price, fee: 0.003, venue: DexVenue.RAYDIUM };
  }

  async getMeteoraQuote(tokenIn: string, tokenOut: string, amount: number): Promise<DexQuote> {
    await sleep(200 + Math.random() * 200);
    const price = basePrice * (0.97 + Math.random() * 0.05);
    return { price, fee: 0.002, venue: DexVenue.METEORA };
  }

  async getBestQuote(tokenIn: string, tokenOut: string, amount: number): Promise<DexQuote> {
    const [raydium, meteora] = await Promise.all([
      this.getRaydiumQuote(tokenIn, tokenOut, amount),
      this.getMeteoraQuote(tokenIn, tokenOut, amount),
    ]);

    // lower price is better for buy, higher for sell — you can refine this.
    if (raydium.price <= meteora.price) {
      return raydium;
    }
    return meteora;
  }

  async executeSwap(dex: DexVenue, order: Order, quote: DexQuote) {
    await sleep(2000 + Math.random() * 1000);
    const slippage = 0.01 + Math.random() * 0.01; // 1–2%
    const executedPrice =
      order.side === 'buy'
        ? quote.price * (1 + slippage)
        : quote.price * (1 - slippage);

    return {
      txHash: generateMockTxHash(),
      executedPrice,
    };
  }
}