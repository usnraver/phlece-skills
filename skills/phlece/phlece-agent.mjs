#!/usr/bin/env node

// agent-cli/phlece-agent.src.mjs
import { readFileSync } from "node:fs";
import { basename } from "node:path";

// node_modules/@noble/hashes/esm/_u64.js
var U32_MASK64 = /* @__PURE__ */ BigInt(4294967295), _32n = /* @__PURE__ */ BigInt(32);
function fromBig(n, le = !1) {
  return le ? { h: Number(n & U32_MASK64), l: Number(n >> _32n & U32_MASK64) } : { h: Number(n >> _32n & U32_MASK64) | 0, l: Number(n & U32_MASK64) | 0 };
}
function split(lst, le = !1) {
  let len = lst.length, Ah = new Uint32Array(len), Al = new Uint32Array(len);
  for (let i = 0; i < len; i++) {
    let { h, l } = fromBig(lst[i], le);
    [Ah[i], Al[i]] = [h, l];
  }
  return [Ah, Al];
}
var rotlSH = (h, l, s) => h << s | l >>> 32 - s, rotlSL = (h, l, s) => l << s | h >>> 32 - s, rotlBH = (h, l, s) => l << s - 32 | h >>> 64 - s, rotlBL = (h, l, s) => h << s - 32 | l >>> 64 - s;

// node_modules/@noble/hashes/esm/utils.js
function isBytes(a) {
  return a instanceof Uint8Array || ArrayBuffer.isView(a) && a.constructor.name === "Uint8Array";
}
function anumber(n) {
  if (!Number.isSafeInteger(n) || n < 0)
    throw new Error("positive integer expected, got " + n);
}
function abytes(b, ...lengths) {
  if (!isBytes(b))
    throw new Error("Uint8Array expected");
  if (lengths.length > 0 && !lengths.includes(b.length))
    throw new Error("Uint8Array expected of length " + lengths + ", got length=" + b.length);
}
function aexists(instance, checkFinished = !0) {
  if (instance.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (checkFinished && instance.finished)
    throw new Error("Hash#digest() has already been called");
}
function aoutput(out2, instance) {
  abytes(out2);
  let min = instance.outputLen;
  if (out2.length < min)
    throw new Error("digestInto() expects output buffer of length at least " + min);
}
function u32(arr) {
  return new Uint32Array(arr.buffer, arr.byteOffset, Math.floor(arr.byteLength / 4));
}
function clean(...arrays) {
  for (let i = 0; i < arrays.length; i++)
    arrays[i].fill(0);
}
var isLE = new Uint8Array(new Uint32Array([287454020]).buffer)[0] === 68;
function byteSwap(word2) {
  return word2 << 24 & 4278190080 | word2 << 8 & 16711680 | word2 >>> 8 & 65280 | word2 >>> 24 & 255;
}
function byteSwap32(arr) {
  for (let i = 0; i < arr.length; i++)
    arr[i] = byteSwap(arr[i]);
  return arr;
}
var swap32IfBE = isLE ? (u) => u : byteSwap32, hasHexBuiltin = /* @ts-ignore */ typeof Uint8Array.from([]).toHex == "function" && typeof Uint8Array.fromHex == "function", hexes = /* @__PURE__ */ Array.from({ length: 256 }, (_, i) => i.toString(16).padStart(2, "0"));
function bytesToHex(bytes) {
  if (abytes(bytes), hasHexBuiltin)
    return bytes.toHex();
  let hex = "";
  for (let i = 0; i < bytes.length; i++)
    hex += hexes[bytes[i]];
  return hex;
}
var asciis = { _0: 48, _9: 57, A: 65, F: 70, a: 97, f: 102 };
function asciiToBase16(ch) {
  if (ch >= asciis._0 && ch <= asciis._9)
    return ch - asciis._0;
  if (ch >= asciis.A && ch <= asciis.F)
    return ch - (asciis.A - 10);
  if (ch >= asciis.a && ch <= asciis.f)
    return ch - (asciis.a - 10);
}
function hexToBytes(hex) {
  if (typeof hex != "string")
    throw new Error("hex string expected, got " + typeof hex);
  if (hasHexBuiltin)
    return Uint8Array.fromHex(hex);
  let hl = hex.length, al = hl / 2;
  if (hl % 2)
    throw new Error("hex string expected, got unpadded hex of length " + hl);
  let array = new Uint8Array(al);
  for (let ai = 0, hi = 0; ai < al; ai++, hi += 2) {
    let n1 = asciiToBase16(hex.charCodeAt(hi)), n2 = asciiToBase16(hex.charCodeAt(hi + 1));
    if (n1 === void 0 || n2 === void 0) {
      let char = hex[hi] + hex[hi + 1];
      throw new Error('hex string expected, got non-hex character "' + char + '" at index ' + hi);
    }
    array[ai] = n1 * 16 + n2;
  }
  return array;
}
function utf8ToBytes(str) {
  if (typeof str != "string")
    throw new Error("string expected");
  return new Uint8Array(new TextEncoder().encode(str));
}
function toBytes(data) {
  return typeof data == "string" && (data = utf8ToBytes(data)), abytes(data), data;
}
var Hash = class {
};
function createHasher(hashCons) {
  let hashC = (msg) => hashCons().update(toBytes(msg)).digest(), tmp = hashCons();
  return hashC.outputLen = tmp.outputLen, hashC.blockLen = tmp.blockLen, hashC.create = () => hashCons(), hashC;
}

// node_modules/@noble/hashes/esm/sha3.js
var _0n = BigInt(0), _1n = BigInt(1), _2n = BigInt(2), _7n = BigInt(7), _256n = BigInt(256), _0x71n = BigInt(113), SHA3_PI = [], SHA3_ROTL = [], _SHA3_IOTA = [];
for (let round = 0, R = _1n, x = 1, y = 0; round < 24; round++) {
  [x, y] = [y, (2 * x + 3 * y) % 5], SHA3_PI.push(2 * (5 * y + x)), SHA3_ROTL.push((round + 1) * (round + 2) / 2 % 64);
  let t = _0n;
  for (let j = 0; j < 7; j++)
    R = (R << _1n ^ (R >> _7n) * _0x71n) % _256n, R & _2n && (t ^= _1n << (_1n << /* @__PURE__ */ BigInt(j)) - _1n);
  _SHA3_IOTA.push(t);
}
var IOTAS = split(_SHA3_IOTA, !0), SHA3_IOTA_H = IOTAS[0], SHA3_IOTA_L = IOTAS[1], rotlH = (h, l, s) => s > 32 ? rotlBH(h, l, s) : rotlSH(h, l, s), rotlL = (h, l, s) => s > 32 ? rotlBL(h, l, s) : rotlSL(h, l, s);
function keccakP(s, rounds = 24) {
  let B = new Uint32Array(10);
  for (let round = 24 - rounds; round < 24; round++) {
    for (let x = 0; x < 10; x++)
      B[x] = s[x] ^ s[x + 10] ^ s[x + 20] ^ s[x + 30] ^ s[x + 40];
    for (let x = 0; x < 10; x += 2) {
      let idx1 = (x + 8) % 10, idx0 = (x + 2) % 10, B0 = B[idx0], B1 = B[idx0 + 1], Th = rotlH(B0, B1, 1) ^ B[idx1], Tl = rotlL(B0, B1, 1) ^ B[idx1 + 1];
      for (let y = 0; y < 50; y += 10)
        s[x + y] ^= Th, s[x + y + 1] ^= Tl;
    }
    let curH = s[2], curL = s[3];
    for (let t = 0; t < 24; t++) {
      let shift = SHA3_ROTL[t], Th = rotlH(curH, curL, shift), Tl = rotlL(curH, curL, shift), PI = SHA3_PI[t];
      curH = s[PI], curL = s[PI + 1], s[PI] = Th, s[PI + 1] = Tl;
    }
    for (let y = 0; y < 50; y += 10) {
      for (let x = 0; x < 10; x++)
        B[x] = s[y + x];
      for (let x = 0; x < 10; x++)
        s[y + x] ^= ~B[(x + 2) % 10] & B[(x + 4) % 10];
    }
    s[0] ^= SHA3_IOTA_H[round], s[1] ^= SHA3_IOTA_L[round];
  }
  clean(B);
}
var Keccak = class _Keccak extends Hash {
  // NOTE: we accept arguments in bytes instead of bits here.
  constructor(blockLen, suffix, outputLen, enableXOF = !1, rounds = 24) {
    if (super(), this.pos = 0, this.posOut = 0, this.finished = !1, this.destroyed = !1, this.enableXOF = !1, this.blockLen = blockLen, this.suffix = suffix, this.outputLen = outputLen, this.enableXOF = enableXOF, this.rounds = rounds, anumber(outputLen), !(0 < blockLen && blockLen < 200))
      throw new Error("only keccak-f1600 function is supported");
    this.state = new Uint8Array(200), this.state32 = u32(this.state);
  }
  clone() {
    return this._cloneInto();
  }
  keccak() {
    swap32IfBE(this.state32), keccakP(this.state32, this.rounds), swap32IfBE(this.state32), this.posOut = 0, this.pos = 0;
  }
  update(data) {
    aexists(this), data = toBytes(data), abytes(data);
    let { blockLen, state } = this, len = data.length;
    for (let pos = 0; pos < len; ) {
      let take = Math.min(blockLen - this.pos, len - pos);
      for (let i = 0; i < take; i++)
        state[this.pos++] ^= data[pos++];
      this.pos === blockLen && this.keccak();
    }
    return this;
  }
  finish() {
    if (this.finished)
      return;
    this.finished = !0;
    let { state, suffix, pos, blockLen } = this;
    state[pos] ^= suffix, (suffix & 128) !== 0 && pos === blockLen - 1 && this.keccak(), state[blockLen - 1] ^= 128, this.keccak();
  }
  writeInto(out2) {
    aexists(this, !1), abytes(out2), this.finish();
    let bufferOut = this.state, { blockLen } = this;
    for (let pos = 0, len = out2.length; pos < len; ) {
      this.posOut >= blockLen && this.keccak();
      let take = Math.min(blockLen - this.posOut, len - pos);
      out2.set(bufferOut.subarray(this.posOut, this.posOut + take), pos), this.posOut += take, pos += take;
    }
    return out2;
  }
  xofInto(out2) {
    if (!this.enableXOF)
      throw new Error("XOF is not possible for this instance");
    return this.writeInto(out2);
  }
  xof(bytes) {
    return anumber(bytes), this.xofInto(new Uint8Array(bytes));
  }
  digestInto(out2) {
    if (aoutput(out2, this), this.finished)
      throw new Error("digest() was already called");
    return this.writeInto(out2), this.destroy(), out2;
  }
  digest() {
    return this.digestInto(new Uint8Array(this.outputLen));
  }
  destroy() {
    this.destroyed = !0, clean(this.state);
  }
  _cloneInto(to) {
    let { blockLen, suffix, outputLen, rounds, enableXOF } = this;
    return to || (to = new _Keccak(blockLen, suffix, outputLen, enableXOF, rounds)), to.state32.set(this.state32), to.pos = this.pos, to.posOut = this.posOut, to.finished = this.finished, to.rounds = rounds, to.suffix = suffix, to.outputLen = outputLen, to.enableXOF = enableXOF, to.destroyed = this.destroyed, to;
  }
}, gen = (suffix, blockLen, outputLen) => createHasher(() => new Keccak(blockLen, suffix, outputLen));
var keccak_256 = gen(1, 136, 256 / 8);

// agent-cli/v5ArtifactsRemote.mjs
import { createHash } from "node:crypto";
var V5_ESCROW_INIT_HASH = "0x398c352003d003e34ee6115f0b9bec9f18514495ff35217c49b9a23fa3b3a1a2", HOOK_CODE_URL = (process.env.PHLECE_SITE || "https://phlece.fun") + "/artifacts/v5-hook-creation.json", HOOK_CODE_SHA256 = "6cb2caee86de067795469e7cc2893d30d1321af2cfe709ddc103029deb84329a", code = "";
try {
  let res = await fetch(HOOK_CODE_URL, { signal: AbortSignal.timeout(15e3) }), c = String((await res.json() || {}).creationCode || "");
  createHash("sha256").update(c).digest("hex") === HOOK_CODE_SHA256 && (code = c);
} catch {
}
var V5_HOOK_CREATION_CODE = code;

// src/v5LaunchCore.ts
var V5 = {
  portal: "0xdDD1dCeB5C61f4f3EbB6F9310e637e92672667ac",
  settings: "0x2e582356c626e5448210EFAC9f878C5BDf721Bd4",
  creatorRegistry: "0xFaF637Dc13AaD63D6181A1082bc7eDf14fdb6A2F",
  escrowDeployer: "0xC7A710b2Fc112C889354C31FcD3037DF1De3C5fe",
  hookDeployer: "0x3FeB7E145cd0949E9Ad4876Fe054440c3c0efA87",
  poolManager: "0x8366a39CC670B4001A1121B8F6A443A643e40951",
  treasury: "0xd5Fe1a5A8c85FfF14c0833c4Ff8920d957931440",
  burnExecutor: "0x1Aab0Bf4fa45C7F93a6829d7Bb1bD253566b4215",
  liquidityExecutor: "0xD29f39EfD814dB32896857c3bc1CaAfbC972bec8",
  hookFlags: 8396,
  deployBlock: 23164491
}, ALL_HOOK_MASK = 16383;
function word(addrOrNum) {
  let out2 = new Uint8Array(32), x = BigInt(addrOrNum);
  for (let i = 31; i >= 0 && x > 0n; i--)
    out2[i] = Number(x & 0xffn), x >>= 8n;
  return out2;
}
function concat(...parts) {
  let n = parts.reduce((s, p) => s + p.length, 0), out2 = new Uint8Array(n), o = 0;
  for (let p of parts)
    out2.set(p, o), o += p.length;
  return out2;
}
function create2(deployer, salt, initHash) {
  return keccak_256(concat(new Uint8Array([255]), deployer, salt, initHash)).subarray(12);
}
function hookHasher(i) {
  if (!V5_HOOK_CREATION_CODE || V5_HOOK_CREATION_CODE.length < 1e3)
    throw new Error("The Phlece hook code could not be loaded (or its fingerprint did not match). Check the connection to phlece.fun and try again.");
  let prefix = keccak_256.create();
  prefix.update(hexToBytes(V5_HOOK_CREATION_CODE.slice(2))), prefix.update(word(V5.poolManager)), prefix.update(word(V5.portal));
  let tail = concat(
    word(V5.treasury),
    word(i.quote),
    word(V5.burnExecutor),
    word(V5.liquidityExecutor),
    word(i.buyTaxBps),
    word(i.sellTaxBps)
  ), creatorWord = word(i.creator), escrowDeployer = hexToBytes(V5.escrowDeployer.slice(2)), hookDeployer = hexToBytes(V5.hookDeployer.slice(2)), escrowInit = hexToBytes(V5_ESCROW_INIT_HASH.slice(2));
  return (salt) => {
    let escrowSalt = keccak_256(concat(creatorWord, salt)), escrow = create2(escrowDeployer, escrowSalt, escrowInit), h = prefix.clone();
    h.update(concat(new Uint8Array(12), escrow)), h.update(tail);
    let initHash = h.digest();
    return { hook: create2(hookDeployer, salt, initHash), escrow, initHash };
  };
}
async function phleceV5MineHookSalt(i, onProgress) {
  let hash = hookHasher(i), salt = new Uint8Array(32);
  crypto.getRandomValues(salt.subarray(0, 24));
  for (let tries = 1; tries <= 2e6; tries++) {
    let c = tries;
    for (let b = 31; b >= 24; b--)
      salt[b] = c & 255, c = Math.floor(c / 256);
    let r = hash(salt);
    if (((r.hook[18] << 8 | r.hook[19]) & ALL_HOOK_MASK) === V5.hookFlags)
      return {
        salt: "0x" + bytesToHex(salt),
        hook: "0x" + bytesToHex(r.hook),
        escrow: "0x" + bytesToHex(r.escrow),
        tries
      };
    tries % 2e3 === 0 && (onProgress?.(tries), await new Promise((res) => setTimeout(res, 0)));
  }
  throw new Error("Could not find a hook address in 2,000,000 tries.");
}

// agent-cli/phlece-agent.src.mjs
var ENDPOINT = process.env.PHLECE_MCP_URL || "https://phlece.fun/mcp", VERSION = "0.2.0", UPLOAD_URL = process.env.PHLECE_UPLOAD_URL || "https://phlece-metadata-worker.aged-hall-7125.workers.dev", MAX_IMAGE = 5 * 1024 * 1024, MAX_INPUT = 64 * 1024;
function out(obj, code2 = 0) {
  process.stdout.write(JSON.stringify(obj, null, 2) + `
`), process.exit(code2);
}
async function rpc(method, params) {
  let res = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json, text/event-stream", "User-Agent": "phlece-agent-cli/" + VERSION },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params })
  }), text = await res.text(), body;
  try {
    body = JSON.parse(text);
  } catch {
    throw new Error(ENDPOINT + " answered " + res.status + " with something other than JSON.");
  }
  if (body.error) throw new Error(body.error.message || JSON.stringify(body.error));
  return body.result;
}
var LOCAL_TOOLS = [
  {
    name: "phlece_find_hook_salt",
    description: "Finds a launch's hook salt on this machine (the hook address must end in the launch contract's permission bits; about 16,000 tries, a second or two). phlece_prepare_launch does this by itself when no hookSalt is given.",
    input: { type: "object", properties: { wallet: { type: "string" }, pair: { type: "string", description: "Paired coin symbol or address. Default USDC." }, buyTaxPct: { type: "integer" }, sellTaxPct: { type: "integer" } }, required: ["wallet", "buyTaxPct", "sellTaxPct"] }
  },
  {
    name: "phlece_upload_image",
    description: "Uploads a local PNG, JPG, WEBP or GIF (5 MB max) to IPFS through phlece.fun's upload service and returns its ipfs:// address for imageURI. phlece_prepare_launch does this by itself when given imagePath.",
    input: { type: "object", properties: { path: { type: "string" }, name: { type: "string" }, ticker: { type: "string" } }, required: ["path"] }
  }
];
async function pairAddress(pair) {
  let p = String(pair || "USDC").trim();
  if (/^0x[0-9a-fA-F]{40}$/.test(p)) return p;
  let r = await rpc("tools/call", { name: "phlece_list_launch_pairs", arguments: {} });
  if (r.isError) throw new Error(r.content && r.content[0] && r.content[0].text || "Could not read the launch pairs.");
  let hit = (r.structuredContent.pairs || []).find((x) => x.symbol.toLowerCase() === p.toLowerCase());
  if (!hit) throw new Error("No launch pair called " + p + ". Open pairs: " + (r.structuredContent.pairs || []).map((x) => x.symbol).join(", ") + ".");
  return hit.address;
}
function taxBps(v, what) {
  let n = Number(v);
  if (!Number.isInteger(n) || n < 1 || n > 10) throw new Error(what + " must be a whole percent from 1 to 10.");
  return n * 100;
}
async function findHookSalt(a) {
  if (!/^0x[0-9a-fA-F]{40}$/.test(String(a.wallet || ""))) throw new Error("wallet must be a 0x address: the wallet that will send the launch.");
  let quote = await pairAddress(a.pair), t0 = Date.now(), m = await phleceV5MineHookSalt({ creator: a.wallet, quote, buyTaxBps: taxBps(a.buyTaxPct, "buyTaxPct"), sellTaxBps: taxBps(a.sellTaxPct, "sellTaxPct") });
  return { hookSalt: m.salt, hook: m.hook, escrow: m.escrow, tries: m.tries, ms: Date.now() - t0, pairAsset: quote, foundOn: "this machine" };
}
async function uploadImage(a) {
  let file = String(a.path || "");
  if (!/\.(png|jpe?g|webp|gif)$/i.test(file)) throw new Error("path must be a .png, .jpg, .webp or .gif image.");
  let buf = readFileSync(file);
  if (buf.length > MAX_IMAGE) throw new Error("The image is larger than 5 MB.");
  let head = buf.subarray(0, 12);
  if (!(head[0] === 137 && head.toString("latin1", 1, 4) === "PNG" || head[0] === 255 && head[1] === 216 && head[2] === 255 || head.toString("latin1", 0, 4) === "GIF8" || head.toString("latin1", 0, 4) === "RIFF" && head.toString("latin1", 8, 12) === "WEBP")) throw new Error(file + " is not a PNG, JPG, WEBP or GIF image.");
  let fd = new FormData();
  fd.append("name", String(a.name || "").slice(0, 100)), fd.append("symbol", String(a.ticker || "").slice(0, 20)), fd.append("image", new Blob([buf]), basename(String(a.path)));
  let res = await fetch(UPLOAD_URL, { method: "POST", body: fd }), j = null;
  try {
    j = await res.json();
  } catch {
    j = null;
  }
  let uri = j && j.metadata && j.metadata.image;
  if (!res.ok || !j || !j.success || !uri) throw new Error(j && j.error || "The image upload failed (" + res.status + ").");
  return { imageURI: uri };
}
async function readInput(args) {
  let i = args.indexOf("--json"), f = args.indexOf("--input");
  if (i >= 0 && f >= 0) throw new Error("Use either --json or --input, not both.");
  let raw = "{}";
  if (i >= 0) raw = args[i + 1] || "";
  else if (f >= 0) {
    let path = args[f + 1];
    if (!path) throw new Error("--input needs a file path, or - for stdin.");
    raw = path === "-" ? readFileSync(0, "utf8") : readFileSync(path, "utf8");
  }
  if (raw.length > MAX_INPUT) throw new Error("Input is larger than 64 KiB.");
  let obj;
  try {
    obj = JSON.parse(raw);
  } catch {
    throw new Error("The input is not valid JSON.");
  }
  if (!obj || typeof obj != "object" || Array.isArray(obj)) throw new Error("The input must be a JSON object.");
  return obj;
}
var HELP = `phlece-agent ${VERSION}: Phlece on Arc, for agents (https://phlece.fun/agents)

Usage:
  node phlece-agent.mjs tools                      list the tools and their inputs
  node phlece-agent.mjs <tool> --json '<object>'   run a tool
  node phlece-agent.mjs <tool> --input <file|->    run a tool with JSON from a file or stdin

Reads and quotes sign nothing. phlece_prepare_trade and phlece_prepare_claim
return unsigned transactions; your own wallet signs and sends them.`;
async function main() {
  let args = process.argv.slice(2), cmd = args[0];
  if (!cmd || cmd === "--help" || cmd === "-h" || cmd === "help") {
    process.stdout.write(HELP + `
`);
    return;
  }
  if (cmd === "--version" || cmd === "-v") {
    process.stdout.write(VERSION + `
`);
    return;
  }
  if (cmd === "tools") {
    let r2 = await rpc("tools/list", {});
    out({ endpoint: ENDPOINT, tools: r2.tools.map((t) => ({ name: t.name, description: t.description, input: t.inputSchema })).concat(LOCAL_TOOLS.map((t) => ({ ...t, local: !0 }))) });
  }
  let input = await readInput(args.slice(1));
  if (cmd === "phlece_find_hook_salt" && out(await findHookSalt(input)), cmd === "phlece_upload_image" && out(await uploadImage(input)), cmd === "phlece_prepare_launch" && (input.imagePath && (Object.assign(input, await uploadImage({ path: input.imagePath, name: input.name, ticker: input.ticker })), delete input.imagePath), !input.hookSalt)) {
    let m = await findHookSalt({ wallet: input.wallet, pair: input.pair, buyTaxPct: input.buyTaxPct, sellTaxPct: input.sellTaxPct });
    input.hookSalt = m.hookSalt;
  }
  let r = await rpc("tools/call", { name: cmd, arguments: input });
  r.isError && out({ error: r.content && r.content[0] && r.content[0].text || "The tool failed." }, 1), out(r.structuredContent !== void 0 ? r.structuredContent : r.content);
}
main().catch((e) => out({ error: e && e.message ? e.message : String(e) }, 1));
