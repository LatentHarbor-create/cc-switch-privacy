/** Checks an update signature the way the app does (minisign, prehashed Ed25519). */
import crypto from "node:crypto";

const lines = (base64) =>
  Buffer.from(base64.trim(), "base64").toString("utf8").split(/\r?\n/);

/** `pubkey` is `plugins.updater.pubkey` of tauri.conf.json, `signature` the text of a .sig file. */
export function verifySignature(pubkey, signature, data) {
  const key = Buffer.from(lines(pubkey)[1] ?? "", "base64");
  const [, sigLine = "", comment = "", globalLine = ""] = lines(signature);
  const sig = Buffer.from(sigLine, "base64");
  if (key.length !== 42 || sig.length !== 74) return false;
  if (sig.toString("latin1", 0, 2) !== "ED") return false;
  if (!key.subarray(2, 10).equals(sig.subarray(2, 10))) return false;

  const publicKey = crypto.createPublicKey({
    key: { kty: "OKP", crv: "Ed25519", x: key.toString("base64url", 10) },
    format: "jwk",
  });
  const digest = crypto.createHash("blake2b512").update(data).digest();
  const trusted = Buffer.from(comment.replace(/^trusted comment: /, ""));
  return (
    crypto.verify(null, digest, publicKey, sig.subarray(10)) &&
    crypto.verify(
      null,
      Buffer.concat([sig.subarray(10), trusted]),
      publicKey,
      Buffer.from(globalLine, "base64"),
    )
  );
}
