import { randomBytes, randomUUID } from "crypto";

/**
 * Tracks in-progress device authorizations (RFC 8628).
 *
 * A device with no browser/keyboard (TV, CLI) starts here, shows the user a
 * short `user_code`, and polls until a human approves that code on a second
 * device (phone/laptop).
 */
export type DeviceStatus = "pending" | "approved" | "denied";

export interface DeviceAuth {
  deviceCode: string; // secret, used by the device to poll
  userCode: string; // short, human-entered on the second device
  status: DeviceStatus;
  /** Set once approved: who approved it (a user id / email). */
  subject?: string;
  createdAt: number;
  expiresAt: number;
}

const byDeviceCode = new Map<string, DeviceAuth>();
const byUserCode = new Map<string, DeviceAuth>();

const EXPIRES_MS = 10 * 60 * 1000; // 10 minutes

/** A user_code like "WDJB-MJHT" — short and easy to type. */
function makeUserCode(): string {
  const alphabet = "BCDFGHJKLMNPQRSTVWXZ23456789"; // no vowels/ambiguous chars
  const pick = () =>
    Array.from(randomBytes(4))
      .map((b) => alphabet[b % alphabet.length])
      .join("");
  return `${pick()}-${pick()}`;
}

export function createDeviceAuth(): DeviceAuth {
  const now = Date.now();
  const record: DeviceAuth = {
    deviceCode: randomUUID(),
    userCode: makeUserCode(),
    status: "pending",
    createdAt: now,
    expiresAt: now + EXPIRES_MS,
  };
  byDeviceCode.set(record.deviceCode, record);
  byUserCode.set(record.userCode, record);
  return record;
}

export function findByDeviceCode(deviceCode: string): DeviceAuth | undefined {
  return byDeviceCode.get(deviceCode);
}

export function findByUserCode(userCode: string): DeviceAuth | undefined {
  return byUserCode.get(userCode.toUpperCase());
}

export function isExpired(record: DeviceAuth): boolean {
  return Date.now() > record.expiresAt;
}

export { EXPIRES_MS };
