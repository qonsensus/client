import { randomBytes, createHash, hkdfSync } from "node:crypto";
import { xchacha20poly1305 } from "@noble/ciphers/chacha.js";

const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
const WRAP_VERSION = 1;

export const generateRecoveryKey = () => randomBytes(32);
export const generateBrk = () => randomBytes(32);

function b32encode(bytes: Uint8Array): string {
  let bits = 0,
    value = 0,
    out = "";
  for (const b of bytes) {
    value = ((value << 8) | b) & 0xfff;
    bits += 8;
    while (bits >= 5) {
      out += ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) out += ALPHABET[(value << (5 - bits)) & 31];
  return out;
}

function b32decode(s: string): Buffer {
  const out: number[] = [];
  let bits = 0,
    value = 0;
  for (const c of s) {
    const i = ALPHABET.indexOf(c);
    if (i < 0) throw new Error("Invalid character in recovery key");
    value = ((value << 5) | i) & 0xfff;
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return Buffer.from(out);
}

const checksum = (key: Uint8Array) =>
  b32encode(createHash("sha256").update(key).digest().subarray(0, 2)).slice(
    0,
    2,
  );

export function encodeRecoveryKey(key: Uint8Array): string {
  return (b32encode(key) + checksum(key)).match(/.{1,6}/g)!.join("-");
}

export function decodeRecoveryKey(input: string): Buffer {
  const clean = input
    .toUpperCase()
    .replace(/[\s-]/g, "")
    .replace(/O/g, "0")
    .replace(/[IL]/g, "1");
  if (clean.length !== 54) throw new Error("Recovery key has wrong length");
  const key = b32decode(clean.slice(0, 52)).subarray(0, 32);
  if (checksum(key) !== clean.slice(52))
    throw new Error("Typo detected in recovery key");
  return key;
}

const deriveKek = (rk: Uint8Array, userId: string) =>
  Buffer.from(
    hkdfSync("sha256", rk, Buffer.from(userId), Buffer.from("brk-wrap-v1"), 32),
  );

const aad = (userId: string, keyVersion: number) =>
  Buffer.from(`${userId}|${keyVersion}|brk-wrap`);

/** Returns: version(1) || nonce(24) || ciphertext+tag */
export function wrapBrk(
  brk: Uint8Array,
  rk: Uint8Array,
  userId: string,
  keyVersion: number,
): Buffer {
  const kek = deriveKek(rk, userId);
  try {
    const nonce = randomBytes(24);
    const ct = xchacha20poly1305(kek, nonce, aad(userId, keyVersion)).encrypt(
      brk,
    );
    return Buffer.concat([Buffer.from([WRAP_VERSION]), nonce, ct]);
  } finally {
    kek.fill(0);
  }
}

export function unwrapBrk(
  blob: Uint8Array,
  rk: Uint8Array,
  userId: string,
  keyVersion: number,
): Buffer {
  if (blob[0] !== WRAP_VERSION) throw new Error("Unsupported wrap version");
  const kek = deriveKek(rk, userId);
  try {
    const nonce = blob.subarray(1, 25);
    const ct = blob.subarray(25);
    return Buffer.from(
      xchacha20poly1305(kek, nonce, aad(userId, keyVersion)).decrypt(ct),
    );
  } finally {
    kek.fill(0);
  }
}
