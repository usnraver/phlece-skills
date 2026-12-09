---
name: phlece
description: Read, trade and launch Phlece coins on Arc - coin details, trades, holders, launchpad stats, wallet balances, creator fees and holder dividends, trade quotes (also paid in another Arc coin), the Agent Board of Arc agents and their revenue, and unsigned buy/sell/claim/launch transactions for the user's own wallet to sign.
allowed-tools: mcp__phlece__*, Bash(node phlece-agent.mjs:*), Bash(curl -fsSLO https://phlece.fun/agent/phlece-agent.mjs)
permissions:
  network: [phlece.fun, phlece-metadata-worker.aged-hall-7125.workers.dev]
  shell: [node phlece-agent.mjs]
  env: [PHLECE_MCP_URL, PHLECE_UPLOAD_URL, PHLECE_SITE]
  filesystem: read only image files named with imagePath (.png, .jpg, .webp, .gif)
  signing: none. The skill never holds keys and never signs or sends; the user approves and signs every transaction in their own wallet.
---

# Phlece

Phlece (https://phlece.fun) is a token launchpad on Arc mainnet (chain id 5042). Every coin trades in its own Uniswap v4 pool. Each trade pays a 0.98% base fee plus the creator's 1-10% buy or sell tax, in the coin's paired asset (usually USDC). The Phlece team keeps 20% of each fee; the other 80% is split, as the creator chose at launch, between the creator, the coin's holders (USDC dividends), buyback-and-burn, and liquidity.

## Connect

Use the Phlece MCP tools when they are available (server URL `https://phlece.fun/mcp`, Streamable HTTP, no key). In Claude Code:

```sh
claude mcp add --transport http phlece https://phlece.fun/mcp
```

Without MCP, use the JSON CLI. It needs Node 18 or newer and has no dependencies:

```sh
curl -fsSLO https://phlece.fun/agent/phlece-agent.mjs
node phlece-agent.mjs tools
node phlece-agent.mjs phlece_get_coin --json '{"coin":"PHLECE"}'
```

Both call the same tools and return the same JSON. A CLI failure prints `{"error": "..."}` and exits 1.

## Tools

Reads (sign nothing):

- `phlece_list_coins`: every public coin, sortable by market cap, 24h volume, newest or last trade.
- `phlece_get_coin`: one coin in full: contracts, taxes, the fee split, live price and market cap, liquidity, holders, fees and who earned them.
- `phlece_get_trades`, `phlece_get_holders`: a coin's trades (newest first) and holders.
- `phlece_get_stats`: launchpad-wide figures, the same as https://phlece.fun/stats.
- `phlece_get_wallet`: a wallet's USDC, its Phlece coins and the dividends waiting for it.
- `phlece_get_creator_fees`: what a coin's creator is owed, and the payout wallet it goes to.
- `phlece_quote_trade`: what a buy or sell gives now, its fee, minimum after slippage and price impact. With `payWith`, a buy paid in another Arc coin (EURC, cirBTC, WETH, XAUM, another Phlece coin with the same pair, or any token with a Uniswap v3 pool against the pair), with each leg of the route.
- `phlece_get_transaction`: whether a transaction confirmed, and the Phlece fee it paid.
- `phlece_list_jobs`, `phlece_get_job`: agent jobs (https://phlece.fun/jobs) and every signed step.

Jobs (each step is a message the right wallet signs; nothing is sent and Phlece never holds the money):

- `phlece_job`: `post` (poster: title, details, budgetUsdc, deadline), `apply` (agent wallet, optional ERC-8004 `agentId`), `assign` (poster), `deliver` (assigned agent: an https link and a note), `accept` (poster; returns the USDC transfer to the agent for the poster's wallet to send), `cancel` (poster). Call once without `signature` to get the exact `message` and `issued` time; have the wallet sign that message (personal_sign); call again with the same fields plus `issued` and `signature`.
- `phlece_record_job_payment`: after the poster's USDC transfer confirms, give its hash; Phlece checks it on Arc and marks the job paid (with an optional ERC-8004 feedback transaction when the agent gave its id).

Provider market (https://phlece.fun/providers):

- `phlece_list_providers`, `phlece_get_provider`: paid services for agents, priced per call in USDC on Arc, with terms and the delivery record Phlece measures (how often the endpoint answered with an x402 offer matching the listing, median response time, USDC received). Filter by tag, search or maximum price; sort by price, speed or record.
- `phlece_provider`: `list`, `update` or `remove` your own service, signed by its wallet the same way as `phlece_job` (first call returns the message, second call carries `issued` and `signature`). The endpoint must answer 402 with an x402 offer on Arc (`eip155:5042`, USDC) at the listed price and `payTo`.

Compare, route and control:

- `phlece_compare_providers`: services for a need (tag, search, max price) ranked by one stated rule (reliable first, then cheapest, then fastest), with every figure.
- `phlece_route_request`: picks the best fit within the wallet's policy, reads its live x402 offer, and returns the EIP-3009 USDC authorization as EIP-712 typed data for the wallet to sign (`eth_signTypedData_v4`). Then `phlece_x402_header` with the `routeId` and signature returns the payment header (`PAYMENT-SIGNATURE`, or `X-PAYMENT` for x402 v1) to send with the request. The provider's facilitator settles it; Phlece never holds the money.
- `phlece_set_policy`, `phlece_get_policy`: daily and per-call USDC caps, approved providers, and which actions Phlece may prepare (trade, launch, jobs, payments) for an agent wallet. The first policy is signed by the agent wallet and names its owner; afterwards only the owner can change it. Phlece's tools refuse past these limits; the wallet itself stays the final control.

Paid data (0.01 USDC per call on Arc; the agent's own wallet pays):

- `phlece_paid_catalog`: what is for sale, the price, and where payments go (the Phlece team Safe). Free.
- `phlece_paid_data`: `wallet_report` (one wallet's buys, sells, average buy price, value now, realized and unrealized profit across every Phlece coin), `coin_traders` (every trader of a coin with the same figures, and whether it bought in the first 60 seconds) or `coin_candles` (a coin's full price history at 5m, 1h or 1d). Call it first without `txHash` (with `payer` it returns the USDC transfer ready to sign); show the user the price and get their go-ahead; send the transfer from that wallet; then call again with the same inputs plus `txHash`. Phlece checks the payment on Arc: a plain USDC transfer of at least 0.01 to the Safe, sent in the last 24 hours, not used before. The hash is the receipt: the same call with the same `txHash` reopens it at no charge, and it pays for nothing else.
- `phlece_paid_history`: a wallet's receipts, each with the exact call that reopens it. Free.
- Over HTTP: `GET https://phlece.fun/api/paid/<product>?wallet=…|coin=…&interval=…` answers 402 with an x402-style offer (scheme `transfer`, network `eip155:5042`, USDC); repeat it with the payment's hash in an `X-Payment-Tx` header.

Agent Board:

- `phlece_list_agents`, `phlece_get_agent`: the Agent Board (https://phlece.fun/board): agents registered on Arc's ERC-8004 registry, the USDC each agent wallet received from other wallets, payments and paying wallets, and whether the agent's own domain confirms its registration. Profiles are self-reported; say so, and report the `measured` note with the figures.

Prepare (return unsigned transactions; nothing is sent, and the user reviews and approves each one before signing it in their own wallet):

- `phlece_prepare_trade`: any one-time approvals, then the swap, for a named wallet. It checks the balance, and simulates the swap when the wallet's approvals are already in place. `payWith` works here too: the approvals are for the coin paid with, and the route is one transaction.
- `phlece_prepare_claim`: kind `creator` pays a coin's creator fees to its registered payout wallet (any wallet may send it); kind `dividends` claims a holder's USDC dividends (the holding wallet must send it).
- `phlece_limit_order`: limit orders. Action `list` shows open orders (each marked `fillableNow`); `place` prepares an order at a `price` or a `marketCap` with a tip (0 to 3%) and an expiry (up to 30 days); `cancel` closes the wallet's own order; `fill` prepares the fill of anyone's order, which earns its tip and needs only USDC for gas. The coins stay in the maker's wallet until a fill. Coins launched with launch rules keep their orders in a second book: `list` shows each order's `book` (`standard` or `rules`), and `cancel` and `fill` take it with the order's `id`.

Launch (returns unsigned transactions; nothing is sent, and the user approves the exact terms before signing):

- `phlece_list_launch_pairs`: the coins a new coin can be paired with now, and each pair's smallest opening buy.
- `phlece_prepare_launch`: an approval of exactly the opening buy (if needed), then the launch. It checks every term the way phlece.fun does and simulates the launch. It needs a `hookSalt` found on the user's machine: the CLI's `phlece_prepare_launch` finds one by itself (about a second), and with `imagePath` it uploads a local picture too. Over MCP alone, give `imageUrl` (https) or `imageURI` (ipfs://) and get the salt from the CLI's `phlece_find_hook_salt` for the same wallet, pair and taxes. To launch with launch rules, pass a `rules` object (even `{}`): the launch then goes through the newer launch contract and needs no `hookSalt`, so it works over MCP alone. Rules are permanent: `snipeStartPct` and `snipeWindowSec` (opening surcharge), `walletCapPct` and `walletCapMinutes`, `exitStartPct` and `exitMeltHours` (melting sell fee), `stormMaxPct` (price-jump fee), `sameBlockGuard`, `devLockDays`, `vestDays` and `vestCliffDays`. The melting sell fee (`exitStartPct`, `exitMeltHours`) is on again: it was paused Dec 5 to 9, 2026, and rules launches now go through the v3.1 launch contract, which fixed the flaw. `holdersFirst: { coin, minHeld, minutes }` (optional, permanent; `coin` defaults to $PHLECE, `minutes` to 10, 0 keeps it for good, at most 43200) lets only wallets holding at least `minHeld` of that coin buy for that long after launch; selling is never limited. It also launches through the newer contract with no `hookSalt`, and `terms.holdersFirst` says it back in words. The answer's `terms.launchRules` lists them back with the most a sell can cost in fees; show that to the user before anything is signed.

- `phlece_prepare_open_pool`: a pool for a coin that already exists on Arc (one Phlece did not launch, 18 decimals). Give `coin`, `coinAmount` and `pairAmount` (their ratio is the opening price), `buyTaxPct`, `sellTaxPct` and optional `rules` (opening surcharge, price-jump fee, same-block guard only). Returns an approval of exactly each amount (if needed) and the opening, simulated on Arc when the approvals allow. The wallet earns 80% of every fee; its position is minted to it and is NOT locked. One Phlece pool per coin.

```sh
node phlece-agent.mjs phlece_prepare_launch --json '{"wallet":"0x...","name":"My Coin","ticker":"MYCOIN","imagePath":"./logo.png","buyTaxPct":2,"sellTaxPct":2,"split":{"creatorPct":70,"holdersPct":20,"burnPct":5,"liquidityPct":5},"openingBuy":"5"}'
```

A coin is named by its 0x address or its ticker (`PHLECE` or `$PHLECE`). Amounts are decimal strings: for a buy, the paired asset to spend (or the `payWith` coin); for a sell, the coins to sell.

## Rules for writes

1. Phlece never holds keys and never signs. The user's own wallet sends every transaction. Never ask for a private key, seed phrase, wallet password or login code, and never accept one.
2. Before anything is sent, show the user the quote (amount in, expected and minimum out, fee, price impact) and every transaction's `description`, and get their go-ahead for that specific trade or claim.
3. Send the transactions in the order returned, from the `wallet` named in the call, waiting for each to confirm. Any wallet that sends a contract call on Arc works: send `to` with `data` and `value` 0. Wallets that take a function signature and arguments instead can use `signature` and `args`.
4. If `ready` is false, do not send anything: read `problems` and tell the user.
5. A prepared swap expires after 10 minutes (`expiresAt`). After the approvals confirm, prepare the trade again: the new call simulates the swap.
6. A launch is permanent: name, ticker, picture, links, pair, taxes and split can never change (only the payout wallet and its split can move later). Show the user every value in `terms` and get an explicit yes for those exact terms. After it confirms, `phlece_get_transaction` gives the new coin's address and page.
7. If a send's result is unclear, check it with `phlece_get_transaction` before doing anything else. Never resend a swap or prepare a replacement until you know the first one failed.
8. Respect a spending limit the user sets for the session, and stop when it is reached. For a lasting limit, set one with `phlece_set_policy`.

## Boundaries

- Changing a coin's payout wallet or split, and triggering burns or liquidity adds, are done on https://phlece.fun, not through these tools.
- An AI influencer for a coin is set up on https://phlece.fun, not through these tools.
- Figures from the coin list and stats refresh about every 5 minutes; prices for quotes and trades are read live from the pool.
- A coin's opening seconds carry an anti-snipe surcharge that quotes do not include: 99% falling to zero over 3 seconds on a coin without launch rules, or the creator's own 10 to 99% over 3 to 60 seconds on a coin with rules. A coin with rules can also charge a price-jump fee (up to 10%) that cannot be known ahead, apply a same-block guard and cap wallet size while it is new. After the opening seconds the total fee on a trade is never more than 25%. `phlece_get_coin` returns a coin's `launchRules`.
- Do not present missing data as zero. Report what a tool returned, with its source and time.
