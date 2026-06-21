import * as jwt from "jsonwebtoken";
import { getUserById } from "./users";
import type { UserRecord } from "./users";

/**
 * Secret used to sign JWT tokens. Default to a dev secret if not provided.
 */
export const JWT_SECRET: string = (process.env.JWT_SECRET ?? "dev_secret") as string;
export const TOKEN_EXPIRY = "7d";

/**
 * Sign an object into a JWT string.
 * @param payload - object to include in the token payload
 */
export function signToken(payload: object): string {
  return jwt.sign(payload as any, JWT_SECRET) as string;
}

/**
 * Verify and decode a token string.
 */
export function verifyToken(token: string): any {
  return jwt.verify(token, JWT_SECRET) as any;
}

/**
 * Extract the bearer token from the request, verify it, and return the user record.
 * Returns null when the request is unauthenticated or the token is invalid.
 */
export async function getUserFromRequest(req: Request): Promise<UserRecord | null> {
  const auth = req.headers.get("authorization") || "";
  const match = auth.match(/^Bearer\s+(.+)$/);
  if (!match) return null;
  const token = match[1] as string;
  try {
    const payload = verifyToken(token) as any;
    const id = payload?.id;
    if (!id) return null;
    return await getUserById(Number(id));
  } catch (err) {
    return null;
  }
}

export default { signToken, verifyToken, getUserFromRequest };
