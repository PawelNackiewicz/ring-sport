import "server-only";

/* -------------------------------------------------------------------------- */
/*  Users repository                                                          */
/*                                                                            */
/*  The password hash never leaves this layer except through `findByEmail`,   */
/*  which the login handler needs in order to compare. Everything that leaves  */
/*  the API goes through `toPublicUser`.                                      */
/* -------------------------------------------------------------------------- */

import { clone, db, nowIso } from "../store";
import type { User } from "../types";

export type CreateUserData = {
  email: string;
  passwordHash: string;
  firstName: string;
  lastName: string;
  phone?: string;
};

export const usersRepo = {
  async findById(id: string): Promise<User | null> {
    const user = db.users.get(id);
    return user ? clone(user) : null;
  },

  /** Lookup is case-insensitive; emails are stored lowercased by the schema. */
  async findByEmail(email: string): Promise<User | null> {
    const needle = email.toLowerCase();
    for (const user of db.users.values()) {
      if (user.email === needle) return clone(user);
    }
    return null;
  },

  async create(data: CreateUserData): Promise<User> {
    const timestamp = nowIso();
    const user: User = {
      id: `usr_${crypto.randomUUID()}`,
      email: data.email.toLowerCase(),
      passwordHash: data.passwordHash,
      firstName: data.firstName,
      lastName: data.lastName,
      phone: data.phone,
      createdAt: timestamp,
      sessionsValidFrom: timestamp,
    };
    db.users.set(user.id, user);
    return clone(user);
  },

  /**
   * Set a new password and invalidate every session issued so far, so a reset
   * or a change immediately logs out other devices.
   */
  async updatePassword(userId: string, passwordHash: string): Promise<void> {
    const user = db.users.get(userId);
    if (!user) return;
    user.passwordHash = passwordHash;
    user.sessionsValidFrom = nowIso();
  },
};
