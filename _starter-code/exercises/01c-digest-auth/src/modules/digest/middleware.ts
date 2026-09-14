import { Response, NextFunction } from "express";
import { AuthedRequest } from "../../http";
import { REALM, getHa1, md5Hex } from "./credentials";
import { issueNonce, isNonceValid } from "./nonce";

/**
 * HTTP Digest Access Authentication (RFC 7616), algorithm=MD5, qop="auth".
 *
 * The whole point vs Basic: the password is NEVER sent. Instead:
 *   1. Server challenges with a random `nonce`.
 *   2. Client computes  response = MD5( HA1 : nonce : nc : cnonce : qop : HA2 )
 *      where HA1 = MD5(username:realm:password), HA2 = MD5(method:uri).
 *   3. Server recomputes the same value from its stored HA1 and compares.
 * A matching response proves the client knows the password without revealing it.
 */

/** Parse the comma-separated key="value" pairs of an Authorization: Digest header. */
function parseDigest(header: string): Record<string, string> {
  const out: Record<string, string> = {};
  const body = header.replace(/^Digest\s+/i, "");
  // Matches key=value where value is either "quoted" or a bare token.
  const re = /(\w+)=(?:"([^"]*)"|([^,]*))/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(body)) !== null) {
    out[m[1]] = m[2] !== undefined ? m[2] : (m[3] ?? "").trim();
  }
  return out;
}

export function requireDigestAuth(
  req: AuthedRequest,
  res: Response,
  next: NextFunction
): void {
  const header = req.headers.authorization ?? "";

  // Send a fresh challenge. The browser (or curl --digest) will retry with a
  // computed response. This part is wired for you.
  function challenge(stale = false): void {
    const nonce = issueNonce();
    const parts = [
      `realm="${REALM}"`,
      `qop="auth"`,
      `nonce="${nonce}"`,
      `opaque="${md5Hex(REALM)}"`,
      `algorithm=MD5`,
    ];
    if (stale) parts.push("stale=true");
    res.setHeader("WWW-Authenticate", `Digest ${parts.join(", ")}`);
    res.status(401).json({ error: "Authentication required" });
  }

  if (!/^Digest\s/i.test(header)) {
    challenge();
    return;
  }

  const d = parseDigest(header);
  const { username, nonce, uri, response, qop, nc, cnonce } = d;

  if (!username || !nonce || !uri || !response) {
    challenge();
    return;
  }
  if (!isNonceValid(nonce)) {
    challenge(true); // stale nonce -> tell client to retry with the new one
    return;
  }

  const ha1 = getHa1(username);
  if (!ha1) {
    challenge();
    return;
  }

  // TODO(you): compute the expected response and compare it to `response`.
  //
  //   const ha2 = md5Hex(`${req.method}:${uri}`);
  //   const expected =
  //     qop
  //       ? md5Hex(`${ha1}:${nonce}:${nc}:${cnonce}:${qop}:${ha2}`)
  //       : md5Hex(`${ha1}:${nonce}:${ha2}`);   // legacy RFC 2069 form
  //
  //   if (expected !== response) { challenge(); return; }
  //
  //   req.userId = username;      // (this exercise keys the user by email)
  //   next();
  void qop;
  void nc;
  void cnonce;
  void md5Hex;
  challenge();
}
