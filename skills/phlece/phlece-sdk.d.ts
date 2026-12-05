export declare const VERSION: string;
export declare const CHAIN_ID: 5042;
export declare class PhleceError extends Error {
  status: number;
  body: unknown;
  /** True when the data source could not answer (HTTP 503). */
  readonly unavailable: boolean;
}
export interface PhleceOptions { site?: string; fetch?: typeof fetch; timeoutMs?: number }
export interface Coin {
  token: string; creator: string; hook: string; escrow: string; locker: string; positionId: string;
  name: string; ticker: string; block: number; txHash: string; timestamp: number; engine: string;
  [field: string]: unknown;
}
export interface CoinDetail extends Coin {
  quoteAsset: string; quoteSymbol: string; quoteDecimals: number; buyTaxBps: number; sellTaxBps: number;
  allocCreatorBps: number; allocBurnBps: number; allocHolderBps: number; allocLiquidityBps: number;
  poolId: string; priceUsd: number; marketCap: number; bondPct: number; bonded: boolean;
}
export interface Trade {
  isBuy: boolean; actor: string; usdcAmount: number; quoteSymbol: string; marketCap: number;
  tokenAmount: number; timestamp: number; txHash: string; block: number; [field: string]: unknown;
}
export interface TradeQuery { coin: string; side: 'buy' | 'sell'; amount: string; payWith?: string; slippageBps?: number }
export declare class Phlece {
  constructor(opts?: PhleceOptions);
  site: string;
  coins(): Promise<{ tokens: Coin[]; total: number }>;
  coin(address: string): Promise<CoinDetail>;
  trades(address: string): Promise<{ token: string; count: number; transactions: Trade[]; updatedAt: number }>;
  holders(address: string): Promise<{ token: string; count: number; holders: { address: string; balance: string }[]; updatedAt: number }>;
  passport(address: string): Promise<Record<string, unknown>>;
  activity(address: string): Promise<Record<string, unknown>>;
  orderFills(address: string): Promise<{ fills: Record<string, unknown>[] }>;
  stats(): Promise<Record<string, unknown>>;
  tape(): Promise<{ trades: Record<string, unknown>[] }>;
  agents(query?: { q?: string; limit?: number; offset?: number }): Promise<Record<string, unknown>>;
  health(): Promise<{ ok: boolean; ageMs: number; [field: string]: unknown }>;
  tools(): Promise<{ name: string; description: string; inputSchema: unknown }[]>;
  call(name: string, args?: Record<string, unknown>): Promise<any>;
  quote(q: TradeQuery): Promise<any>;
  prepareTrade(q: TradeQuery & { wallet: string }): Promise<any>;
  prepareClaim(q: { wallet: string; coin: string; kind: string }): Promise<any>;
  limitOrder(q: { action: 'list' | 'place' | 'cancel' | 'fill'; wallet?: string; coin?: string; maker?: string; fillableOnly?: boolean; side?: 'buy' | 'sell'; amount?: string; price?: string; marketCap?: string; tipPct?: number; days?: number; id?: number }): Promise<any>;
  prepareLaunch(q: Record<string, unknown>): Promise<any>;
  wallet(wallet: string, coins?: string[]): Promise<any>;
  transaction(tx: string): Promise<any>;
}
export default Phlece;
