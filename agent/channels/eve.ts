import { eveChannel } from "eve/channels/eve";
import type { AuthFn } from "eve/channels/auth";
import { createHmac, timingSafeEqual } from "node:crypto";

// The Next.js server signs a distinct pseudonymous principal for each browser conversation.
const toolbox: AuthFn<Request> = async (request) => {
  const secret = process.env.JESSICAI_SECRET;
  const parts = /^Bearer ([a-f0-9-]{36})\.([a-f0-9]{64})$/.exec(request.headers.get("authorization") || "");
  if (!secret || secret.length < 32 || !parts) return null;
  const mac = createHmac("sha256", secret).update(parts[1]).digest();
  if (!timingSafeEqual(mac, Buffer.from(parts[2], "hex"))) return null;
  return { authenticator: "toolbox", principalType: "user", principalId: parts[1], attributes: {} };
};
export default eveChannel({ auth: [toolbox] });
