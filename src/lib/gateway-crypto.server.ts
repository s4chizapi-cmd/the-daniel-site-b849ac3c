import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";

function encryptionKey() {
  const secret = process.env['PAYMENT_SETTINGS_ENCRYPTION_KEY'];
  if (!secret) throw new Error("Secure payment settings are unavailable");
  return createHash("sha256").update(secret).digest();
}
export function encryptGatewayCredentials(provider: string, credentials: Record<string, string>) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", encryptionKey(), iv);
  cipher.setAAD(Buffer.from(provider));
  const encrypted = Buffer.concat([cipher.update(JSON.stringify(credentials), "utf8"), cipher.final()]);
  return [iv.toString("base64"), cipher.getAuthTag().toString("base64"), encrypted.toString("base64")].join(".");
}
export function decryptGatewayCredentials(provider: string, encrypted: string): Record<string, string> {
  try {
    const parts = encrypted.split(".");
    if (parts.length !== 3) throw new Error("Invalid data");
    const decipher = createDecipheriv("aes-256-gcm", encryptionKey(), Buffer.from(parts[0], "base64"));
    decipher.setAAD(Buffer.from(provider));
    decipher.setAuthTag(Buffer.from(parts[1], "base64"));
    const decoded = Buffer.concat([decipher.update(Buffer.from(parts[2], "base64")), decipher.final()]);
    return JSON.parse(decoded.toString("utf8"));
  } catch { throw new Error("Secure payment settings could not be read"); }
}
