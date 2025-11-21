import { MockDexRouter } from '../src/dex/mockDexRouter';

describe('MockDexRouter', () => {
  it('returns both quotes and chooses one', async () => {
    const router = new MockDexRouter();
    const quote = await router.getBestQuote('SOL', 'USDC', 1);

    expect(['raydium', 'meteora']).toContain(quote.venue);
    expect(quote.price).toBeGreaterThan(0);
  });
});