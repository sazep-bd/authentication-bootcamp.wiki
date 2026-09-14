import { authenticator } from "otplib";
import QRCode from "qrcode";
import { store } from "../../store";

const ISSUER = "AuthBootcamp";

/** Step 1 of enrollment: create a secret (not yet enabled) and a QR data URL. */
export async function beginEnrollment(
  userId: string
): Promise<{ secret: string; qrDataUrl: string }> {
  const user = store.findUserById(userId);
  if (!user) throw new Error("User not found");

  // TODO(you):
  // 1. const secret = authenticator.generateSecret()
  // 2. store it on the user but DO NOT enable yet:
  //    user.totpSecret = secret; user.totpEnabled = false; store.updateUser(user)
  // 3. build the otpauth URI:
  //    authenticator.keyuri(user.email, ISSUER, secret)
  // 4. const qrDataUrl = await QRCode.toDataURL(otpauthUri)
  // 5. return { secret, qrDataUrl }
  void ISSUER;
  void authenticator;
  void QRCode;
  throw new Error("not implemented");
}

/** Step 2: verify the first code; if valid, enable MFA. */
export function confirmEnrollment(userId: string, code: string): boolean {
  const user = store.findUserById(userId);
  if (!user?.totpSecret) throw new Error("No enrollment in progress");
  // TODO(you):
  // 1. const ok = authenticator.verify({ token: code, secret: user.totpSecret })
  // 2. if ok -> user.totpEnabled = true; store.updateUser(user)
  // 3. return ok
  void code;
  throw new Error("not implemented");
}

/** Used during login when the user already has MFA enabled. */
export function verifyTotp(userId: string, code: string): boolean {
  const user = store.findUserById(userId);
  if (!user?.totpEnabled || !user.totpSecret) return false;
  // TODO(you): return authenticator.verify({ token: code, secret: user.totpSecret })
  void code;
  throw new Error("not implemented");
}
