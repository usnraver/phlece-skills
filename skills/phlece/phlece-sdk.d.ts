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
  limitOrder(q: { action: 'list' | 'place' | 'cancel' | 'fill'; wallet?: string; coin?: string; maker?: string; fillableOnly?: boolean; side?: 'buy' | 'sell'; amount?: string; price?: string; marketCap?: string; tipPct?: number; days?: number; id?: number; /** cancel, fill: the order's book as `list` shows it. Coins launched with launch rules use 'rules'. Default 'standard'. */ book?: 'standard' | 'rules' }): Promise<any>;
  /** Pass `rules` (even `{}`) to launch with launch rules through the newer launch contract: no hookSalt is needed then. Rules are permanent. */
  prepareLaunch(q: Record<string, unknown> & { rules?: PhleceLaunchRules; holdersFirst?: PhleceHoldersFirst }): Promise<any>;
  /** A Phlece pool for an 18-decimal Arc coin Phlece did not launch. coinAmount and pairAmount set the opening price; the wallet earns 80% of every fee and its position is NOT locked. One Phlece pool per coin. */
  prepareOpenPool(q: { wallet: string; coin: string; coinAmount: string; pairAmount: string; buyTaxPct: number; sellTaxPct: number; pair?: string; payoutWallet?: string; rules?: { snipeStartPct?: number; snipeWindowSec?: number; stormMaxPct?: number; stormRate?: number; sameBlockGuard?: boolean } }): Promise<any>;
  wallet(wallet: string, coins?: string[]): Promise<any>;
  transaction(tx: string): Promise<any>;
}
export default Phlece;

/** Holders first (v3.1, Dec 9, 2026): for `minutes` after launch only wallets holding at least `minHeld` of `coin` can buy. Selling is never limited. Permanent. */
export interface PhleceHoldersFirst {
  /** The coin buyers must hold: an 0x address, or "PHLECE" (the default). Not the new coin itself. */
  coin?: string;
  /** How much of it, in whole coins (decimals allowed). */
  minHeld: string;
  /** How long it runs after launch, 0 to 43200 (30 days). Default 10. 0 keeps it for good. */
  minutes?: number;
}

/** Optional launch rules, fixed for good at launch. Leave a rule out to keep it off. */
export interface PhleceLaunchRules {
  /** Opening surcharge at second 0, 10 to 99 (percent). Default 99. */
  snipeStartPct?: number;
  /** Seconds until the opening surcharge reaches zero, 3 to 60. Default 3. */
  snipeWindowSec?: number;
  /** Most of the supply one wallet may hold while the cap runs, 0.5 to 5 (percent). */
  walletCapPct?: number;
  /** How long the wallet cap runs, 1 to 1440 minutes. */
  walletCapMinutes?: number;
  /** Melting sell fee: extra sell fee when a wallet buys, up to 15 (percent), melting to zero the longer it holds. Paused Dec 5 to 9, 2026; on again since. */
  exitStartPct?: number;
  /** Hours of holding until the melting sell fee reaches zero, 1 to 720. */
  exitMeltHours?: number;
  /** Price-jump fee ceiling, up to 10 (percent). */
  stormMaxPct?: number;
  /** Hundredths of a percent added per 1% the price moved in the block, 1 to 500. Default 100. */
  stormRate?: number;
  /** One wallet cannot buy and sell in the same block. */
  sameBlockGuard?: boolean;
  /** Days the creator's opening buy is locked, up to 365. */
  devLockDays?: number;
  /** Days over which it unlocks after the lock, up to 730. */
  vestDays?: number;
  /** Days after the lock before any unlocks; not longer than vestDays. */
  vestCliffDays?: number;
}
