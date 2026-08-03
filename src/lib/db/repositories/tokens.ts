import "server-only";

/* -------------------------------------------------------------------------- */
/*  Password reset tokens repository                                          */
/* -------------------------------------------------------------------------- */

import { clone, db, nowIso } from "../store";
import type { PasswordResetToken } from "../types";

/** Reset links stop working after 30 minutes. */
export const RESET_TOKEN_TTL_MS = 30 * 60 * 1000;

export const tokensRepo = {
  async createPasswordReset(userId: string): Promise<PasswordResetToken> {
    const token: PasswordResetToken = {
      token: crypto.randomUUID().replace(/-/g, ""),
      userId,
      expiresAt: new Date(Date.now() + RESET_TOKEN_TTL_MS).toISOString(),
    };
    db.passwordResetTokens.set(token.token, token);
    return clone(token);
  },

  async findPasswordReset(token: string): Promise<PasswordResetToken | null> {
    const found = db.passwordResetTokens.get(token);
    return found ? clone(found) : null;
  },

  async markUsed(token: string): Promise<void> {
    const found = db.passwordResetTokens.get(token);
    if (found) found.usedAt = nowIso();
  },

  /**
   * Burn every outstanding reset token for a user. Called after a successful
   * reset so a second link mailed earlier cannot be replayed.
   */
  async invalidateAllForUser(userId: string): Promise<void> {
    const timestamp = nowIso();
    for (const token of db.passwordResetTokens.values()) {
      if (token.userId === userId && !token.usedAt) token.usedAt = timestamp;
    }
  },
};

/** A token is usable only when it exists, is unused and has not expired. */
export function isTokenUsable(token: PasswordResetToken): boolean {
  return !token.usedAt && Date.parse(token.expiresAt) > Date.now();
}
