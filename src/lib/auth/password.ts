import "server-only";

/* -------------------------------------------------------------------------- */
/*  Password hashing                                                          */
/* -------------------------------------------------------------------------- */

import bcrypt from "bcryptjs";

/** Cost 10: the usual bcrypt default, fast enough for a dev machine. */
const SALT_ROUNDS = 10;

export function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, SALT_ROUNDS);
}

export function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}
